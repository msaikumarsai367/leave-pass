export enum PassType {
  LEAVE = 'LEAVE',
  GATE_PASS = 'GATE_PASS',
}

export enum PassStatus {
  PENDING = 'PENDING',
  APPROVE = 'APPROVE',
  REJECTED = 'REJECTED',
}

export type AppScreen = 'dashboard' | 'profile' | 'leave' | 'new' | 'approvals';

export const STUDENT_PROFILE = {
  name: 'MADASU SAI KUMAR',
  shortSem: 'Sem 3, CSE-AI&DS',
  userId: '140155',
  enrollmentNo: '92500110295',
  semester: '3',
  labBatch: '1A',
  stream:
    'COMPUTER SCIENCE AND ENGINEERING IN ARTIFICIAL INTELLIGENCE & DATA SCIENCE',
  email: 'saikumar.madasu140155@marwadiuniversity.ac.in',
  mentorName: 'DR. POONAM VINODBHAI BHADJA',
  upcomingHoliday: 'CHRISTMAS 25-12-2026',
  attendancePercent: 73,
  cgpa: '8.36',
  sgpa: '8.1',
  backlog: '0',
  avatarUrl: './assets/student-avatar.jpg',
  teacherAvatarUrl: './assets/teacher-avatar.jpg',
  bannerUrl: './assets/dashboard-banner.jpg',
} as const;

export interface PassRequest {
  id: string;
  ownerUid: string;
  studentName: string;
  studentId: string; // Optional; empty string when omitted
  hostelOrMeta: string;
  passType: PassType;
  reason: string;
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
  fromTime: string; // Optional HH:MM (24h), e.g. '13:44'
  toTime: string; // Optional HH:MM (24h), e.g. '15:44'
  status: PassStatus;
  reviewedByUid: string;
  reviewedByName: string;
  createdAtMs: number;
  updatedAtMs: number;
  previewDetails?: {
    destination: string;
    guardianPhone: string;
    notes: string;
  };
}

export interface PassRequestDetails {
  ownerUid: string;
  destination: string;
  guardianPhone: string;
  notes: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  studentId: string;
  hostel: string;
}

export interface NewPassFormValues {
  passType: PassType;
  reason: string;
  fromDate: string;
  toDate: string;
  fromTime: string;
  toTime: string;
  destination: string;
  guardianPhone: string;
  notes: string;
  studentName: string;
  studentId: string;
  hostelOrMeta: string;
}

// Synchronized verbatim with firebase-blueprint.json
export const VALIDATION = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  studentNameMaxLength: 80,
  studentIdPattern: /^[a-zA-Z0-9_\- ]*$/,
  studentIdMaxLength: 32,
  hostelMaxLength: 60,
  reasonMaxLength: 120,
  datePattern: /^\d{4}-\d{2}-\d{2}$/,
  timePattern: /^(\d{2}:\d{2})?$/,
  destinationMaxLength: 160,
  phonePattern: /^[+0-9\-() ]+$/,
  phoneMinLength: 6,
  phoneMaxLength: 24,
  notesMaxLength: 500,
  reviewedByNameMaxLength: 80,
} as const;

export const QUICK_REASONS = [
  'Coaching Class',
  'Going to Home',
  'Medical Visit',
] as const;

