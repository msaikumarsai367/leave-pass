import React from 'react';
import type { User } from 'firebase/auth';
import type { AppScreen } from '../types/pass';

interface CoralHeaderProps {
  title: string;
  leftIcon: 'close' | 'arrow_back';
  leftLabel: string;
  onLeftClick: () => void;
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  pendingCount: number;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  children?: React.ReactNode;
}

export function CoralHeader({
  title,
  leftIcon,
  leftLabel,
  onLeftClick,
  activeScreen,
  onNavigate,
  pendingCount,
  user,
  authLoading,
  onSignIn,
  onSignOut,
  children,
}: CoralHeaderProps) {
  const iconLayout = [
    { name: 'confirmation_number', cls: '-top-2 left-8 text-[28px] -rotate-12' },
    { name: 'menu_book', cls: 'top-3 left-28 text-[24px] rotate-12' },
    { name: 'badge', cls: '-top-1 right-28 text-[26px] -rotate-12' },
    { name: 'event_note', cls: 'top-4 right-8 text-[24px] rotate-12' },
    { name: 'school', cls: 'bottom-3 left-16 text-[22px] rotate-12' },
    { name: 'directions_bus', cls: 'bottom-3 right-16 text-[22px] -rotate-12' },
    { name: 'verified_user', cls: 'top-8 left-1/3 text-[22px] -rotate-12 hidden sm:inline-block' },
    { name: 'fact_check', cls: 'top-6 right-1/3 text-[22px] rotate-12 hidden sm:inline-block' },
  ];

  return (
    <header className="sticky top-0 z-20 bg-light-surface">
      {/* Coral-red banner with overlapping bottom white tab card */}
      <div className="relative bg-coral-red overflow-hidden pb-6 md:pb-7">
        <div
          className="absolute inset-0 pointer-events-none select-none overflow-hidden opacity-20 text-light-on-primary"
          aria-hidden="true"
        >
          {iconLayout.map((item) => (
            <span
              key={item.name}
              className={`material-symbols-outlined absolute ${item.cls}`}
            >
              {item.name}
            </span>
          ))}
        </div>

        <div className="relative max-w-5xl mx-auto flex items-center justify-between gap-2 sm:gap-4 px-2.5 sm:px-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-2 md:px-6 md:pt-4 md:pb-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={onLeftClick}
              aria-label={leftLabel}
              className="text-light-on-primary min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center hover:bg-coral-red-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-primary transition-colors duration-120 shrink-0"
            >
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                {leftIcon}
              </span>
            </button>

            <h1 className="font-headline text-[19px] sm:text-headline-lg text-light-on-primary tracking-wider truncate md:hidden">
              {title}
            </h1>
            <button
              type="button"
              onClick={() => onNavigate('leave')}
              className="hidden md:inline-block font-headline text-headline-lg text-light-on-primary tracking-wider whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-primary rounded-sm"
            >
              {title}
            </button>
          </div>

          {/* Desktop single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            <button
              type="button"
              onClick={() => onNavigate('leave')}
              className={`whitespace-nowrap shrink-0 font-label text-label-sm py-1 border-b-2 transition-colors duration-120 ${
                activeScreen === 'leave'
                  ? 'text-light-on-primary border-light-on-primary'
                  : 'text-light-on-primary/85 border-transparent hover:text-light-on-primary hover:border-light-on-primary/60'
              }`}
            >
              Leave History
            </button>
            <button
              type="button"
              onClick={() => onNavigate('new')}
              className={`whitespace-nowrap shrink-0 font-label text-label-sm py-1 border-b-2 transition-colors duration-120 ${
                activeScreen === 'new'
                  ? 'text-light-on-primary border-light-on-primary'
                  : 'text-light-on-primary/85 border-transparent hover:text-light-on-primary hover:border-light-on-primary/60'
              }`}
            >
              New Request
            </button>
            <button
              type="button"
              onClick={() => onNavigate('approvals')}
              className={`whitespace-nowrap shrink-0 font-label text-label-sm py-1 border-b-2 transition-colors duration-120 ${
                activeScreen === 'approvals'
                  ? 'text-light-on-primary border-light-on-primary'
                  : 'text-light-on-primary/85 border-transparent hover:text-light-on-primary hover:border-light-on-primary/60'
              }`}
            >
              Approvals ({pendingCount})
            </button>
          </nav>

          {/* Right Auth Action */}
          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                title={`Signed in as ${user.email ?? 'user'} — click to sign out`}
                className="min-h-[40px] px-3 rounded-md bg-light-on-primary/15 hover:bg-coral-red-dark text-light-on-primary font-label text-label-sm whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition-colors duration-120 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-primary"
              >
                <span className="max-w-[110px] truncate hidden sm:inline">
                  {user.displayName?.split(' ')[0] || 'Account'}
                </span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  logout
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                disabled={authLoading}
                className="min-h-[40px] px-3 rounded-md bg-light-on-primary text-coral-red-text hover:bg-coral-red-tint font-label text-label-sm whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors duration-120 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-primary disabled:opacity-70"
              >
                <span>{authLoading ? 'Loading' : 'Sign In'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Overlapping white tab bar matching uploaded screenshot */}
      <div className="relative -mt-6 px-3 md:px-6 max-w-5xl mx-auto">
        {children}
      </div>
    </header>
  );
}
