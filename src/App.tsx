import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CoralHeader } from './components/CoralHeader';
import { DashboardScreen } from './components/DashboardScreen';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LeaveHistoryScreen } from './components/LeaveHistoryScreen';
import {
  ManagerApprovalScreen,
  type ApprovalTab,
} from './components/ManagerApprovalScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { RequestDetailDrawer } from './components/RequestDetailDrawer';
import { RequestLeaveScreen } from './components/RequestLeaveScreen';
import {
  createLocalPassRequest,
  loadStoredProfile,
  loadStoredRequests,
  saveStoredRequests,
} from './services/localPassStore';
import {
  PassStatus,
  PassType,
  SAMPLE_PREVIEW_REQUESTS,
  type AppScreen,
  type NewPassFormValues,
  type PassRequest,
  type UserProfile,
} from './types/pass';

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      role="tab"
      type="button"
      aria-selected={active}
      onClick={onClick}
      className={`min-h-[48px] py-3 px-1.5 sm:px-2 text-center font-label text-[12px] min-[380px]:text-[13px] sm:text-[14px] font-bold tracking-wide border-b-[3px] transition-colors duration-120 whitespace-nowrap truncate focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-coral-red ${
        active
          ? 'text-[#FF4B6E] border-[#FF5D5E]'
          : 'text-[#2D3135] border-transparent hover:text-[#FF4B6E]'
      }`}
    >
      {children}
    </button>
  );
}