export const BOOTSTRAPPED_ADMIN_EMAIL = 'msaikumarsai367@gmail.com';

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function formatDisplayDate(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

export function formatSlashDateWithDay(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  const d = new Date(year, month - 1, day);
  const weekday = Number.isNaN(d.getTime()) ? '' : WEEKDAYS[d.getDay()];
  const slash = `${parts[2]}/${parts[1]}/${parts[0]}`;
  return weekday ? `${slash} (${weekday})` : slash;
}

export function formatTime12Hour(hhmm: string): string {
  if (!hhmm || !hhmm.includes(':')) return '';
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatDateRange(fromIso: string, toIso: string): string {
  return `${formatDisplayDate(fromIso)} To ${formatDisplayDate(toIso)}`;
}

// Faithful sample records matching uploaded screenshots
export const SAMPLE_PREVIEW_REQUESTS: PassRequest[] = [
  {
    id: 'sample-leave-1',
    ownerUid: 'preview-user',
    studentName: 'Aarav Sharma',
    studentId: 'CS-24108',
    hostelOrMeta: 'Hostel B-204',
    passType: PassType.LEAVE,
    reason: 'Coaching Class',
    fromDate: '2026-12-23',
    toDate: '2027-01-20',
    fromTime: '',
    toTime: '',
    status: PassStatus.APPROVE,
    reviewedByUid: 'preview-admin',
    reviewedByName: 'Campus Warden',
    createdAtMs: Date.UTC(2026, 11, 22, 10, 0),
    updatedAtMs: Date.UTC(2026, 11, 22, 10, 0),
    previewDetails: {
      destination: 'Sector 14 Coaching Center',
      guardianPhone: '+91 98765 43210',
      notes: 'Returning to hostel by 7:00 PM after evening test batch.',
    },
  },
  {
    id: 'sample-leave-2',
    ownerUid: 'preview-user',
    studentName: 'Priya Verma',
    studentId: 'EC-23042',
    hostelOrMeta: 'Hostel G-112',
    passType: PassType.LEAVE,
    reason: 'Coaching Class',
    fromDate: '2026-12-17',
    toDate: '2026-12-18',
    fromTime: '',
    toTime: '',
    status: PassStatus.APPROVE,
    reviewedByUid: 'preview-admin',
    reviewedByName: 'Campus Warden',
    createdAtMs: Date.UTC(2026, 11, 16, 16, 0),
    updatedAtMs: Date.UTC(2026, 11, 16, 18, 0),
    previewDetails: {
      destination: 'Sector 14 Coaching Center',
      guardianPhone: '+91 98450 11223',
      notes: 'Weekend exam preparation class.',
    },
  },
  {
    id: 'sample-leave-3',
    ownerUid: 'preview-user',
    studentName: 'Ananya Patel',
    studentId: 'CS-23088',
    hostelOrMeta: 'Hostel G-210',
    passType: PassType.LEAVE,
    reason: 'Coaching Class',
    fromDate: '2026-10-12',
    toDate: '2026-11-16',
    fromTime: '',
    toTime: '',
    status: PassStatus.APPROVE,
    reviewedByUid: 'preview-admin',
    reviewedByName: 'Campus Warden',
    createdAtMs: Date.UTC(2026, 9, 10, 9, 0),
    updatedAtMs: Date.UTC(2026, 9, 11, 10, 0),
    previewDetails: {
      destination: 'Sector 14 Coaching Center',
      guardianPhone: '+91 98111 77889',
      notes: 'Approved after guardian confirmation call.',
    },
  },
  {
    id: 'sample-leave-4',
    ownerUid: 'preview-user',
    studentName: 'Sneha Kulkarni',
    studentId: 'IT-23115',
    hostelOrMeta: 'Hostel G-308',
    passType: PassType.LEAVE,
    reason: 'Coaching Class',
    fromDate: '2026-10-12',
    toDate: '2026-10-16',
    fromTime: '',
    toTime: '',
    status: PassStatus.PENDING,
    reviewedByUid: '',
    reviewedByName: '',
    createdAtMs: Date.UTC(2026, 9, 9, 15, 0),
    updatedAtMs: Date.UTC(2026, 9, 9, 15, 0),
    previewDetails: {
      destination: 'Apex Academy East Wing',
      guardianPhone: '+91 99201 44556',
      notes: 'Weekend mock exam seminar.',
    },
  },
  {
    id: 'sample-gate-1',
    ownerUid: 'preview-user',
    studentName: 'Aarav Sharma',
    studentId: 'CS-24108',
    hostelOrMeta: 'Gate Pass',
    passType: PassType.GATE_PASS,
    reason: 'Coaching Class',
    fromDate: '2026-12-22',
    toDate: '2026-12-22',
    fromTime: '13:44',
    toTime: '15:44',
    status: PassStatus.APPROVE,
    reviewedByUid: 'preview-admin',
    reviewedByName: 'Campus Warden',
    createdAtMs: Date.UTC(2026, 11, 22, 8, 14),
    updatedAtMs: Date.UTC(2026, 11, 22, 8, 30),
    previewDetails: {
      destination: 'Sector 14 Coaching Center',
      guardianPhone: '+91 98765 43210',
      notes: 'Afternoon coaching batch.',
    },
  },
  {
    id: 'sample-gate-2',
    ownerUid: 'preview-user',
    studentName: 'Rohan Nair',
    studentId: 'ME-24019',
    hostelOrMeta: 'Gate Pass',
    passType: PassType.GATE_PASS,
    reason: 'Coaching Class',
    fromDate: '2026-12-22',
    toDate: '2026-12-22',
    fromTime: '17:30',
    toTime: '19:09',
    status: PassStatus.PENDING,
    reviewedByUid: '',
    reviewedByName: '',
    createdAtMs: Date.UTC(2026, 11, 22, 7, 0),
    updatedAtMs: Date.UTC(2026, 11, 22, 7, 0),
    previewDetails: {
      destination: 'Sector 14 Coaching Center',
      guardianPhone: '+91 97110 88442',
      notes: 'Evening coaching session.',
    },
  },
  {
    id: 'sample-gate-3',
    ownerUid: 'preview-user',
    studentName: 'Vikram Joshi',
    studentId: 'CE-24051',
    hostelOrMeta: 'Gate Pass',
    passType: PassType.GATE_PASS,
    reason: 'Going to Rajkot',
    fromDate: '2026-12-21',
    toDate: '2026-12-21',
    fromTime: '13:40',
    toTime: '23:00',
    status: PassStatus.PENDING,
    reviewedByUid: '',
    reviewedByName: '',
    createdAtMs: Date.UTC(2026, 11, 21, 8, 10),
    updatedAtMs: Date.UTC(2026, 11, 21, 8, 10),
    previewDetails: {
      destination: 'Rajkot City',
      guardianPhone: '+91 98990 66554',
      notes: 'Personal visit.',
    },
  },
  {
    id: 'sample-gate-4',
    ownerUid: 'preview-user',
    studentName: 'Aarav Sharma',
    studentId: 'CS-24108',
    hostelOrMeta: 'Gate Pass',
    passType: PassType.GATE_PASS,
    reason: 'Coaching Class',
    fromDate: '2026-12-20',
    toDate: '2026-12-20',
    fromTime: '18:22',
    toTime: '21:22',
    status: PassStatus.APPROVE,
    reviewedByUid: 'preview-admin',
    reviewedByName: 'Campus Warden',
    createdAtMs: Date.UTC(2026, 11, 20, 12, 52),
    updatedAtMs: Date.UTC(2026, 11, 20, 13, 0),
    previewDetails: {
      destination: 'Sector 14 Coaching Center',
      guardianPhone: '+91 98765 43210',
      notes: 'Evening doubt clearing session.',
    },
  },
];
