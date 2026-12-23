import React, { useEffect, useState } from 'react';
import {
  formatDateRange,
  formatTime12Hour,
  PassStatus,
  PassType,
  type PassRequest,
  type PassRequestDetails,
} from '../types/pass';
import { fetchRequestDetails } from '../services/passService';

interface RequestDetailDrawerProps {
  request: PassRequest | null;
  onClose: () => void;
  isSignedIn: boolean;
  isAdmin: boolean;
  currentUid: string | null;
  onDelete: (id: string) => Promise<void>;
  onReview: (id: string, status: PassStatus.APPROVE | PassStatus.REJECTED) => Promise<void>;
}

export function RequestDetailDrawer({
  request,
  onClose,
  isSignedIn,
  isAdmin,
  currentUid,
  onDelete,
  onReview,
}: RequestDetailDrawerProps) {
  const [details, setDetails] = useState<PassRequestDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    if (!request) {
      setDetails(null);
      return;
    }
    if (request.previewDetails) {
      setDetails({
        ownerUid: request.ownerUid,
        ...request.previewDetails,
      });
      return;
    }
    if (!isSignedIn) {
      setDetails(null);
      return;
    }
    let active = true;
    setLoading(true);
    fetchRequestDetails(request.id)
      .then((res) => {
        if (active) setDetails(res);
      })
      .catch(() => {
        if (active) setDetails(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [request, isSignedIn]);

  useEffect(() => {
    if (!request) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [request, onClose]);

  if (!request) return null;

  const isOwner = Boolean(currentUid && request.ownerUid === currentUid);
  const isPending = request.status === PassStatus.PENDING;
  const canDelete = isSignedIn && isPending && (isOwner || isAdmin);
  const canReview = isSignedIn && isAdmin && isPending;

  const statusColor =
    request.status === PassStatus.APPROVE
      ? 'text-approve bg-approve-bg'
      : request.status === PassStatus.REJECTED
        ? 'text-light-primary bg-coral-red-tint'
        : 'text-pending bg-pending-bg';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-drawer-title"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#181C20]/45"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-light-surface-card rounded-t-2xl md:rounded-xl px-5 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))] md:p-5 shadow-xl flex flex-col gap-4 max-h-[88dvh] overflow-y-auto overscroll-contain">
        <div
          className="w-10 h-1 rounded-full bg-light-outline mx-auto md:hidden shrink-0"
          aria-hidden="true"
        />
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col min-w-0">
            <h2
              id="detail-drawer-title"
              className="font-headline text-headline-md text-light-on-surface"
            >
              {request.reason}
            </h2>
            <p className="font-mono text-mono-sm text-light-on-surface-subtle tabular-nums">
              {request.studentId ? `${request.studentId} · ${request.hostelOrMeta}` : request.hostelOrMeta}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="min-w-[40px] min-h-[40px] rounded-full inline-flex items-center justify-center text-light-on-surface-muted hover:bg-light-surface transition-colors duration-120 shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pb-3 border-b border-light-outline">
          <span className="font-body text-body-sm text-light-on-surface-muted">
            {request.passType === PassType.GATE_PASS ? 'Gate Pass' : 'Leave Pass'} ·{' '}
            {request.studentName}
          </span>
          <span
            className={`font-label text-label-sm px-2.5 py-0.5 rounded-sm ${statusColor}`}
          >
            {request.status}
          </span>
        </div>

        <dl className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <dt className="font-label text-label-sm text-light-on-surface-subtle">
              DATES
            </dt>
            <dd className="font-body text-body-sm text-light-on-surface tabular-nums">
              {formatDateRange(request.fromDate, request.toDate)}
            </dd>
          </div>
          {request.passType === PassType.GATE_PASS && request.fromTime && (
            <div className="flex items-center justify-between gap-3">
              <dt className="font-label text-label-sm text-light-on-surface-subtle">
                TIME SLOT
              </dt>
              <dd className="font-body text-body-sm text-light-on-surface tabular-nums">
                {formatTime12Hour(request.fromTime)} To {formatTime12Hour(request.toTime || request.fromTime)}
              </dd>
            </div>
          )}

          {loading ? (
            <p className="font-body text-body-sm text-light-on-surface-subtle py-2">
              Loading protected contact details...
            </p>
          ) : details ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <dt className="font-label text-label-sm text-light-on-surface-subtle shrink-0">
                  DESTINATION
                </dt>
                <dd className="font-body text-body-sm text-light-on-surface text-right">
                  {details.destination}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="font-label text-label-sm text-light-on-surface-subtle shrink-0">
                  GUARDIAN PHONE
                </dt>
                <dd className="font-body text-body-sm text-light-on-surface tabular-nums text-right">
                  {details.guardianPhone}
                </dd>
              </div>
              {details.notes && (
                <div className="flex flex-col gap-1 pt-1">
                  <dt className="font-label text-label-sm text-light-on-surface-subtle">
                    NOTES
                  </dt>
                  <dd className="font-body text-body-sm text-light-on-surface-muted bg-light-surface rounded-md p-3">
                    {details.notes}
                  </dd>
                </div>
              )}
            </>
          ) : null}

          {request.reviewedByName && (
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-light-outline">
              <dt className="font-label text-label-sm text-light-on-surface-subtle">
                REVIEWED BY
              </dt>
              <dd className="font-body text-body-sm text-light-on-surface">
                {request.reviewedByName}
              </dd>
            </div>
          )}
        </dl>

        {canReview && (
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-light-outline">
            <button
              type="button"
              disabled={actionBusy}
              onClick={async () => {
                setActionBusy(true);
                try {
                  await onReview(request.id, PassStatus.REJECTED);
                  onClose();
                } finally {
                  setActionBusy(false);
                }
              }}
              className="min-h-[44px] rounded-md border border-light-primary text-light-primary hover:bg-coral-red-tint font-label text-label-sm transition-colors duration-120 disabled:opacity-50"
            >
              REJECT
            </button>
            <button
              type="button"
              disabled={actionBusy}
              onClick={async () => {
                setActionBusy(true);
                try {
                  await onReview(request.id, PassStatus.APPROVE);
                  onClose();
                } finally {
                  setActionBusy(false);
                }
              }}
              className="min-h-[44px] rounded-md bg-approve text-light-on-primary hover:opacity-90 font-label text-label-sm transition-opacity duration-120 disabled:opacity-50"
            >
              APPROVE
            </button>
          </div>
        )}

        {canDelete && (
          <button
            type="button"
            disabled={actionBusy}
            onClick={async () => {
              setActionBusy(true);
              try {
                await onDelete(request.id);
                onClose();
              } finally {
                setActionBusy(false);
              }
            }}
            className="w-full min-h-[44px] rounded-md border border-light-outline text-light-primary hover:bg-coral-red-tint font-label text-label-sm transition-colors duration-120 disabled:opacity-50"
          >
            {actionBusy ? 'Cancelling...' : 'Cancel Pending Request'}
          </button>
        )}
      </div>
    </div>
  );
}
