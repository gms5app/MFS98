import { ShieldCheck, Globe2, Users, BookOpen } from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import type { LanguageCode } from '../types/mfs';
import { MFS_COURTYARD_URL, MfsLogo } from './MfsPrimitives';
import { PWAInstallButton } from './PWAInstallButton';

export function AuthScreen({
  strings,
  language,
  onChangeLanguage,
  onSignIn,
  isSigningIn,
  error,
  onOpenCeoLogin,
  onBrowseOffline,
  builtInCount = 170,
}: {
  strings: MfsStrings;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onSignIn: () => void;
  isSigningIn: boolean;
  error: string | null;
  onOpenCeoLogin: () => void;
  onBrowseOffline?: () => void;
  builtInCount?: number;
}) {
  return (
    <div dir={strings.dir} className="min-h-screen bg-[var(--mfs-bg)] text-[var(--mfs-text)] flex flex-col lg:flex-row">
      {/* Left Visual Panel */}
      <div className="relative lg:w-1/2 min-h-[220px] lg:min-h-screen overflow-hidden flex flex-col justify-between p-5 sm:p-10 text-white">
        <img
          src={MFS_COURTYARD_URL}
          alt="Traditional heritage courtyard archway"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#064E3B]/95 via-[#064E3B]/70 to-[#011A9C]/35" />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <MfsLogo size={42} />
            <div className="min-w-0">
              <div className="truncate text-lg font-extrabold tracking-tight text-white">{strings.appName}</div>
              <div className="truncate text-[11px] text-[#F0D98A]">{strings.appSubtitle}</div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-xl bg-black/25 p-1 backdrop-blur-sm">
            {(['en', 'ur', 'sd'] as LanguageCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLanguage(code)}
                className={`min-h-[34px] min-w-[36px] rounded-lg px-2 text-xs font-bold uppercase transition-colors ${
                  language === code ? 'bg-[#D9B44A] text-[#064E3B]' : 'text-white/90 hover:bg-white/10'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-6 lg:mt-10 max-w-lg">
          <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight tracking-tight text-balance">
            {strings.signInTitle}
          </h1>
          <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-white/90">
            {strings.signInSubtitle}
          </p>
          <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/20 pt-4 text-xs text-white/90">
            <div className="flex flex-col gap-1.5">
              <Users className="h-4 w-4 text-[#F0D98A]" />
              <span className="font-semibold">Family Directory</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <BookOpen className="h-4 w-4 text-[#F0D98A]" />
              <span className="font-semibold">13 Heritage Tools</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <Globe2 className="h-4 w-4 text-[#F0D98A]" />
              <span className="font-semibold">EN / UR / SD</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="flex flex-1 items-center justify-center p-4 sm:p-10 pb-8">
        <div className="w-full max-w-md rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3.5">
            <MfsLogo size={48} />
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[var(--mfs-text)]">{strings.appName}</h2>
              <p className="text-xs font-medium text-[var(--mfs-text-muted)]">{strings.ceoName}</p>
            </div>
          </div>

          <div className="mt-5 h-px w-full bg-[var(--mfs-border)]" />

          <p className="mt-5 text-sm leading-relaxed text-[var(--mfs-text-muted)]">
            Sign in with your Google account to unlock your private cloud family directory, encrypted per-account records, lineage tree, ledger, notes, marriages, events, and Gemini AI tools.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed font-medium text-red-700 break-words">
              {error}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              data-testid="google_sign_in"
              onClick={onSignIn}
              disabled={isSigningIn}
              className="gsi-material-button w-full justify-center gap-3"
            >
              <svg viewBox="0 0 48 48" className="h-5 w-5 shrink-0">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span>{isSigningIn ? 'Signing in...' : strings.signInWithGoogle}</span>
            </button>

            <button
              type="button"
              data-testid="ceo_login_shortcut"
              onClick={onOpenCeoLogin}
              className="min-h-[48px] w-full rounded-full border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-5 text-sm font-semibold text-[var(--mfs-text)] hover:border-[#D9B44A] transition-colors flex items-center justify-center gap-2"
            >
              <ShieldCheck className="h-4 w-4 text-[#A8831F]" />
              <span>{strings.ceoLoginShortcut}</span>
            </button>

            {onBrowseOffline && (
              <button
                type="button"
                data-testid="browse_offline_directory"
                onClick={onBrowseOffline}
                className="min-h-[48px] w-full rounded-full border border-[#087A50]/35 bg-[#087A50]/10 px-5 text-sm font-bold text-[#064E3B] dark:text-[#6EE7B7] hover:bg-[#087A50]/15 transition-colors flex items-center justify-center gap-2"
              >
                <Users className="h-4 w-4" />
                <span>
                  {language === 'ur'
                    ? `فیملی ڈائریکٹری کھولیں (${builtInCount} اراکین)`
                    : language === 'sd'
                    ? `خانداني ڊائريڪٽري کوليو (${builtInCount} ميمبر)`
                    : `Open Family Directory (${builtInCount} Members)`}
                </span>
              </button>
            )}

            <PWAInstallButton strings={strings} variant="button" />
          </div>
        </div>
      </div>
    </div>
  );
}
