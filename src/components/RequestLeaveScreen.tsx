import React, { useEffect, useState } from 'react';
import {
  PassType,
  QUICK_REASONS,
  VALIDATION,
  type NewPassFormValues,
  type UserProfile,
} from '../types/pass';
import { validateNewPassForm } from '../services/passService';

interface RequestLeaveScreenProps {
  activeType: PassType;
  defaultProfile: UserProfile | null;
  defaultName: string;
  submitting: boolean;
  onSubmit: (values: NewPassFormValues) => Promise<void>;
}

export function RequestLeaveScreen({
  activeType,
  defaultProfile,
  defaultName,
  submitting,
  onSubmit,
}: RequestLeaveScreenProps) {
  const [reason, setReason] = useState('Coaching Class');
  const [fromDate, setFromDate] = useState('2026-12-23');
  const [toDate, setToDate] = useState('2026-12-28');
  const [fromTime, setFromTime] = useState('13:44');
  const [toTime, setToTime] = useState('15:44');
  const [destination, setDestination] = useState('Sector 14 Coaching Center');
  const [guardianPhone, setGuardianPhone] = useState('+91 98765 43210');
  const [notes, setNotes] = useState(
    'Returning to hostel by 7:00 PM after evening test batch.'
  );
  const [studentName, setStudentName] = useState(
    defaultProfile?.displayName || defaultName || 'Aarav Sharma'
  );
  const [studentId, setStudentId] = useState(defaultProfile?.studentId || '');
  const [hostelOrMeta, setHostelOrMeta] = useState(
    activeType === PassType.GATE_PASS
      ? 'Gate Pass'
      : defaultProfile?.hostel || 'Hostel B-204'
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (activeType === PassType.GATE_PASS) {
      setToDate(fromDate);
      if (hostelOrMeta === (defaultProfile?.hostel || 'Hostel B-204')) {
        setHostelOrMeta('Gate Pass');
      }
    } else if (hostelOrMeta === 'Gate Pass') {
      setHostelOrMeta(defaultProfile?.hostel || 'Hostel B-204');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const payload: NewPassFormValues = {
      passType: activeType,
      reason,
      fromDate,
      toDate,
      fromTime: activeType === PassType.GATE_PASS ? fromTime : '',
      toTime: activeType === PassType.GATE_PASS ? toTime : '',
      destination,
      guardianPhone,
      notes,
      studentName,
      studentId: studentId.trim(),
      hostelOrMeta: hostelOrMeta.trim() || (activeType === PassType.GATE_PASS ? 'Gate Pass' : 'Hostel'),
    };

    const validationErr = validateNewPassForm(payload);
    if (validationErr) {
      setError(validationErr);
      return;
    }

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to submit request right now.'
      );
    }
  };

  return (
    <main className="flex-1 w-full max-w-2xl mx-auto px-3 md:px-6 pt-3 md:pt-6 pb-[calc(92px+env(safe-area-inset-bottom))] md:pb-24 flex flex-col gap-3">
      {error && (
        <div
          role="alert"
          className="bg-coral-red-tint rounded-md px-4 py-3 flex items-center gap-2 shadow-[0_2px_6px_rgba(0,0,0,0.05)]"
        >
          <span
            className="material-symbols-outlined text-light-primary text-[20px] shrink-0"
            aria-hidden="true"
          >
            error
          </span>
          <span className="font-body text-body-sm text-light-primary">{error}</span>
        </div>
      )}

      {/* Main Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-light-surface-card rounded-md p-4 md:p-6 shadow-[0_2px_6px_rgba(0,0,0,0.07)] flex flex-col gap-4"
      >
        {/* Quick Reason Selector */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="reason-field"
            className="font-label text-label-sm text-light-on-surface-muted"
          >
            REASON FOR REQUEST
          </label>
          <div className="flex flex-wrap gap-2">
            {QUICK_REASONS.map((preset) => {
              const selected = reason.trim() === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className={`min-h-[36px] px-3 py-1 rounded-full border font-label text-label-sm transition-colors duration-120 whitespace-nowrap ${
                    selected
                      ? 'border-coral-red bg-coral-red-tint text-light-primary'
                      : 'border-light-outline bg-light-surface-card text-light-on-surface-muted hover:border-coral-red'
                  }`}
                >
                  {preset}
                </button>
              );
            })}
          </div>
          <input
            id="reason-field"
            name="reason"
            type="text"
            required
            maxLength={VALIDATION.reasonMaxLength}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter leave or gate pass reason"
            className="w-full min-h-[44px] rounded-md border border-light-outline bg-light-surface-card px-3 py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>

        {/* Date Range */}
        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5 sm:gap-3">
          <div className="flex flex-col gap-1 min-w-0">
            <label
              htmlFor="from-date"
              className="font-label text-label-sm text-light-on-surface-muted"
            >
              FROM DATE
            </label>
            <input
              id="from-date"
              name="fromDate"
              type="date"
              required
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                if (e.target.value > toDate || activeType === PassType.GATE_PASS) {
                  setToDate(e.target.value);
                }
              }}
              className="w-full min-h-[44px] rounded-md border border-light-outline bg-light-surface-card px-2.5 sm:px-3 py-2 font-body text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <label
              htmlFor="to-date"
              className="font-label text-label-sm text-light-on-surface-muted"
            >
              TO DATE
            </label>
            <input
              id="to-date"
              name="toDate"
              type="date"
              required
              min={fromDate}
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full min-h-[44px] rounded-md border border-light-outline bg-light-surface-card px-2.5 sm:px-3 py-2 font-body text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
        </div>

        {/* Gate Pass Time Range */}
        {activeType === PassType.GATE_PASS && (
          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2.5 sm:gap-3">
            <div className="flex flex-col gap-1 min-w-0">
              <label
                htmlFor="from-time"
                className="font-label text-label-sm text-light-on-surface-muted"
              >
                FROM TIME
              </label>
              <input
                id="from-time"
                name="fromTime"
                type="time"
                required
                value={fromTime}
                onChange={(e) => setFromTime(e.target.value)}
                className="w-full min-h-[44px] rounded-md border border-light-outline bg-light-surface-card px-2.5 sm:px-3 py-2 font-body text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <label
                htmlFor="to-time"
                className="font-label text-label-sm text-light-on-surface-muted"
              >
                TO TIME
              </label>
              <input
                id="to-time"
                name="toTime"
                type="time"
                required
                value={toTime}
                onChange={(e) => setToTime(e.target.value)}
                className="w-full min-h-[44px] rounded-md border border-light-outline bg-light-surface-card px-2.5 sm:px-3 py-2 font-body text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </div>
          </div>
        )}

        {/* Student Details — Roll Number optional, Pass Type unlocked & editable */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="student-name-field"
              className="font-label text-label-sm text-light-on-surface-muted"
            >
              STUDENT NAME
            </label>
            <input
              id="student-name-field"
              type="text"
              autoComplete="name"
              enterKeyHint="next"
              required
              maxLength={VALIDATION.studentNameMaxLength}
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Full name"
              className="w-full min-h-[44px] rounded-md border border-light-outline bg-light-surface-card px-3 py-2 font-body text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="student-id-field"
              className="font-label text-label-sm text-light-on-surface-muted"
            >
              ROLL NUMBER (OPTIONAL)
            </label>
            <input
              id="student-id-field"
              type="text"
              maxLength={VALIDATION.studentIdMaxLength}
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="Optional"
              className="w-full min-h-[44px] rounded-md border border-light-outline bg-light-surface-card px-3 py-2 font-mono text-mono-sm text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="hostel-field"
              className="font-label text-label-sm text-light-on-surface-muted"
            >
              {activeType === PassType.GATE_PASS ? 'PASS TYPE' : 'HOSTEL / ROOM'}
            </label>
            <input
              id="hostel-field"
              type="text"
              list="pass-type-suggestions"
              required
              maxLength={VALIDATION.hostelMaxLength}
              value={hostelOrMeta}
              onChange={(e) => setHostelOrMeta(e.target.value)}
              placeholder={activeType === PassType.GATE_PASS ? 'e.g. Gate Pass' : 'Hostel B-204'}
              className="w-full min-h-[44px] rounded-md border border-light-outline bg-light-surface-card px-3 py-2 font-body text-body-sm text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
            <datalist id="pass-type-suggestions">
              <option value="Gate Pass" />
              <option value="Day Pass" />
              <option value="Evening Pass" />
              <option value="Emergency Pass" />
              <option value="Hostel B-204" />
              <option value="Hostel G-112" />
            </datalist>
          </div>
        </div>

        {/* Destination / Address */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="destination-field"
            className="font-label text-label-sm text-light-on-surface-muted"
          >
            DESTINATION / PLACE
          </label>
          <input
            id="destination-field"
            name="destination"
            type="text"
            required
            maxLength={VALIDATION.destinationMaxLength}
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Where are you going?"
            className="w-full min-h-[44px] rounded-md border border-light-outline bg-light-surface-card px-3 py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>

        {/* Parent / Guardian Contact */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="contact-field"
            className="font-label text-label-sm text-light-on-surface-muted"
          >
            GUARDIAN PHONE
          </label>
          <input
            id="contact-field"
            name="contact"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            enterKeyHint="next"
            required
            maxLength={VALIDATION.phoneMaxLength}
            value={guardianPhone}
            onChange={(e) => setGuardianPhone(e.target.value)}
            className="w-full min-h-[44px] rounded-md border border-light-outline bg-light-surface-card px-3 py-2 font-body text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>

        {/* Remarks */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="notes-field"
            className="font-label text-label-sm text-light-on-surface-muted"
          >
            ADDITIONAL NOTES
          </label>
          <textarea
            id="notes-field"
            name="notes"
            rows={2}
            maxLength={VALIDATION.notesMaxLength}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional details for hostel warden"
            className="w-full rounded-md border border-light-outline bg-light-surface-card px-3 py-2 font-body text-body-sm text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[48px] bg-light-primary text-light-on-primary hover:bg-coral-red-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary px-4 py-3 rounded-md font-label text-label-lg transition-colors duration-120 disabled:opacity-65"
        >
          {submitting
            ? 'Submitting...'
            : activeType === PassType.GATE_PASS
              ? 'Submit Gate Pass'
              : 'Submit Leave Request'}
        </button>
      </form>
    </main>
  );
}
