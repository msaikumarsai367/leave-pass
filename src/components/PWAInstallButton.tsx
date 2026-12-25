import React, { useEffect, useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install mobile app"
        title="Install Leave Pass on your phone"
        className="min-h-[38px] px-2.5 sm:px-3 rounded-md bg-light-on-primary text-coral-red-text hover:bg-coral-red-tint font-label text-label-sm whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors duration-120 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-primary"
      >
        <span
          className="material-symbols-outlined text-[18px]"
          aria-hidden="true"
        >
          download
        </span>
        <span className="hidden min-[360px]:inline">App</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#181C20]/45"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full max-w-sm bg-light-surface-card rounded-t-2xl md:rounded-xl px-5 pt-3 pb-[calc(20px+env(safe-area-inset-bottom))] md:p-5 shadow-xl flex flex-col gap-4">
            <div
              className="w-10 h-1 rounded-full bg-light-outline mx-auto md:hidden shrink-0"
              aria-hidden="true"
            />
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="./pwa-192x192.png"
                  alt="Leave Pass icon"
                  className="w-11 h-11 rounded-xl shrink-0"
                />
                <div>
                  <h2
                    id="pwa-guide-title"
                    className="font-headline text-headline-md text-light-on-surface"
                  >
                    Install Leave Pass
                  </h2>
                  <p className="font-body text-body-sm text-light-on-surface-subtle">
                    Add to your home screen for offline access
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="min-w-[36px] min-h-[36px] rounded-full inline-flex items-center justify-center text-light-on-surface-muted hover:bg-light-surface"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>

            {isIOS ? (
              <ol className="flex flex-col gap-2.5 font-body text-body-sm text-light-on-surface-muted list-decimal pl-5">
                <li>
                  Open this page in <strong className="text-light-on-surface">Safari</strong>.
                </li>
                <li>
                  Tap the <strong className="text-light-on-surface">Share</strong> icon in the toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-light-on-surface">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-light-on-surface">Add</strong> to launch Leave Pass like a native app.
                </li>
              </ol>
            ) : (
              <ol className="flex flex-col gap-2.5 font-body text-body-sm text-light-on-surface-muted list-decimal pl-5">
                <li>
                  Open this page in <strong className="text-light-on-surface">Chrome</strong> on your phone.
                </li>
                <li>
                  Tap the <strong className="text-light-on-surface">menu (⋮)</strong> in the top-right corner.
                </li>
                <li>
                  Tap <strong className="text-light-on-surface">Install app</strong> or{' '}
                  <strong className="text-light-on-surface">Add to Home screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-light-on-surface">Install</strong> to add the app icon to your phone.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-md bg-light-primary text-light-on-primary hover:bg-coral-red-dark font-label text-label-sm transition-colors duration-120"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
