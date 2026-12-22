import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  MoreVertical,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

type InstallVariant = 'button' | 'card' | 'drawer' | 'header';

const BANNER_DISMISS_KEY = 'mfs98_android_banner_dismissed_v1';

function InstallGuideModal({
  strings,
  isIOS,
  isInIframe,
  onClose,
}: {
  strings: MfsStrings;
  isIOS: boolean;
  isInIframe: boolean;
  onClose: () => void;
}) {
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-[#D9B44A]/40 bg-[var(--mfs-surface)] p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-[var(--mfs-primary)] text-white flex items-center justify-center shrink-0">
              <Smartphone className="h-5 w-5" />
            </div>
            <h3 className="text-base font-extrabold text-[var(--mfs-text)] leading-snug">
              {isIOS ? strings.installIosTitle : strings.installAndroidTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.installClose}
            className="h-8 w-8 rounded-lg bg-[var(--mfs-surface-muted)] flex items-center justify-center shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5 text-sm text-[var(--mfs-text)]">
          <div className="flex items-start gap-3 rounded-2xl bg-[var(--mfs-surface-muted)] p-3">
            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--mfs-primary)] text-xs font-bold text-white">
              1
            </div>
            <div className="flex items-center gap-1.5 leading-snug">
              {isIOS ? <Share className="h-4 w-4 shrink-0 text-[var(--mfs-primary)]" /> : null}
              <span>{isIOS ? strings.installIosStep1 : strings.installAndroidStep1}</span>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-[var(--mfs-surface-muted)] p-3">
            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--mfs-primary)] text-xs font-bold text-white">
              2
            </div>
            <div className="flex items-center gap-1.5 leading-snug">
              {!isIOS ? <MoreVertical className="h-4 w-4 shrink-0 text-[var(--mfs-primary)]" /> : null}
              <span>{isIOS ? strings.installIosStep2 : strings.installAndroidStep2}</span>
            </div>
          </div>

          {!isIOS && (
            <div className="flex items-start gap-3 rounded-2xl bg-[var(--mfs-surface-muted)] p-3">
              <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--mfs-primary)] text-xs font-bold text-white">
                3
              </div>
              <div className="leading-snug">{strings.installAndroidStep3}</div>
            </div>
          )}
        </div>

        {isInIframe && (
          <div className="rounded-2xl border border-[#D9B44A]/50 bg-[#D9B44A]/10 p-3 space-y-2 text-xs text-[var(--mfs-text)]">
            <p className="leading-relaxed">{strings.installOpenStandaloneNote}</p>
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-bold text-[var(--mfs-primary)] hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>{strings.installOpenAppLink}</span>
            </a>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] w-full rounded-xl bg-[var(--mfs-primary)] text-sm font-bold text-white hover:opacity-95 transition-opacity"
        >
          {strings.installClose}
        </button>
      </div>
    </div>
  );
}

