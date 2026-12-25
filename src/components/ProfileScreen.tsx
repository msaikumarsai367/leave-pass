import React, { useState } from 'react';
import { STUDENT_PROFILE } from '../types/pass';

interface ProfileScreenProps {
  onClose: () => void;
  onLogout: () => void;
}

const DOCUMENTS = [
  { name: 'Student ID Card (Sem 3)', status: 'Verified' },
  { name: 'Bonafide Certificate', status: 'Available' },
  { name: 'Semester 2 Marksheet', status: 'Verified' },
  { name: 'Hostel Allotment Letter', status: 'Verified' },
];

const DOODLE_ICONS = [
  { name: 'badge', cls: 'top-8 left-8 text-[28px] -rotate-12' },
  { name: 'menu_book', cls: 'top-16 left-28 text-[24px] rotate-12' },
  { name: 'school', cls: 'top-10 right-24 text-[26px] -rotate-12' },
  { name: 'event_note', cls: 'top-24 right-8 text-[24px] rotate-12' },
  { name: 'laptop_chromebook', cls: 'bottom-20 left-10 text-[26px] rotate-12' },
  { name: 'directions_bus', cls: 'bottom-16 right-12 text-[26px] -rotate-12' },
  { name: 'confirmation_number', cls: 'bottom-28 left-1/3 text-[24px] -rotate-12' },
  { name: 'verified_user', cls: 'top-36 right-1/3 text-[22px] rotate-12' },
];

