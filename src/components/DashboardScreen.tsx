import React, { useEffect, useMemo, useState } from 'react';
import {
  formatHolidayDate,
  formatHolidayLabel,
  getUpcomingHolidays,
} from '../data/holidays';
import {
  STUDENT_PROFILE,
  type AppScreen,
} from '../types/pass';
import { PWAInstallButton } from './PWAInstallButton';

interface DashboardScreenProps {
  pendingCount: number;
  onOpenProfile: () => void;
  onNavigate: (screen: AppScreen) => void;
  onOpenGatePass: () => void;
}

interface QuickTile {
  id: string;
  label: string;
  icon: string;
  detail: string;
}

const PRIMARY_TILES: QuickTile[] = [
  {
    id: 'attendance',
    label: 'Attendance',
    icon: 'calendar_month',
    detail: 'Overall attendance is 73% as of yesterday across Semester 3 lectures and labs.',
  },
  {
    id: 'quiz',
    label: 'Quiz',
    icon: 'quiz',
    detail: 'No active quizzes scheduled right now. Completed quizzes will appear here.',
  },
  {
    id: 'sports',
    label: 'Sports',
    icon: 'sports_soccer',
    detail: 'Campus sports complex is open daily from 6:00 AM to 8:00 PM for registered students.',
  },
  {
    id: 'tedx',
    label: 'TEDx',
    icon: 'campaign',
    detail: 'Stay tuned for upcoming TEDx campus talks and volunteer registrations.',
  },
  {
    id: 'online-class',
    label: 'Online Class',
    icon: 'laptop_chromebook',
    detail: 'No live online sessions are scheduled for today.',
  },
  {
    id: 'bus-pass',
    label: 'Bus Pass',
    icon: 'directions_bus',
    detail: 'Digital bus pass details are active for Semester 3 campus shuttle routes.',
  },
];