export function PWAInstallButton({
  strings,
  variant = 'button',
}: {
  strings: MfsStrings;
  variant?: InstallVariant;
}) {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'header' && (
        <button
          type="button"
          data-testid="install_phone_header_btn"
          onClick={handleClick}
          aria-label={strings.installToPhone}
          title={strings.installToPhone}
          className="flex h-10 items-center gap-1.5 rounded-xl bg-[#D9B44A] px-2.5 sm:px-3 text-xs font-extrabold text-[#131D64] shadow-sm hover:bg-[#F0D98A] transition-colors shrink-0"
        >
          <Smartphone className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline truncate max-w-[140px]">{strings.installBtnLabel}</span>
        </button>
      )}

      {variant === 'drawer' && (
        <button
          type="button"
          data-testid="install_phone_drawer_btn"
          onClick={handleClick}
          className="min-h-[48px] w-full rounded-2xl px-4 text-start text-sm font-bold text-[var(--mfs-secondary)] dark:text-[#A3BBE8] bg-[#D9B44A]/20 hover:bg-[#D9B44A]/35 flex items-center gap-3 transition-colors"
        >
          <Smartphone className="h-5 w-5 text-[#A8831F] dark:text-[#F0D98A] shrink-0" />
          <span className="truncate">{strings.installToPhone}</span>
        </button>
      )}

      {variant === 'button' && (
        <button
          type="button"
          data-testid="install_phone_btn"
          onClick={handleClick}
          className="min-h-[48px] w-full rounded-full border border-[#D9B44A]/70 bg-[#D9B44A]/15 px-5 text-sm font-bold text-[var(--mfs-text)] hover:bg-[#D9B44A]/25 transition-colors flex items-center justify-center gap-2"
        >
          <Smartphone className="h-4 w-4 text-[#A8831F] dark:text-[#F0D98A]" />
          <span>{strings.installToPhone}</span>
        </button>
      )}

      {variant === 'card' && (
        <section className="rounded-3xl border border-[#D9B44A]/50 bg-[var(--mfs-surface)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-[var(--mfs-primary)] text-white flex items-center justify-center shrink-0">
              <Smartphone className="h-6 w-6" />
            </div>
            <div>
              <div className="text-base font-extrabold text-[var(--mfs-text)]">{strings.installToPhone}</div>
              <div className="text-xs text-[var(--mfs-text-muted)] mt-0.5">{strings.installToPhoneDesc}</div>
              {isInstallable && (
                <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#0F7A3E] dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{strings.installReadyHint}</span>
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            data-testid="install_phone_settings_btn"
            onClick={handleClick}
            className="min-h-[46px] rounded-xl px-5 text-sm font-bold text-white bg-[var(--mfs-primary)] hover:opacity-95 transition-opacity shrink-0 flex items-center justify-center gap-2"
          >
            <Download className="h-4 w-4" />
            <span>{strings.installBtnLabel}</span>
          </button>
        </section>
      )}

      {showGuide && (
        <InstallGuideModal
          strings={strings}
          isIOS={isIOS}
          isInIframe={isInIframe}
          onClose={() => setShowGuide(false)}
        />
      )}
    </>
  );
}

export function InstallAndroidBanner({ strings }: { strings: MfsStrings }) {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(BANNER_DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  if (isInstalled || dismissed) {
    return null;
  }

  const handleInstall = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    setShowGuide(true);
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(BANNER_DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <>
      <div
        data-testid="install_android_banner"
        className="no-print mb-4 rounded-2xl border border-[#D9B44A]/60 bg-[var(--mfs-surface)] px-4 py-3 shadow-xs flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-xl bg-[var(--mfs-primary)] text-white flex items-center justify-center shrink-0">
            <Smartphone className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-[var(--mfs-text)] leading-tight">
              {strings.installToPhone}
            </div>
            <div className="text-xs text-[var(--mfs-text-muted)] truncate">
              {isInstallable ? strings.installReadyHint : strings.installToPhoneDesc}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 ms-auto">
          <button
            type="button"
            data-testid="install_android_banner_btn"
            onClick={handleInstall}
            className="min-h-[40px] rounded-xl px-4 text-xs font-extrabold text-[#131D64] shadow-xs flex items-center gap-1.5"
            style={{ background: 'linear-gradient(135deg, #F0D98A, #D9B44A)' }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>{strings.installBtnLabel}</span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={strings.installClose}
            className="h-9 w-9 rounded-xl bg-[var(--mfs-surface-muted)] text-[var(--mfs-text-muted)] hover:text-[var(--mfs-text)] flex items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showGuide && (
        <InstallGuideModal
          strings={strings}
          isIOS={isIOS}
          isInIframe={isInIframe}
          onClose={() => setShowGuide(false)}
        />
      )}
    </>
  );
}

export function OfflineIndicator({ strings }: { strings: MfsStrings }) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="no-print fixed bottom-24 md:bottom-4 start-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg">
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>{strings.offlineBanner}</span>
    </div>
  );
}
