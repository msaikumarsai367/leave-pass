import React, { useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { CoralHeader } from './components/CoralHeader';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LeaveHistoryScreen } from './components/LeaveHistoryScreen';
import {
  ManagerApprovalScreen,
  type ApprovalTab,
} from './components/ManagerApprovalScreen';
import { RequestDetailDrawer } from './components/RequestDetailDrawer';
import { RequestLeaveScreen } from './components/RequestLeaveScreen';
import { auth, googleProvider } from './lib/firebase';
import {
  checkIsAdmin,
  createPassRequest,
  deletePendingRequest,
  fetchUserProfile,
  isBootstrappedAdmin,
  loadSampleRecords,
  reviewPassRequest,
  subscribeRequests,
} from './services/passService';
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
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const [screen, setScreen] = useState<AppScreen>('leave');
  const [historyTab, setHistoryTab] = useState<PassType>(PassType.LEAVE);
  const [formPassType, setFormPassType] = useState<PassType>(PassType.LEAVE);
  const [approvalTab, setApprovalTab] = useState<ApprovalTab>('pending');

  const [firestoreRequests, setFirestoreRequests] = useState<PassRequest[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<PassRequest | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; text: string } | null>(
    null
  );

  const showToast = (kind: 'ok' | 'error', text: string) => {
    setToast({ kind, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3600);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        setIsAdmin(isBootstrappedAdmin(nextUser));
        const [adminResult, profileResult] = await Promise.all([
          checkIsAdmin(nextUser),
          fetchUserProfile(nextUser.uid).catch(() => null),
        ]);
        setIsAdmin(adminResult);
        setUserProfile(profileResult);
      } else {
        setIsAdmin(false);
        setUserProfile(null);
        setFirestoreRequests([]);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid) {
      setDataLoading(false);
      return;
    }
    setDataLoading(true);
    const unsub = subscribeRequests(
      uid,
      isAdmin,
      (items) => {
        setFirestoreRequests(items);
        setDataLoading(false);
      },
      (msg) => {
        setDataLoading(false);
        showToast('error', msg);
      }
    );
    return unsub;
  }, [authReady, uid, isAdmin]);

  const isPreviewMode = !user;
  const requests = useMemo(
    () => (isPreviewMode ? SAMPLE_PREVIEW_REQUESTS : firestoreRequests),
    [isPreviewMode, firestoreRequests]
  );

  const pendingCount = useMemo(
    () => requests.filter((r) => r.status === PassStatus.PENDING).length,
    [requests]
  );

  const handleSignIn = async () => {
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('ok', 'Signed in with Google.');
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes('popup-closed-by-user')
          ? 'Sign-in was cancelled.'
          : 'Could not complete Google Sign-In.';
      showToast('error', msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setSelectedRequest(null);
      showToast('ok', 'Signed out.');
    } catch {
      showToast('error', 'Failed to sign out.');
    }
  };

  const handleCreateSubmit = async (values: NewPassFormValues) => {
    if (!user) {
      await handleSignIn();
      throw new Error('Please sign in with Google to submit your request.');
    }
    setSubmitting(true);
    try {
      await createPassRequest(values, user);
      setHistoryTab(values.passType);
      setScreen('leave');
      showToast(
        'ok',
        values.passType === PassType.GATE_PASS
          ? 'Gate pass submitted as PENDING.'
          : 'Leave request submitted as PENDING.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReview = async (
    requestId: string,
    status: PassStatus.APPROVE | PassStatus.REJECTED
  ) => {
    if (!user) {
      await handleSignIn();
      return;
    }
    if (!isAdmin) {
      showToast('error', 'Manager approval requires verified admin access.');
      return;
    }
    setBusyId(requestId);
    try {
      await reviewPassRequest(requestId, status, user);
      showToast(
        'ok',
        status === PassStatus.APPROVE
          ? 'Request marked APPROVE.'
          : 'Request marked REJECTED.'
      );
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Unable to update request status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (requestId: string) => {
    if (!user) return;
    setBusyId(requestId);
    try {
      await deletePendingRequest(requestId);
      showToast('ok', 'Pending request cancelled.');
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Could not cancel request.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedSamples = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      const count = await loadSampleRecords(user, isAdmin);
      showToast('ok', `Loaded ${count} sample campus requests.`);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Failed to load sample records.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const headerTitle =
    screen === 'new' ? 'NEW LEAVE' : screen === 'approvals' ? 'APPROVALS' : 'LEAVE';
  const leftIcon = screen === 'new' ? 'arrow_back' : 'close';
  const leftLabel =
    screen === 'leave'
      ? 'Open approvals queue'
      : 'Back to leave history';

  const handleLeftClick = () => {
    if (screen === 'leave') {
      setScreen('approvals');
    } else {
      setScreen('leave');
    }
  };

  return (
    <div className="min-h-dvh w-full bg-light-surface flex flex-col">
      <CoralHeader
        title={headerTitle}
        leftIcon={leftIcon}
        leftLabel={leftLabel}
        onLeftClick={handleLeftClick}
        activeScreen={screen}
        onNavigate={setScreen}
        pendingCount={pendingCount}
        user={user}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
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

      {toast && (
        <div className="fixed top-[calc(env(safe-area-inset-top)+128px)] md:top-24 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-24px)] max-w-md pointer-events-none">
          <div
            role="status"
            className={`px-4 py-2.5 rounded-md shadow-lg font-body text-body-sm text-center ${
              toast.kind === 'ok'
                ? 'bg-approve text-light-on-primary'
                : 'bg-light-primary text-light-on-primary'
            }`}
          >
            {toast.text}
          </div>
        </div>
      )}

      {dataLoading && !isPreviewMode ? (
        <main className="flex-1 w-full max-w-5xl mx-auto px-3 md:px-6 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-20 bg-light-surface-card rounded-md shadow-[0_2px_6px_rgba(0,0,0,0.05)] animate-pulse"
              />
            ))}
          </div>
        </main>
      ) : screen === 'leave' ? (
        <LeaveHistoryScreen
          requests={requests}
          activeTab={historyTab}
          onSelectRequest={setSelectedRequest}
          onOpenNew={() => {
            setFormPassType(historyTab);
            setScreen('new');
          }}
          isSignedIn={Boolean(user)}
          isPreviewMode={isPreviewMode}
          onSeedSamples={handleSeedSamples}
          seeding={seeding}
        />
      ) : screen === 'new' ? (
        <RequestLeaveScreen
          key={`${user?.uid ?? 'guest'}-${userProfile?.studentId ?? ''}`}
          activeType={formPassType}
          defaultProfile={userProfile}
          defaultName={user?.displayName ?? ''}
          submitting={submitting}
          onSubmit={handleCreateSubmit}
        />
      ) : (
        <ManagerApprovalScreen
          requests={requests}
          activeTab={approvalTab}
          isAdmin={isAdmin}
          isSignedIn={Boolean(user)}
          isPreviewMode={isPreviewMode}
          busyId={busyId}
          onReview={handleReview}
          onSelectRequest={setSelectedRequest}
          onSignIn={handleSignIn}
        />
      )}

      {/* Compact Mobile Bottom Navigation Bar with Safe Area */}
      <nav
        aria-label="Screen navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-card border-t border-light-outline grid grid-cols-3 h-[calc(58px+env(safe-area-inset-bottom))] pb-[env(safe-area-inset-bottom)]"
      >
        <button
          type="button"
          onClick={() => setScreen('leave')}
          className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors duration-120 ${
            screen === 'leave'
              ? 'text-coral-red-text'
              : 'text-light-on-surface-subtle'
          }`}
        >
          <span className="material-symbols-outlined text-[21px]" aria-hidden="true">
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
          <span className="material-symbols-outlined text-[21px]" aria-hidden="true">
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
          <span className="material-symbols-outlined text-[21px]" aria-hidden="true">
            verified_user
          </span>
          <span className="font-label text-[10px] tracking-wide whitespace-nowrap">
            Approvals ({pendingCount})
          </span>
        </button>
      </nav>

      <RequestDetailDrawer
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
        isSignedIn={Boolean(user)}
        isAdmin={isAdmin}
        currentUid={uid}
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
