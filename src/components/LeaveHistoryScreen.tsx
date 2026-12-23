import React from 'react';
import {
  formatDateRange,
  formatSlashDateWithDay,
  formatTime12Hour,
  PassStatus,
  PassType,
  type PassRequest,
} from '../types/pass';

interface LeaveHistoryScreenProps {
  requests: PassRequest[];
  activeTab: PassType;
  onSelectRequest: (req: PassRequest) => void;
  onOpenNew: () => void;
  isSignedIn: boolean;
  isPreviewMode: boolean;
  onSeedSamples: () => void;
  seeding: boolean;
}

function leaveStatusClass(status: PassStatus): string {
  if (status === PassStatus.APPROVE) return 'text-[#1D873B]';
  if (status === PassStatus.REJECTED) return 'text-[#B4262E]';
  return 'text-[#B95C12]';
}

function gatePassStatusClass(status: PassStatus): string {
  if (status === PassStatus.REJECTED) return 'text-[#B4262E]';
  // Matches golden amber status label in uploaded Gate Pass History screenshot
  return 'text-[#E5A91E]';
}

export function LeaveHistoryScreen({
  requests,
  activeTab,
  onSelectRequest,
  onOpenNew,
  isSignedIn,
  isPreviewMode,
  onSeedSamples,
  seeding,
}: LeaveHistoryScreenProps) {
  const filtered = requests.filter((r) => r.passType === activeTab);

  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-3 md:px-6 pt-3 md:pt-4 pb-[calc(140px+env(safe-area-inset-bottom))] md:pb-24">
      {isPreviewMode && (
        <div className="mb-3 bg-light-surface-card rounded-[4px] px-4 py-2.5 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Viewing sample campus history. Sign in with Google to save and manage real requests.
          </p>
        </div>
      )}

      {filtered.length === 0 ? (
        <section className="bg-light-surface-card rounded-[4px] px-6 py-10 shadow-[0_2px_6px_rgba(0,0,0,0.07)] text-center flex flex-col items-center gap-3">
          <span
            className="material-symbols-outlined text-[40px] text-light-on-surface-subtle"
            aria-hidden="true"
          >
            {activeTab === PassType.LEAVE ? 'event_note' : 'confirmation_number'}
          </span>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            No {activeTab === PassType.LEAVE ? 'leave' : 'gate pass'} records yet
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-muted max-w-sm">
            Submit a new request with the button below, or load the sample campus history to try out the workflow.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenNew}
              className="min-h-[44px] px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary hover:bg-coral-red-dark font-label text-label-sm whitespace-nowrap transition-colors duration-120"
            >
              New Request
            </button>
            {isSignedIn && (
              <button
                type="button"
                onClick={onSeedSamples}
                disabled={seeding}
                className="min-h-[44px] px-5 py-2.5 rounded-md border border-light-outline bg-light-surface-card text-light-on-surface hover:border-coral-red font-label text-label-sm whitespace-nowrap transition-colors duration-120 disabled:opacity-60"
              >
                {seeding ? 'Loading...' : 'Load Sample Data'}
              </button>
            )}
          </div>
        </section>
      ) : (
        <section
          role="tabpanel"
          aria-label={
            activeTab === PassType.LEAVE ? 'Leave History' : 'Gate Pass History'
          }
          className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3.5"
        >
          {filtered.map((req) => {
            if (activeTab === PassType.GATE_PASS) {
              const fromT = formatTime12Hour(req.fromTime || '13:44');
              const toT = formatTime12Hour(req.toTime || '15:44');
              const dateLabel = formatSlashDateWithDay(req.fromDate);

              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => onSelectRequest(req)}
                  className="text-left bg-light-surface-card rounded-[4px] border border-[#E8EBEE] px-4 py-3.5 shadow-[0_2px_5px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_10px_rgba(0,0,0,0.09)] active:scale-[0.995] w-full flex flex-col gap-1 transition-all duration-120 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  <div className="flex items-start justify-between gap-2 w-full min-w-0">
                    <h2 className="font-title text-[15px] sm:text-[16px] font-medium text-[#5A626A] tabular-nums leading-snug min-w-0 break-words">
                      - {fromT} To {toT}
                    </h2>
                    <span
                      className={`font-label text-[12px] sm:text-[13px] font-bold tracking-wide shrink-0 ${gatePassStatusClass(
                        req.status
                      )}`}
                    >
                      {req.status}
                    </span>
                  </div>
                  <p className="font-body text-[12px] sm:text-[13px] text-[#7D858C] tabular-nums leading-snug break-words">
                    {dateLabel} | {fromT} To {fromT}
                  </p>
                  <p className="font-body text-[14px] text-[#6C737A] leading-snug truncate w-full">
                    {req.reason}
                  </p>
                </button>
              );
            }

            // Leave History card — exact match to uploaded Leave screenshot
            return (
              <button
                key={req.id}
                type="button"
                onClick={() => onSelectRequest(req)}
                className="text-left bg-light-surface-card rounded-[4px] border border-[#E8EBEE] px-4 py-3.5 shadow-[0_2px_5px_rgba(0,0,0,0.06)] hover:shadow-[0_4px_10px_rgba(0,0,0,0.09)] active:scale-[0.995] w-full flex flex-col gap-2 transition-all duration-120 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <div className="flex items-start justify-between gap-3 w-full">
                  <h2 className="font-title text-[16px] font-medium text-[#6C737A] truncate leading-snug">
                    {req.reason}
                  </h2>
                  <span
                    className={`font-label text-[13px] font-bold tracking-wide shrink-0 ${leaveStatusClass(
                      req.status
                    )}`}
                  >
                    {req.status}
                  </span>
                </div>
                <div className="flex justify-end w-full">
                  <p className="font-body text-[13px] text-[#7D858C] tabular-nums leading-snug">
                    {formatDateRange(req.fromDate, req.toDate)}
                  </p>
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* Floating Action Button (+) with safe-area offset above mobile bottom nav */}
      <button
        type="button"
        onClick={onOpenNew}
        aria-label="Apply for leave or gate pass"
        className="fixed bottom-[calc(74px+env(safe-area-inset-bottom))] md:bottom-8 right-4 md:right-8 z-30 bg-coral-red text-light-on-primary hover:bg-coral-red-dark active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary w-14 h-14 rounded-full shadow-[0_4px_12px_rgba(255,93,94,0.35)] inline-flex items-center justify-center transition-transform duration-120"
      >
        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
          add
        </span>
      </button>
    </main>
  );
}