function LeaveGatePassApp() {
  const [screen, setScreen] = useState<AppScreen>('dashboard');
  const [historyTab, setHistoryTab] = useState<PassType>(PassType.LEAVE);
  const [formPassType, setFormPassType] = useState<PassType>(PassType.LEAVE);
  const [approvalTab, setApprovalTab] = useState<ApprovalTab>('pending');

  const [requests, setRequests] = useState<PassRequest[]>(() =>
    loadStoredRequests()
  );
  const [profile, setProfile] = useState<UserProfile | null>(() =>
    loadStoredProfile()
  );
  const [selectedRequest, setSelectedRequest] = useState<PassRequest | null>(
    null
  );
  const [toast, setToast] = useState<{
    kind: 'ok' | 'error';
    text: string;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const dismissToast = () => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  };

  const showToast = (
    kind: 'ok' | 'error',
    text: string,
    durationMs = 3000
  ) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ kind, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
      toastTimerRef.current = null;
    }, durationMs);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [screen, historyTab, approvalTab]);

  const persistRequests = (next: PassRequest[]) => {
    const sorted = [...next].sort((a, b) => b.createdAtMs - a.createdAtMs);
    setRequests(sorted);
    saveStoredRequests(sorted);
  };

  const pendingCount = useMemo(
    () => requests.filter((r) => r.status === PassStatus.PENDING).length,
    [requests]
  );

  const handleCreateSubmit = (values: NewPassFormValues) => {
    const created = createLocalPassRequest(values);
    persistRequests([created, ...requests]);
    setProfile(loadStoredProfile());
    setHistoryTab(values.passType);
    setScreen('leave');
    showToast(
      'ok',
      values.passType === PassType.GATE_PASS
        ? 'Gate pass submitted.'
        : 'Leave request submitted.'
    );
  };

  const handleReview = (
    requestId: string,
    status: PassStatus.APPROVE | PassStatus.REJECTED
  ) => {
    const now = Date.now();
    const updated = requests.map((item) =>
      item.id === requestId
        ? {
            ...item,
            status,
            reviewedByUid: 'local-manager',
            reviewedByName: 'Campus Warden',
            updatedAtMs: now,
          }
        : item
    );
    persistRequests(updated);
    showToast(
      'ok',
      status === PassStatus.APPROVE
        ? 'Request marked APPROVE.'
        : 'Request marked REJECTED.'
    );
  };

  const handleDelete = (requestId: string) => {
    const next = requests.filter((item) => item.id !== requestId);
    persistRequests(next);
    showToast('ok', 'Request deleted.');
  };

  const handleSeedSamples = () => {
    persistRequests(SAMPLE_PREVIEW_REQUESTS);
    showToast('ok', 'Loaded sample campus records.');
  };

  const isCoralFlow =
    screen === 'leave' || screen === 'new' || screen === 'approvals';

  const headerTitle =
    screen === 'new'
      ? 'NEW LEAVE'
      : screen === 'approvals'
        ? 'APPROVALS'
        : 'LEAVE';
  const leftIcon = screen === 'new' ? 'arrow_back' : 'close';
  const leftLabel =
    screen === 'leave' ? 'Back to dashboard' : 'Back to leave history';

  const handleLeftClick = () => {
    if (screen === 'leave') {
      setScreen('dashboard');
    } else {
      setScreen('leave');
    }
  };

  return (
    <div className="min-h-svh w-full bg-light-surface flex flex-col">
      {toast && (
        <div className="fixed top-[calc(env(safe-area-inset-top)+72px)] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-24px)] max-w-md pointer-events-none">
          <button
            type="button"
            role="status"
            onClick={dismissToast}
            title="Tap to dismiss"
            className={`pointer-events-auto w-full px-4 py-2.5 rounded-md shadow-lg font-body text-body-sm text-center break-words cursor-pointer ${
              toast.kind === 'ok'
                ? 'bg-approve text-light-on-primary'
                : 'bg-light-primary text-light-on-primary'
            }`}
          >
            {toast.text}
          </button>
        </div>
      )}

      {screen === 'dashboard' && (
        <DashboardScreen
          pendingCount={pendingCount}
          onOpenProfile={() => setScreen('profile')}
          onNavigate={setScreen}
          onOpenGatePass={() => {
            setHistoryTab(PassType.GATE_PASS);
            setScreen('leave');
          }}
        />
      )}

      {screen === 'profile' && (
        <ProfileScreen
          onClose={() => setScreen('dashboard')}
          onLogout={() => {
            setScreen('dashboard');
            showToast('ok', 'Returned to dashboard.');
          }}
        />
      )}

      {isCoralFlow && (
        <>
          <CoralHeader
            title={headerTitle}
            leftIcon={leftIcon}
            leftLabel={leftLabel}
            onLeftClick={handleLeftClick}
            activeScreen={screen}
            onNavigate={setScreen}
            pendingCount={pendingCount}
          >
            <div className="relative w-full bg-light-surface-card rounded-[4px] shadow-[0_2px_6px_rgba(0,0,0,0.08)] overflow-hidden">
              {screen === 'leave' && (
                <div
                  role="tablist"
                  aria-label="Leave and Gate Pass History"
                  className="grid grid-cols-2"
                >
                  <TabButton
                    active={historyTab === PassType.LEAVE}
                    onClick={() => setHistoryTab(PassType.LEAVE)}
                  >
                    LEAVE HISTORY
                  </TabButton>
                  <TabButton
                    active={historyTab === PassType.GATE_PASS}
                    onClick={() => setHistoryTab(PassType.GATE_PASS)}
                  >
                    GATE PASS HISTORY
                  </TabButton>
                </div>
              )}

              {screen === 'new' && (
                <div
                  role="tablist"
                  aria-label="Request Type"
                  className="grid grid-cols-2"
                >
                  <TabButton
                    active={formPassType === PassType.LEAVE}
                    onClick={() => setFormPassType(PassType.LEAVE)}
                  >
                    LEAVE PASS
                  </TabButton>
                  <TabButton
                    active={formPassType === PassType.GATE_PASS}
                    onClick={() => setFormPassType(PassType.GATE_PASS)}
                  >
                    GATE PASS
                  </TabButton>
                </div>
              )}

              {screen === 'approvals' && (
                <div
                  role="tablist"
                  aria-label="Approval queues"
                  className="grid grid-cols-2"
                >
                  <TabButton
                    active={approvalTab === 'pending'}
                    onClick={() => setApprovalTab('pending')}
                  >
                    PENDING (<span className="tabular-nums">{pendingCount}</span>)
                  </TabButton>
                  <TabButton
                    active={approvalTab === 'reviewed'}
                    onClick={() => setApprovalTab('reviewed')}
                  >
                    REVIEWED
                  </TabButton>
                </div>
              )}
            </div>
          </CoralHeader>

          {screen === 'leave' ? (
            <LeaveHistoryScreen
              requests={requests}
              activeTab={historyTab}
              onSelectRequest={setSelectedRequest}
              onOpenNew={() => {
                setFormPassType(historyTab);
                setScreen('new');
              }}
              onSeedSamples={handleSeedSamples}
            />
          ) : screen === 'new' ? (
            <RequestLeaveScreen
              key={profile?.displayName ?? 'default'}
              activeType={formPassType}
              defaultProfile={profile}
              onSubmit={handleCreateSubmit}
            />
          ) : (
            <ManagerApprovalScreen
              requests={requests}
              activeTab={approvalTab}
              onReview={handleReview}
              onSelectRequest={setSelectedRequest}
            />
          )}
        </>
      )}

      {/* Compact Mobile Bottom Navigation Bar (hidden on full-screen Profile) */}
      {screen !== 'profile' && (
        <nav
          aria-label="Screen navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 transform-gpu bg-light-surface-card border-t border-light-outline grid grid-cols-4 h-[calc(58px+env(safe-area-inset-bottom))] pb-[env(safe-area-inset-bottom)]"
        >
          <button
            type="button"
            onClick={() => setScreen('dashboard')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors duration-120 ${
              screen === 'dashboard'
                ? 'text-[#0095A3]'
                : 'text-light-on-surface-subtle'
            }`}
          >
            <span
              className="material-symbols-outlined text-[21px]"
              aria-hidden="true"
            >
              home
            </span>
            <span className="font-label text-[10px] tracking-wide whitespace-nowrap">
              Home
            </span>
          </button>

          <button
            type="button"
            onClick={() => setScreen('leave')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors duration-120 ${
              screen === 'leave'
                ? 'text-coral-red-text'
                : 'text-light-on-surface-subtle'
            }`}
          >
            <span
              className="material-symbols-outlined text-[21px]"
              aria-hidden="true"
            >
              history
            </span>
            <span className="font-label text-[10px] tracking-wide whitespace-nowrap">
              Leave
            </span>
          </button>

          <button
            type="button"
            onClick={() => setScreen('new')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors duration-120 ${
              screen === 'new'
                ? 'text-coral-red-text'
                : 'text-light-on-surface-subtle'
            }`}
          >
            <span
              className="material-symbols-outlined text-[21px]"
              aria-hidden="true"
            >
              add_circle
            </span>
            <span className="font-label text-[10px] tracking-wide whitespace-nowrap">
              New Pass
            </span>
          </button>

          <button
            type="button"
            onClick={() => setScreen('approvals')}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors duration-120 ${
              screen === 'approvals'
                ? 'text-coral-red-text'
                : 'text-light-on-surface-subtle'
            }`}
          >
            <span
              className="material-symbols-outlined text-[21px]"
              aria-hidden="true"
            >
              verified_user
            </span>
            <span className="font-label text-[10px] tracking-wide whitespace-nowrap">
              Approvals ({pendingCount})
            </span>
          </button>
        </nav>
      )}

      <RequestDetailDrawer
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
        onDelete={handleDelete}
        onReview={handleReview}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LeaveGatePassApp />
    </ErrorBoundary>
  );
}
