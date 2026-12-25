import {
  PassStatus,
  PassType,
  SAMPLE_PREVIEW_REQUESTS,
  VALIDATION,
  type NewPassFormValues,
  type PassRequest,
  type UserProfile,
} from '../types/pass';

const STORAGE_KEY = 'leave_gate_pass_requests_v1';
const PROFILE_KEY = 'leave_gate_pass_profile_v1';

export function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function sortRequests(items: PassRequest[]): PassRequest[] {
  return [...items].sort((a, b) => b.createdAtMs - a.createdAtMs);
}

function isValidPassRequest(item: unknown): item is PassRequest {
  if (!item || typeof item !== 'object') return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    typeof r.reason === 'string' &&
    typeof r.fromDate === 'string' &&
    typeof r.toDate === 'string' &&
    (r.passType === PassType.LEAVE || r.passType === PassType.GATE_PASS) &&
    (r.status === PassStatus.PENDING ||
      r.status === PassStatus.APPROVE ||
      r.status === PassStatus.REJECTED)
  );
}

export function loadStoredRequests(): PassRequest[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const seeded = sortRequests(SAMPLE_PREVIEW_REQUESTS);
      saveStoredRequests(seeded);
      return seeded;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return sortRequests(SAMPLE_PREVIEW_REQUESTS);
    }
    return sortRequests(parsed.filter(isValidPassRequest));
  } catch {
    return sortRequests(SAMPLE_PREVIEW_REQUESTS);
  }
}

export function saveStoredRequests(items: PassRequest[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or restricted-context errors
  }
}

export function loadStoredProfile(): UserProfile | null {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (typeof parsed.displayName !== 'string') return null;
    return {
      uid: 'local-user',
      displayName: parsed.displayName,
      studentId: typeof parsed.studentId === 'string' ? parsed.studentId : '',
      hostel: typeof parsed.hostel === 'string' ? parsed.hostel : 'Hostel B-204',
    };
  } catch {
    return null;
  }
}

export function saveStoredProfile(profile: {
  displayName: string;
  studentId: string;
  hostel: string;
}): void {
  try {
    window.localStorage.setItem(
      PROFILE_KEY,
      JSON.stringify({
        uid: 'local-user',
        displayName: profile.displayName.trim(),
        studentId: profile.studentId.trim(),
        hostel: profile.hostel.trim(),
      })
    );
  } catch {
    // Ignore storage errors
  }
}

export function validatePassForm(values: NewPassFormValues): string | null {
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
    values.passType === PassType.GATE_PASS &&
    (!values.fromTime || !values.toTime)
  ) {
    return 'Please select valid From and To times.';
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

export function createLocalPassRequest(values: NewPassFormValues): PassRequest {
  const err = validatePassForm(values);
  if (err) {
    throw new Error(err);
  }
  const now = Date.now();
  const id = `pass-${now}-${Math.random().toString(36).slice(2, 8)}`;

  const cleanHostel = values.hostelOrMeta.trim().slice(0, VALIDATION.hostelMaxLength);
  const cleanName = values.studentName.trim().slice(0, VALIDATION.studentNameMaxLength);
  const cleanId = values.studentId.trim().slice(0, VALIDATION.studentIdMaxLength);

  saveStoredProfile({
    displayName: cleanName,
    studentId: cleanId,
    hostel: values.passType === PassType.LEAVE ? cleanHostel : loadStoredProfile()?.hostel || 'Hostel B-204',
  });

  return {
    id,
    ownerUid: 'local-user',
    studentName: cleanName,
    studentId: cleanId,
    hostelOrMeta: cleanHostel,
    passType: values.passType,
    reason: values.reason.trim().slice(0, VALIDATION.reasonMaxLength),
    fromDate: values.fromDate,
    toDate: values.toDate,
    fromTime: values.passType === PassType.GATE_PASS ? values.fromTime.trim() : '',
    toTime: values.passType === PassType.GATE_PASS ? values.toTime.trim() : '',
    status: PassStatus.PENDING,
    reviewedByUid: '',
    reviewedByName: '',
    createdAtMs: now,
    updatedAtMs: now,
    previewDetails: {
      destination: values.destination.trim().slice(0, VALIDATION.destinationMaxLength),
      guardianPhone: values.guardianPhone.trim().slice(0, VALIDATION.phoneMaxLength),
      notes: values.notes.trim().slice(0, VALIDATION.notesMaxLength),
    },
  };
}
