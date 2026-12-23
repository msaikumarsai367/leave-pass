import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  PassStatus,
  PassType,
  SAMPLE_PREVIEW_REQUESTS,
  VALIDATION,
  type NewPassFormValues,
  type PassRequest,
  type PassRequestDetails,
  type UserProfile,
} from '../types/pass';

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  return Date.now();
}

function mapRequestDoc(docId: string, data: DocumentData): PassRequest {
  return {
    id: docId,
    ownerUid: String(data.ownerUid ?? ''),
    studentName: String(data.studentName ?? ''),
    studentId: String(data.studentId ?? ''),
    hostelOrMeta: String(data.hostelOrMeta ?? ''),
    passType: data.passType === PassType.GATE_PASS ? PassType.GATE_PASS : PassType.LEAVE,
    reason: String(data.reason ?? ''),
    fromDate: String(data.fromDate ?? ''),
    toDate: String(data.toDate ?? ''),
    fromTime: String(data.fromTime ?? ''),
    toTime: String(data.toTime ?? ''),
    status:
      data.status === PassStatus.APPROVE
        ? PassStatus.APPROVE
        : data.status === PassStatus.REJECTED
          ? PassStatus.REJECTED
          : PassStatus.PENDING,
    reviewedByUid: String(data.reviewedByUid ?? ''),
    reviewedByName: String(data.reviewedByName ?? ''),
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export function isBootstrappedAdmin(user: User | null): boolean {
  return Boolean(
    user && user.emailVerified && user.email === BOOTSTRAPPED_ADMIN_EMAIL
  );
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export function validateNewPassForm(values: NewPassFormValues): string | null {
  const reason = values.reason.trim();
  const studentName = values.studentName.trim();
  const studentId = values.studentId.trim();
  const hostelOrMeta = values.hostelOrMeta.trim();
  const destination = values.destination.trim();
  const guardianPhone = values.guardianPhone.trim();
  const notes = values.notes.trim();

  if (!studentName || studentName.length > VALIDATION.studentNameMaxLength) {
    return `Student name is required (max ${VALIDATION.studentNameMaxLength} characters).`;
  }
  if (
    studentId &&
    (studentId.length > VALIDATION.studentIdMaxLength ||
      !VALIDATION.studentIdPattern.test(studentId))
  ) {
    return 'Enter a valid roll number (letters, numbers, spaces, hyphens, or underscores) or leave it blank.';
  }
  if (!hostelOrMeta || hostelOrMeta.length > VALIDATION.hostelMaxLength) {
    return `Pass type or hostel is required (max ${VALIDATION.hostelMaxLength} characters).`;
  }
  if (!reason || reason.length > VALIDATION.reasonMaxLength) {
    return `Reason is required (max ${VALIDATION.reasonMaxLength} characters).`;
  }
  if (
    !VALIDATION.datePattern.test(values.fromDate) ||
    !VALIDATION.datePattern.test(values.toDate)
  ) {
    return 'Please select valid From and To dates.';
  }
  if (values.fromDate > values.toDate) {
    return 'To Date cannot be earlier than From Date.';
  }
  if (
    (values.fromTime && !VALIDATION.timePattern.test(values.fromTime)) ||
    (values.toTime && !VALIDATION.timePattern.test(values.toTime))
  ) {
    return 'Please select valid From and To times.';
  }
  if (!destination || destination.length > VALIDATION.destinationMaxLength) {
    return `Destination is required (max ${VALIDATION.destinationMaxLength} characters).`;
  }
  if (
    guardianPhone.length < VALIDATION.phoneMinLength ||
    guardianPhone.length > VALIDATION.phoneMaxLength ||
    !VALIDATION.phonePattern.test(guardianPhone)
  ) {
    return 'Enter a valid guardian phone number (6–24 digits/symbols).';
  }
  if (notes.length > VALIDATION.notesMaxLength) {
    return `Notes must be under ${VALIDATION.notesMaxLength} characters.`;
  }
  return null;
}

export function subscribeRequests(
  uid: string,
  adminView: boolean,
  onData: (items: PassRequest[]) => void,
  onError: (message: string) => void
): () => void {
  const path = 'requests';
  const reqQuery = adminView
    ? query(collection(db, path), limit(50))
    : query(collection(db, path), where('ownerUid', '==', uid), limit(50));

  return onSnapshot(
    reqQuery,
    (snapshot) => {
      const mapped = snapshot.docs.map((d) => mapRequestDoc(d.id, d.data()));
      mapped.sort((a, b) => {
        if (b.fromDate !== a.fromDate) return b.fromDate.localeCompare(a.fromDate);
        return b.createdAtMs - a.createdAtMs;
      });
      onData(mapped);
    },
    (error) => {
      onError(error.message || 'Could not load leave requests.');
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function fetchRequestDetails(
  requestId: string
): Promise<PassRequestDetails | null> {
  const path = `requests/${requestId}/private/details`;
  try {
    const snap = await getDoc(doc(db, 'requests', requestId, 'private', 'details'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      ownerUid: String(data.ownerUid ?? ''),
      destination: String(data.destination ?? ''),
      guardianPhone: String(data.guardianPhone ?? ''),
      notes: String(data.notes ?? ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createPassRequest(
  values: NewPassFormValues,
  user: User
): Promise<PassRequest> {
  const validationError = validateNewPassForm(values);
  if (validationError) {
    throw new Error(validationError);
  }

  const reqRef = doc(collection(db, 'requests'));
  const detailsRef = doc(db, 'requests', reqRef.id, 'private', 'details');
  const now = serverTimestamp();

  const summaryPayload = {
    id: reqRef.id,
    ownerUid: user.uid,
    studentName: values.studentName.trim().slice(0, VALIDATION.studentNameMaxLength),
    studentId: values.studentId.trim().slice(0, VALIDATION.studentIdMaxLength),
    hostelOrMeta: values.hostelOrMeta.trim().slice(0, VALIDATION.hostelMaxLength),
    passType: values.passType,
    reason: values.reason.trim().slice(0, VALIDATION.reasonMaxLength),
    fromDate: values.fromDate,
    toDate: values.toDate,
    fromTime: values.passType === PassType.GATE_PASS ? values.fromTime.trim() : '',
    toTime: values.passType === PassType.GATE_PASS ? values.toTime.trim() : '',
    status: PassStatus.PENDING,
    reviewedByUid: '',
    reviewedByName: '',
    createdAt: now,
    updatedAt: now,
  };

  const detailsPayload = {
    ownerUid: user.uid,
    destination: values.destination.trim().slice(0, VALIDATION.destinationMaxLength),
    guardianPhone: values.guardianPhone.trim().slice(0, VALIDATION.phoneMaxLength),
    notes: values.notes.trim().slice(0, VALIDATION.notesMaxLength),
    createdAt: now,
    updatedAt: now,
  };

  try {
    const batch = writeBatch(db);
    batch.set(reqRef, summaryPayload);
    batch.set(detailsRef, detailsPayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `requests/${reqRef.id}`);
  }

  return {
    id: reqRef.id,
    ownerUid: user.uid,
    studentName: summaryPayload.studentName,
    studentId: summaryPayload.studentId,
    hostelOrMeta: summaryPayload.hostelOrMeta,
    passType: summaryPayload.passType,
    reason: summaryPayload.reason,
    fromDate: summaryPayload.fromDate,
    toDate: summaryPayload.toDate,
    fromTime: summaryPayload.fromTime,
    toTime: summaryPayload.toTime,
    status: PassStatus.PENDING,
    reviewedByUid: '',
    reviewedByName: '',
    createdAtMs: Date.now(),
    updatedAtMs: Date.now(),
  };
}

export async function reviewPassRequest(
  requestId: string,
  nextStatus: PassStatus.APPROVE | PassStatus.REJECTED,
  reviewer: User
): Promise<void> {
  const path = `requests/${requestId}`;
  const reviewerName = (reviewer.displayName || reviewer.email || 'Campus Manager')
    .trim()
    .slice(0, VALIDATION.reviewedByNameMaxLength);

  try {
    await updateDoc(doc(db, 'requests', requestId), {
      status: nextStatus,
      reviewedByUid: reviewer.uid,
      reviewedByName: reviewerName,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePendingRequest(requestId: string): Promise<void> {
  const path = `requests/${requestId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'requests', requestId, 'private', 'details'));
    batch.delete(doc(db, 'requests', requestId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadSampleRecords(user: User, isAdmin: boolean): Promise<number> {
  const batch = writeBatch(db);
  const now = serverTimestamp();
  // Seed <= 10 docs atomically using predictable IDs guarded by user action
  const samplesToSeed = SAMPLE_PREVIEW_REQUESTS.slice(0, 10);

  for (const sample of samplesToSeed) {
    const docId = `seed_${sample.id}_${user.uid.slice(0, 8)}`;
    const reqRef = doc(db, 'requests', docId);
    const detailsRef = doc(db, 'requests', docId, 'private', 'details');
    const finalStatus = isAdmin ? sample.status : PassStatus.PENDING;

    batch.set(reqRef, {
      id: docId,
      ownerUid: user.uid,
      studentName: sample.studentName.slice(0, VALIDATION.studentNameMaxLength),
      studentId: sample.studentId.slice(0, VALIDATION.studentIdMaxLength),
      hostelOrMeta: sample.hostelOrMeta.slice(0, VALIDATION.hostelMaxLength),
      passType: sample.passType,
      reason: sample.reason.slice(0, VALIDATION.reasonMaxLength),
      fromDate: sample.fromDate,
      toDate: sample.toDate,
      fromTime: sample.fromTime || '',
      toTime: sample.toTime || '',
      status: finalStatus,
      reviewedByUid:
        finalStatus === PassStatus.PENDING ? '' : user.uid,
      reviewedByName:
        finalStatus === PassStatus.PENDING
          ? ''
          : (user.displayName || 'Campus Warden').slice(0, VALIDATION.reviewedByNameMaxLength),
      createdAt: now,
      updatedAt: now,
    });

    batch.set(detailsRef, {
      ownerUid: user.uid,
      destination: (sample.previewDetails?.destination || 'Campus Main Gate').slice(
        0,
        VALIDATION.destinationMaxLength
      ),
      guardianPhone: (sample.previewDetails?.guardianPhone || '+91 98765 43210').slice(
        0,
        VALIDATION.phoneMaxLength
      ),
      notes: (sample.previewDetails?.notes || '').slice(0, VALIDATION.notesMaxLength),
      createdAt: now,
      updatedAt: now,
    });
  }

  try {
    await batch.commit();
    return samplesToSeed.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'requests');
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid ?? uid),
      displayName: String(data.displayName ?? ''),
      studentId: String(data.studentId ?? 'CS-24108'),
      hostel: String(data.hostel ?? 'Hostel B-204'),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserProfile(
  user: User,
  displayName: string,
  studentId: string,
  hostel: string
): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const now = serverTimestamp();

  const cleanName = displayName.trim().slice(0, VALIDATION.studentNameMaxLength) || 'Student';
  const cleanId = studentId.trim().slice(0, VALIDATION.studentIdMaxLength) || 'CS-24108';
  const cleanHostel = hostel.trim().slice(0, VALIDATION.hostelMaxLength) || 'Hostel B-204';

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        displayName: cleanName,
        studentId: cleanId,
        hostel: cleanHostel,
        updatedAt: now,
      });
    } else {
      await setDoc(ref, {
        uid: user.uid,
        displayName: cleanName,
        studentId: cleanId,
        hostel: cleanHostel,
        createdAt: now,
        updatedAt: now,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
