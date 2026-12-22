import { useState } from 'react';
import { ShieldCheck, Globe2, Users, BookOpen, Copy, Check, ExternalLink } from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import type { LanguageCode } from '../types/mfs';
import { FIREBASE_AUTH_CONSOLE_URL, getCurrentAuthHost } from '../lib/firebase';
import { MFS_COURTYARD_URL, MfsLogo } from './MfsPrimitives';
import { PWAInstallButton } from './PWAInstallButton';

export function AuthScreen({
  strings,
  language,
  onChangeLanguage,
  onSignIn,
  isSigningIn,
  error,
  errorCode,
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
  errorCode?: string | null;
  onOpenCeoLogin: () => void;
  onBrowseOffline?: () => void;
  builtInCount?: number;
}) {
  const [copiedHost, setCopiedHost] = useState(false);
  const authHost = getCurrentAuthHost();
  const isUnauthorizedDomain =
    errorCode === 'auth/unauthorized-domain' ||
    Boolean(error && (error.includes('unauthorized-domain') || error.includes('not authorized in Firebase Auth')));
  const isDisallowedWebView =
    errorCode === 'auth/disallowed-useragent' ||
    Boolean(error && error.toLowerCase().includes('webview'));

  const handleCopyHost = async () => {
    try {
      await navigator.clipboard.writeText(authHost);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = authHost;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedHost(true);
    setTimeout(() => setCopiedHost(false), 2000);
  };

  return (
    <div dir={strings.dir} className="min-h-screen bg-[var(--mfs-bg)] text-[var(--mfs-text)] flex flex-col lg:flex-row">
      {/* Left Visual Panel */}
      <div className="relative lg:w-1/2 min-h-[210px] lg:min-h-screen overflow-hidden flex flex-col justify-between p-5 pt-6 sm:p-10 text-white">
        <img
          src={MFS_COURTYARD_URL}
          alt="Traditional heritage courtyard archway"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#131D64]/95 via-[#0D61E8]/75 to-[#3A9DF3]/45" />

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
                  language === code ? 'bg-white text-[#131D64]' : 'text-white/90 hover:bg-white/10'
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

          {error && isUnauthorizedDomain && (
            <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950 space-y-2.5">
              <div className="font-bold">
                {language === 'ur'
                  ? `گوگل لاگ ان کے لیے "${authHost}" کو اجازت دیں`
                  : language === 'sd'
                  ? `گوگل لاگ ان لاءِ "${authHost}" کي اجازت ڏيو`
                  : `Allow "${authHost}" in Firebase Auth`}
              </div>
              <p className="text-[11px] leading-relaxed">
                {language === 'ur'
                  ? 'نیچے Firebase Console کھولیں، پھر Authentication ← Settings ← Authorized domains میں جا کر نیچے دیا گیا نام شامل کریں اور محفوظ کریں۔'
                  : language === 'sd'
                  ? 'هيٺ Firebase Console کوليو، پوءِ Authentication ← Settings ← Authorized domains ۾ وڃي هيٺ ڏنل نالو شامل ڪريو ۽ محفوظ ڪريو.'
                  : 'Open Firebase Console below, go to Authentication → Settings → Authorized domains, add the domain below, and tap Save.'}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyHost}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-amber-400 bg-white px-3 text-xs font-bold text-amber-900"
                >
                  {copiedHost ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>
                    {copiedHost
                      ? language === 'ur' ? 'کاپی ہو گیا' : language === 'sd' ? 'ڪاپي ٿي ويو' : 'Copied!'
                      : language === 'ur' ? `"${authHost}" کاپی کریں` : language === 'sd' ? `"${authHost}" ڪاپي ڪريو` : `Copy "${authHost}"`}
                  </span>
                </button>
                <a
                  href={FIREBASE_AUTH_CONSOLE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[var(--mfs-primary)] px-3 text-xs font-bold text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>
                    {language === 'ur' ? 'Firebase Console کھولیں' : language === 'sd' ? 'Firebase Console کوليو' : 'Open Firebase Console'}
                  </span>
                </a>
              </div>
            </div>
          )}

          {error && !isUnauthorizedDomain && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed font-medium text-red-700 break-words">
              {isDisallowedWebView
                ? language === 'ur'
                  ? 'گوگل اس APK کے اندر براہِ راست لاگ ان بلاک کرتا ہے۔ اپنا اکاؤنٹ لنک کرنے کے لیے MFS91 کو Chrome براؤزر میں کھولیں، یا نیچے فیملی ڈائریکٹری آف لائن استعمال کریں۔'
                  : language === 'sd'
                  ? 'گوگل هن APK اندر سڌو لاگ ان بلاڪ ڪري ٿو. اڪائونٽ لنڪ ڪرڻ لاءِ MFS91 کي Chrome برائوزر ۾ کوليو، يا هيٺ خانداني ڊائريڪٽري آف لائن استعمال ڪريو.'
                  : error
                : error}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3">
            {onBrowseOffline && (
              <button
                type="button"
                data-testid="browse_offline_directory"
                onClick={onBrowseOffline}
                className="min-h-[48px] w-full rounded-full bg-[var(--mfs-primary)] px-5 text-sm font-bold text-white hover:bg-[var(--mfs-secondary)] transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <Users className="h-4 w-4 text-[#F0D98A]" />
                <span>
                  {language === 'ur'
                    ? `فیملی ڈائریکٹری کھولیں (${builtInCount} اراکین)`
                    : language === 'sd'
                    ? `خانداني ڊائريڪٽري کوليو (${builtInCount} ميمبر)`
                    : `Open Family Directory (${builtInCount} Members)`}
                </span>
              </button>
            )}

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
              <span>{isSigningIn ? (language === 'ur' ? 'سائن ان ہو رہا ہے...' : language === 'sd' ? 'سائن ان ٿي رهيو آهي...' : 'Signing in...') : strings.signInWithGoogle}</span>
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

            <PWAInstallButton strings={strings} variant="button" />
          </div>
        </div>
      </div>
    </div>
  );
}
