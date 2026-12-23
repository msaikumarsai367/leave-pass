import React from 'react';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  formatDateRange,
  PassStatus,
  type PassRequest,
} from '../types/pass';

export type ApprovalTab = 'pending' | 'reviewed';

interface ManagerApprovalScreenProps {
  requests: PassRequest[];
  activeTab: ApprovalTab;
  isAdmin: boolean;
  isSignedIn: boolean;
  isPreviewMode: boolean;
  busyId: string | null;
  onReview: (id: string, status: PassStatus.APPROVE | PassStatus.REJECTED) => void;
  onSelectRequest: (req: PassRequest) => void;
  onSignIn: () => void;
}

export function ManagerApprovalScreen({
  requests,
  activeTab,
  isAdmin,
  isSignedIn,
  isPreviewMode,
  busyId,
  onReview,
  onSelectRequest,
  onSignIn,
}: ManagerApprovalScreenProps) {
  const pending = requests.filter((r) => r.status === PassStatus.PENDING);
  const reviewed = requests.filter((r) => r.status !== PassStatus.PENDING);

  const canActOnQueue = isPreviewMode || isAdmin;

  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-3 md:px-6 pt-3 md:pt-4 pb-[calc(92px+env(safe-area-inset-bottom))] md:pb-24">
      {isPreviewMode && (
        <div className="mb-3 md:mb-5 bg-light-surface-card rounded-md px-4 py-3 shadow-[0_2px_6px_rgba(0,0,0,0.05)] flex flex-wrap items-center justify-between gap-2">
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Previewing approval queue. Sign in as a verified manager to persist decisions.
          </p>
        </div>
      )}

      {isSignedIn && !isAdmin && (
        <div className="mb-3 md:mb-5 bg-pending-bg rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <p className="font-body text-body-sm text-pending">
            Showing your own requests. Approving and rejecting requires verified manager access ({BOOTSTRAPPED_ADMIN_EMAIL}).
          </p>
        </div>
      )}

      {activeTab === 'pending' ? (
        pending.length === 0 ? (
          <section className="bg-light-surface-card rounded-md px-6 py-10 shadow-[0_2px_6px_rgba(0,0,0,0.07)] text-center flex flex-col items-center gap-2">
            <span
              className="material-symbols-outlined text-[40px] text-approve"
              aria-hidden="true"
            >
              task_alt
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              All requests reviewed
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-muted">
              No pending leave or gate pass requests are waiting in the queue.
            </p>
          </section>
        ) : (
          <section
            role="tabpanel"
            aria-label="Pending requests"
            className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4"
          >
            {pending.map((req) => {
              const isBusy = busyId === req.id;
              return (
                <article
                  key={req.id}
                  className="bg-light-surface-card rounded-md px-4 py-3 shadow-[0_2px_6px_rgba(0,0,0,0.07)] w-full flex flex-col gap-2"
                >
                  <button
                    type="button"
                    onClick={() => onSelectRequest(req)}
                    className="text-left flex flex-col gap-2 w-full rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col min-w-0">
                        <h2 className="font-title text-title-md text-light-on-surface truncate">
                          {req.studentName}
                        </h2>
                        <span className="font-mono text-mono-sm text-light-on-surface-subtle tabular-nums truncate">
                          {req.studentId ? `${req.studentId} · ${req.hostelOrMeta}` : req.hostelOrMeta}
                        </span>
                      </div>
                      <span className="font-label text-label-md text-pending shrink-0">
                        PENDING
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                      <p className="font-body text-body-md text-light-on-surface-muted truncate min-w-0">
                        {req.reason}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-subtle tabular-nums shrink-0">
                        {formatDateRange(req.fromDate, req.toDate)}
                      </p>
                    </div>
                  </button>

                  {canActOnQueue && (
                    <footer className="pt-2 border-t border-light-outline grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          isPreviewMode
                            ? onSignIn()
                            : onReview(req.id, PassStatus.REJECTED)
                        }
                        className="min-h-[44px] py-2 px-3 rounded-md border border-light-primary text-light-primary hover:bg-coral-red-tint font-label text-label-sm transition-colors duration-120 disabled:opacity-50"
                      >
                        REJECT
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          isPreviewMode
                            ? onSignIn()
                            : onReview(req.id, PassStatus.APPROVE)
                        }
                        className="min-h-[44px] py-2 px-3 rounded-md bg-approve text-light-on-primary hover:opacity-90 font-label text-label-sm transition-opacity duration-120 disabled:opacity-50"
                      >
                        {isBusy ? 'SAVING' : 'APPROVE'}
                      </button>
                    </footer>
                  )}
                </article>
              );
            })}
          </section>
        )
      ) : reviewed.length === 0 ? (
        <section className="bg-light-surface-card rounded-md px-6 py-10 shadow-[0_2px_6px_rgba(0,0,0,0.07)] text-center flex flex-col items-center gap-2">
          <span
            className="material-symbols-outlined text-[40px] text-light-on-surface-subtle"
            aria-hidden="true"
          >
            history
          </span>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            No reviewed requests yet
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-muted">
            Approved and rejected requests will appear here.
          </p>
        </section>
      ) : (
        <section
          role="tabpanel"
          aria-label="Reviewed requests"
          className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4"
        >
          {reviewed.map((req) => (
            <button
              key={req.id}
              type="button"
              onClick={() => onSelectRequest(req)}
              className="text-left bg-light-surface-card rounded-md px-4 py-3 shadow-[0_2px_6px_rgba(0,0,0,0.07)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.1)] w-full flex flex-col gap-2 transition-shadow duration-120 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div className="flex flex-col min-w-0">
                  <h2 className="font-title text-title-md text-light-on-surface-muted truncate">
                    {req.studentName}
                  </h2>
                  <span className="font-mono text-mono-sm text-light-on-surface-subtle tabular-nums truncate">
                    {req.studentId ? `${req.studentId} · ${req.reason}` : req.reason}
                  </span>
                </div>
                <span
                  className={`font-label text-label-md shrink-0 ${
                    req.status === PassStatus.APPROVE
                      ? 'text-approve'
                      : 'text-light-primary'
                  }`}
                >
                  {req.status}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="font-body text-body-sm text-light-on-surface-subtle truncate">
                  {req.reviewedByName ? `By ${req.reviewedByName}` : ''}
                </span>
                <p className="font-body text-body-sm text-light-on-surface-subtle tabular-nums shrink-0">
                  {formatDateRange(req.fromDate, req.toDate)}
                </p>
              </div>
            </button>
          ))}
        </section>
      )}
    </main>
  );
}