export function DashboardScreen({
  pendingCount,
  onOpenProfile,
  onNavigate,
  onOpenGatePass,
}: DashboardScreenProps) {
  const [expanded, setExpanded] = useState(false);
  const [todayKey, setTodayKey] = useState(() => new Date().toDateString());
  const [showHolidays, setShowHolidays] = useState(false);
  const [infoSheet, setInfoSheet] = useState<{
    title: string;
    body: string;
    subtext?: string;
  } | null>(null);

  useEffect(() => {
    const syncDate = () => {
      const nextKey = new Date().toDateString();
      setTodayKey((prev) => (prev === nextKey ? prev : nextKey));
    };

    const now = new Date();
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      5
    );
    const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());
    const timer = window.setTimeout(syncDate, msUntilMidnight);

    const onVisible = () => {
      if (document.visibilityState === 'visible') syncDate();
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [todayKey]);

  const upcomingHolidays = useMemo(
    () => getUpcomingHolidays(new Date(todayKey), 6),
    [todayKey]
  );
  const nextHoliday = upcomingHolidays[0];

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference * (1 - STUDENT_PROFILE.attendancePercent / 100);

  return (
    <div className="min-h-svh w-full bg-[#F4F5F7] flex flex-col">
      {/* Top White Header Bar */}
      <header className="sticky top-0 z-20 bg-white transform-gpu pt-[calc(env(safe-area-inset-top)+8px)] pb-2.5 px-4 max-w-2xl w-full mx-auto flex items-center justify-between gap-3">
        <h1 className="font-headline text-[21px] font-medium text-[#52575D] tracking-tight">
          Dashboard
        </h1>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="[&_button]:bg-[#E6F7F9] [&_button]:text-[#008E9B] [&_button]:border [&_button]:border-[#BDE6EB] [&_button]:hover:bg-[#D5F0F3]">
            <PWAInstallButton />
          </div>

          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Open profile details"
            className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-[#E8ECEF] hover:ring-[#00A5B5] transition-[box-shadow] duration-120 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A5B5]"
          >
            <img
              src={STUDENT_PROFILE.avatarUrl}
              alt={STUDENT_PROFILE.name}
              className="w-full h-full object-cover"
            />
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto bg-white pb-[calc(76px+env(safe-area-inset-bottom))] md:pb-24">
        {/* Greeting + Upcoming Holiday */}
        <section className="px-4 pt-2 pb-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-title text-[16px] leading-snug text-[#3B4046]">
              <span className="text-[#00A6B4] font-medium">Hello,</span>{' '}
              <span className="font-semibold tracking-tight">
                {STUDENT_PROFILE.name}
              </span>
            </p>
            <p className="font-body text-[13px] italic text-[#5B6066] mt-0.5">
              {STUDENT_PROFILE.shortSem}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowHolidays(true)}
            className="text-right shrink-0 rounded-md px-1 -mr-1 hover:bg-[#F4F5F7] transition-colors duration-120 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A5B5]"
          >
            <p className="font-body text-[12px] text-[#5B6066] leading-snug">
              Upcoming Holidays
            </p>
            <p className="font-label text-[12px] font-bold text-[#3B4046] leading-snug mt-0.5 tabular-nums">
              {formatHolidayLabel(nextHoliday)}
            </p>
          </button>
        </section>

        {/* Quick Action 3x2 Grid */}
        <section className="px-4 pb-3">
          <div className="grid grid-cols-3 gap-y-5 gap-x-3">
            {PRIMARY_TILES.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() =>
                  setInfoSheet({
                    title: tile.label,
                    body: tile.detail,
                  })
                }
                className="flex flex-col items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A5B5] rounded-lg"
              >
                <span className="w-[62px] h-[62px] rounded-xl bg-[#F4F5F7] border border-[#E7EAEE] inline-flex items-center justify-center text-[#0099A8] active:bg-[#E7ECEF] transition-colors duration-120">
                  {tile.id === 'tedx' ? (
                    <span className="font-headline text-[15px] font-bold tracking-tight text-[#2D3135]">
                      TED<sup className="text-[9px] font-bold">x</sup>
                    </span>
                  ) : (
                    <span
                      className="material-symbols-outlined text-[30px]"
                      aria-hidden="true"
                    >
                      {tile.icon}
                    </span>
                  )}
                </span>
                <span className="font-body text-[12.5px] font-medium text-[#2DAAB5] text-center leading-tight">
                  {tile.label}
                </span>
              </button>
            ))}

            {expanded && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('leave')}
                  className="flex flex-col items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral-red rounded-lg"
                >
                  <span className="w-[62px] h-[62px] rounded-xl bg-[#FFF2F2] border border-[#FAD5D5] inline-flex items-center justify-center text-coral-red active:bg-[#FFE3E3] transition-colors duration-120">
                    <span
                      className="material-symbols-outlined text-[30px]"
                      aria-hidden="true"
                    >
                      event_note
                    </span>
                  </span>
                  <span className="font-body text-[12.5px] font-medium text-coral-red-text text-center leading-tight">
                    Leave
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onOpenGatePass}
                  className="flex flex-col items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral-red rounded-lg"
                >
                  <span className="w-[62px] h-[62px] rounded-xl bg-[#FFF2F2] border border-[#FAD5D5] inline-flex items-center justify-center text-coral-red active:bg-[#FFE3E3] transition-colors duration-120">
                    <span
                      className="material-symbols-outlined text-[30px]"
                      aria-hidden="true"
                    >
                      confirmation_number
                    </span>
                  </span>
                  <span className="font-body text-[12.5px] font-medium text-coral-red-text text-center leading-tight">
                    Gate Pass
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('approvals')}
                  className="flex flex-col items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00A5B5] rounded-lg"
                >
                  <span className="relative w-[62px] h-[62px] rounded-xl bg-[#F4F5F7] border border-[#E7EAEE] inline-flex items-center justify-center text-[#0099A8] active:bg-[#E7ECEF] transition-colors duration-120">
                    <span
                      className="material-symbols-outlined text-[30px]"
                      aria-hidden="true"
                    >
                      verified_user
                    </span>
                    {pendingCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-coral-red text-white text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
                        {pendingCount}
                      </span>
                    )}
                  </span>
                  <span className="font-body text-[12.5px] font-medium text-[#2DAAB5] text-center leading-tight">
                    Approvals
                  </span>
                </button>
              </>
            )}
          </div>

          {/* Expand / Collapse Chevron Divider */}
          <div className="relative flex items-center justify-center mt-5 mb-2">
            <div className="absolute inset-x-0 h-px bg-[#E6EAEE]" />
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-label={expanded ? 'Show fewer options' : 'Show more options including Leave and Gate Pass'}
              className="relative z-10 w-9 h-9 rounded-full bg-white border-[1.5px] border-[#3B4046] inline-flex items-center justify-center text-[#3B4046] hover:border-[#0099A8] hover:text-[#0099A8] transition-colors duration-120"
            >
              <span
                className={`material-symbols-outlined text-[24px] transition-transform duration-150 ${
                  expanded ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              >
                keyboard_arrow_down
              </span>
            </button>
          </div>
        </section>

        {/* Your Attendance Ring Section */}
        <section className="px-4 py-4 flex items-center gap-4">
          <div className="relative w-[92px] h-[92px] shrink-0 flex items-center justify-center">
            <svg
              className="w-full h-full -rotate-90"
              viewBox="0 0 92 92"
              aria-hidden="true"
            >
              <circle
                cx="46"
                cy="46"
                r={radius}
                fill="none"
                stroke="#EAECEF"
                strokeWidth="5"
              />
              <circle
                cx="46"
                cy="46"
                r={radius}
                fill="none"
                stroke="#00B0BE"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <span className="absolute font-headline text-[19px] font-bold text-[#0095A3] tabular-nums">
              {STUDENT_PROFILE.attendancePercent}%
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="font-title text-[16px] font-semibold text-[#3B4046] leading-snug">
              Your Attendance
            </h2>
            <p className="font-body text-[14px] text-[#9AA0A6] leading-snug">
              Till Yesterday
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setInfoSheet({
                title: 'Attendance Summary',
                body: `Current Semester 3 attendance is ${STUDENT_PROFILE.attendancePercent}% (till yesterday).`,
                subtext:
                  'Design Thinking & Problem Solving: 82% · Probability & Statistics: 71% · Data Structures Lab: 76%',
              })
            }
            className="min-h-[36px] px-5 rounded-full border border-[#5B6066] text-[#3B4046] hover:border-[#0099A8] hover:text-[#0099A8] font-label text-[12px] font-semibold tracking-wider shrink-0 transition-colors duration-120"
          >
            VIEW
          </button>
        </section>

        {/* Result Dark Header + Overlapping Teal Cards + Motivational Banner */}
        <section className="relative pt-3 pb-2 bg-[#F4F5F7]">
          <div className="relative bg-[#262E35] overflow-visible">
            <div className="relative flex items-start justify-between pl-5 pr-2 pt-3 pb-4">
              <h2 className="font-title text-[18px] font-semibold text-white pt-4">
                Result
              </h2>

              <div className="flex items-start -mt-6 -mb-3 relative z-10 shadow-md rounded-xl overflow-hidden">
                <div className="bg-[#00A8B8] text-white px-5 py-3.5 text-center rounded-l-xl min-w-[92px]">
                  <p className="font-body text-[13px] text-white/90">CGPA</p>
                  <p className="font-headline text-[19px] font-bold tabular-nums mt-0.5">
                    {STUDENT_PROFILE.cgpa}
                  </p>
                </div>
                <div className="bg-[#0093A2] text-white px-4 py-3 text-center min-w-[74px]">
                  <p className="font-body text-[13px] text-white/90">SGPA</p>
                  <p className="font-headline text-[18px] font-bold tabular-nums mt-0.5">
                    {STUDENT_PROFILE.sgpa}
                  </p>
                </div>
                <div className="bg-[#007D8B] text-white px-4 py-3 text-center rounded-r-xl min-w-[74px]">
                  <p className="font-body text-[13px] text-white/90">Backlog</p>
                  <p className="font-headline text-[18px] font-bold tabular-nums mt-0.5">
                    {STUDENT_PROFILE.backlog}
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full overflow-hidden bg-[#1D2328]">
              <img
                src={STUDENT_PROFILE.bannerUrl}
                alt="Don't wish for it. Work for it."
                className="w-full h-auto block object-cover"
              />
            </div>
          </div>
        </section>

        {/* SUBJECTS Section */}
        <section className="px-4 pt-5 pb-4 bg-[#F4F5F7]">
          <h2 className="font-label text-[13px] font-semibold tracking-wider text-[#4A4F55] uppercase mb-3">
            SUBJECTS
          </h2>

          <div className="flex flex-col gap-3">
            {/* Subject Card 1 */}
            <article className="bg-white rounded-[4px] border border-[#E6EAEE] shadow-[0_1px_4px_rgba(0,0,0,0.05)] overflow-hidden">
              <div className="px-4 py-3.5 grid grid-cols-[1.5fr_auto_auto] gap-3 items-start border-b border-[#EEF1F4]">
                <h3 className="font-title text-[13px] font-semibold text-[#4A4F55] leading-snug uppercase">
                  DESIGN THINKING AND PROBLEM SOLVING SKILLS
                </h3>
                <div className="text-left min-w-[68px]">
                  <p className="font-body text-[12px] text-[#7D858C]">E-Content</p>
                  <p className="font-headline text-[16px] font-bold text-[#0095A3] tabular-nums">
                    0
                  </p>
                </div>
                <div className="text-left min-w-[78px]">
                  <p className="font-body text-[12px] text-[#7D858C] whitespace-nowrap">
                    Sub Progress
                  </p>
                  <p className="font-headline text-[16px] font-bold text-[#0095A3] tabular-nums">
                    100
                  </p>
                </div>
              </div>

              <div className="px-4 py-3 flex items-center gap-3">
                <img
                  src={STUDENT_PROFILE.teacherAvatarUrl}
                  alt="SIMRIN SYED"
                  className="w-11 h-11 rounded-full object-cover border border-[#E6EAEE] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-title text-[14px] font-medium text-[#4A4F55] truncate">
                    SIMRIN SYED
                  </p>
                  <p className="font-body text-[13px] text-[#6E747B] flex items-center gap-1 mt-0.5">
                    <span
                      className="material-symbols-outlined text-[15px] text-[#6E747B]"
                      aria-hidden="true"
                    >
                      location_on
                    </span>
                    MB253
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setInfoSheet({
                      title: 'SIMRIN SYED',
                      body: 'Cabin: MB253 · Department of Computer Science & Engineering',
                      subtext:
                        'Student consultation hours: Mon–Fri, 2:00 PM – 4:00 PM',
                    })
                  }
                  className="min-h-[34px] px-4 rounded-full border border-[#00A5B5] text-[#0095A3] hover:bg-[#E8F7F9] font-label text-[11px] font-bold tracking-wider shrink-0 transition-colors duration-120"
                >
                  AVAILABILITY
                </button>
              </div>
            </article>

            {/* Subject Card 2 */}
            <article className="bg-white rounded-[4px] border border-[#E6EAEE] shadow-[0_1px_4px_rgba(0,0,0,0.05)] overflow-hidden">
              <div className="px-4 py-3.5 grid grid-cols-[1.5fr_auto_auto] gap-3 items-start">
                <h3 className="font-title text-[13px] font-semibold text-[#4A4F55] leading-snug uppercase">
                  PROBABILITY AND STATISTICS
                </h3>
                <div className="text-left min-w-[68px]">
                  <p className="font-body text-[12px] text-[#7D858C]">E-Content</p>
                  <p className="font-headline text-[16px] font-bold text-[#0095A3] tabular-nums">
                    9
                  </p>
                </div>
                <div className="text-left min-w-[78px]">
                  <p className="font-body text-[12px] text-[#7D858C] whitespace-nowrap">
                    Sub Progress
                  </p>
                  <p className="font-headline text-[16px] font-bold text-[#0095A3] tabular-nums">
                    93.75
                  </p>
                </div>
              </div>
            </article>
          </div>
        </section>
      </main>

      {/* Lightweight Info Sheet for Quick Action Tiles / Attendance / Availability */}
      {infoSheet && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#181C20]/45"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInfoSheet(null);
          }}
        >
          <div className="w-full max-w-sm bg-white rounded-t-2xl md:rounded-xl px-5 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))] md:p-5 shadow-xl flex flex-col gap-3">
            <div
              className="w-10 h-1 rounded-full bg-[#DFE3E8] mx-auto md:hidden"
              aria-hidden="true"
            />
            <h2 className="font-headline text-[18px] font-semibold text-[#2D3135]">
              {infoSheet.title}
            </h2>
            <p className="font-body text-[14px] text-[#5B5F64] leading-relaxed">
              {infoSheet.body}
            </p>
            {infoSheet.subtext && (
              <p className="font-body text-[13px] text-[#73777D] bg-[#F4F5F7] rounded-md p-3">
                {infoSheet.subtext}
              </p>
            )}
            <button
              type="button"
              onClick={() => setInfoSheet(null)}
              className="mt-1 w-full min-h-[44px] rounded-md bg-[#0095A3] text-white font-label text-[13px] font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}
      {/* Upcoming Holidays Sheet */}
      {showHolidays && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="holidays-sheet-title"
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#181C20]/45"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowHolidays(false);
          }}
        >
          <div className="w-full max-w-sm bg-white rounded-t-2xl md:rounded-xl px-5 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))] md:p-5 shadow-xl flex flex-col gap-3">
            <div
              className="w-10 h-1 rounded-full bg-[#DFE3E8] mx-auto md:hidden"
              aria-hidden="true"
            />
            <h2
              id="holidays-sheet-title"
              className="font-headline text-[18px] font-semibold text-[#2D3135]"
            >
              Upcoming Holidays
            </h2>
            <ul className="divide-y divide-[#EEF1F4]">
              {upcomingHolidays.map((holiday, idx) => (
                <li
                  key={`${holiday.isoDate}-${holiday.name}`}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <span
                    className={`font-body text-[14px] ${
                      idx === 0
                        ? 'font-semibold text-[#0095A3]'
                        : 'text-[#3B4046]'
                    }`}
                  >
                    {holiday.name}
                  </span>
                  <span className="font-mono text-[12px] text-[#5B6066] tabular-nums shrink-0">
                    {formatHolidayDate(holiday.isoDate)}
                  </span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setShowHolidays(false)}
              className="mt-1 w-full min-h-[44px] rounded-md bg-[#0095A3] text-white font-label text-[13px] font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