export function ProfileScreen({ onClose, onLogout }: ProfileScreenProps) {
  const [showDocs, setShowDocs] = useState(false);

  return (
    <div className="min-h-svh w-full bg-[#F2F3F5] flex flex-col">
      {/* Dark Slate-Blue Profile Banner Header matching uploaded screenshot */}
      <header className="relative bg-gradient-to-b from-[#4B5866] via-[#34404C] to-[#2B3540] text-white overflow-hidden pb-14">
        <div
          className="absolute inset-0 pointer-events-none select-none overflow-hidden opacity-[0.09] text-white"
          aria-hidden="true"
        >
          {DOODLE_ICONS.map((item) => (
            <span
              key={item.name}
              className={`material-symbols-outlined absolute ${item.cls}`}
            >
              {item.name}
            </span>
          ))}
        </div>

        <div className="relative max-w-2xl mx-auto px-3 pt-[calc(env(safe-area-inset-top)+10px)] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to dashboard"
            className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center hover:bg-white/10 transition-colors duration-120"
          >
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              close
            </span>
          </button>

          <h1 className="font-headline text-[19px] font-medium tracking-[0.08em] uppercase">
            PROFILE
          </h1>

          <button
            type="button"
            onClick={onLogout}
            className="min-h-[44px] px-2.5 font-body text-[14px] text-white/95 hover:text-white rounded-md hover:bg-white/10 transition-colors duration-120"
          >
            Logout
          </button>
        </div>

        <div className="relative max-w-2xl mx-auto flex flex-col items-center pt-4 pb-2 px-4">
          <div className="w-[104px] h-[104px] rounded-full overflow-hidden bg-white ring-4 ring-white shadow-lg">
            <img
              src={STUDENT_PROFILE.avatarUrl}
              alt={STUDENT_PROFILE.name}
              className="w-full h-full object-cover"
            />
          </div>
          <h2 className="font-title text-[16px] font-medium tracking-wide text-white mt-3.5 uppercase">
            {STUDENT_PROFILE.name}
          </h2>
        </div>
      </header>

      {/* Overlapping Profile Cards */}
      <main className="relative -mt-8 flex-1 w-full max-w-2xl mx-auto px-3 pb-[calc(32px+env(safe-area-inset-bottom))] flex flex-col gap-3">
        {/* Summary Grid Card */}
        <section className="bg-white rounded-[4px] shadow-[0_2px_6px_rgba(0,0,0,0.08)] px-4 py-4 grid grid-cols-2 gap-y-4 gap-x-4">
          <div>
            <p className="font-label text-[11px] font-medium tracking-wider text-[#90969E] uppercase">
              USER ID.
            </p>
            <p className="font-title text-[15px] text-[#454A50] mt-0.5 tabular-nums">
              {STUDENT_PROFILE.userId}
            </p>
          </div>
          <div>
            <p className="font-label text-[11px] font-medium tracking-wider text-[#90969E] uppercase">
              ENROLLMENT NO.
            </p>
            <p className="font-title text-[15px] text-[#454A50] mt-0.5 tabular-nums">
              {STUDENT_PROFILE.enrollmentNo}
            </p>
          </div>
          <div>
            <p className="font-label text-[11px] font-medium tracking-wider text-[#90969E] uppercase">
              SEMESTER
            </p>
            <p className="font-title text-[15px] text-[#454A50] mt-0.5 tabular-nums">
              {STUDENT_PROFILE.semester}
            </p>
          </div>
          <div>
            <p className="font-label text-[11px] font-medium tracking-wider text-[#90969E] uppercase">
              LAB BATCH
            </p>
            <p className="font-title text-[15px] text-[#454A50] mt-0.5">
              {STUDENT_PROFILE.labBatch}
            </p>
          </div>
        </section>

        {/* Stream Card */}
        <section className="bg-white rounded-[4px] shadow-[0_2px_6px_rgba(0,0,0,0.08)] px-4 py-4">
          <p className="font-label text-[11px] font-medium tracking-wider text-[#90969E] uppercase">
            STREAM
          </p>
          <p className="font-title text-[15px] text-[#454A50] leading-snug mt-1 uppercase">
            {STUDENT_PROFILE.stream}
          </p>
        </section>

        {/* Email Card (password intentionally hidden rather than hardcoded in public app) */}
        <section className="bg-white rounded-[4px] shadow-[0_2px_6px_rgba(0,0,0,0.08)] px-4 py-4">
          <p className="font-label text-[11px] font-medium tracking-wider text-[#90969E] uppercase">
            EMAIL ADDRESS
          </p>
          <p className="font-title text-[15px] text-[#454A50] leading-snug mt-1 break-all">
            {STUDENT_PROFILE.email}
          </p>
          <p className="font-body text-[14px] text-[#73777D] mt-0.5">
            Password : ••••••••
          </p>
        </section>

        {/* Mentor Card */}
        <section className="bg-white rounded-[4px] shadow-[0_2px_6px_rgba(0,0,0,0.08)] px-4 py-4">
          <p className="font-label text-[11px] font-medium tracking-wider text-[#90969E] uppercase">
            MENTOR NAME
          </p>
          <p className="font-title text-[15px] text-[#454A50] leading-snug mt-1 uppercase">
            {STUDENT_PROFILE.mentorName}
          </p>
        </section>

        {/* Documents List Button Card */}
        <button
          type="button"
          onClick={() => setShowDocs(true)}
          className="w-full bg-white rounded-[4px] shadow-[0_2px_6px_rgba(0,0,0,0.08)] px-4 py-4 flex items-center justify-between text-left active:bg-[#FAFBFD] transition-colors duration-120"
        >
          <span className="font-label text-[13px] font-semibold tracking-wider text-[#5B6066] uppercase">
            DOCUMENTS LIST
          </span>
          <span
            className="material-symbols-outlined text-[22px] text-[#8E959C]"
            aria-hidden="true"
          >
            chevron_right
          </span>
        </button>
      </main>

      {/* Documents List Sheet */}
      {showDocs && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="docs-sheet-title"
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#181C20]/45"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowDocs(false);
          }}
        >
          <div className="w-full max-w-sm bg-white rounded-t-2xl md:rounded-xl px-5 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))] md:p-5 shadow-xl flex flex-col gap-3">
            <div
              className="w-10 h-1 rounded-full bg-[#DFE3E8] mx-auto md:hidden"
              aria-hidden="true"
            />
            <h2
              id="docs-sheet-title"
              className="font-headline text-[18px] font-semibold text-[#2D3135]"
            >
              Documents List
            </h2>
            <ul className="divide-y divide-[#EEF1F4]">
              {DOCUMENTS.map((doc) => (
                <li
                  key={doc.name}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="font-body text-[14px] text-[#3B4046]">
                    {doc.name}
                  </span>
                  <span className="font-label text-[11px] font-semibold text-[#1D873B] bg-[#E8F5EC] px-2 py-0.5 rounded-sm shrink-0">
                    {doc.status}
                  </span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setShowDocs(false)}
              className="mt-1 w-full min-h-[44px] rounded-md bg-[#34404C] text-white font-label text-[13px] font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
