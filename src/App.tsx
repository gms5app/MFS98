/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Menu,
  Bell,
  Settings as SettingsIcon,
  Sun,
  Moon,
  Home,
  Users,
  Plus,
  LayoutGrid,
  Wrench,
  MessageSquare,
  User as UserIcon,
  Sparkles,
  Crown,
  LogOut,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  FamilyMember,
  LanguageCode,
  MemberFilter,
  RouteId,
  UserProfile,
} from './types/mfs';
import { getFontOption, getThemePreset } from './lib/themes';
import { getStrings } from './lib/i18n';
import { getUpcomingBirthdays } from './lib/familyStats';
import { translateMemberText } from './lib/memberI18n';
import { MFS98_BACKUP_MEMBERS } from './data/mfs98BackupMembers';
import {
  AuthActionError,
  batchImportMembers,
  completeGoogleRedirectSignIn,
  fetchOrCreateProfile,
  listMembers,
  logAuditAction,
  removeMember,
  saveMember,
  signInWithGoogle,
  signOutUser,
  subscribeAuth,
  testConnection,
  updateUserProfile,
} from './lib/firebase';
import { ErrorBoundary, MfsLogo } from './components/MfsPrimitives';
import { AuthScreen } from './components/AuthScreen';
import { HomeDashboard } from './components/HomeDashboard';
import { MembersDirectory } from './components/MembersDirectory';
import { MemberDetailView } from './components/MemberDetailView';
import { MemberFormView } from './components/MemberFormView';
import { FamilyCardsView } from './components/FamilyCardsView';
import { ToolsHubView } from './components/ToolsHubView';
import { AiStudioView } from './components/AiStudioView';
import { FamilyChatView, ProfileView } from './components/ChatAndProfileViews';
import { SettingsView } from './components/SettingsView';
import { AdminPanelView, CeoLoginView } from './components/AdminCeoViews';
import { InstallAndroidBanner, OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import {
  hideNativeSplash,
  registerAndroidBackButton,
  subscribeNativeNetwork,
  syncNativeStatusBar,
} from './lib/capacitorBridge';

const SETTINGS_KEY = 'mfs98_settings_v1';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'emerald',
  headerStartHex: '#087A50',
  headerEndHex: '#064E3B',
  headerGlow: true,
  card3dMotion: true,
  fontId: 'plus_jakarta_sans',
  baseFontSize: 15,
  language: 'en',
  gridColumns: 2,
  cardSize: 'medium',
  redLineAgeLimit: 25,
  autoSingleOver18: true,
  privacyHideDetails: false,
  autoCloudBackup: true,
  cardConfig: { hidden: [], customLabels: {} },
};

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <Mfs98App />
    </ErrorBoundary>
  );
}

function Mfs98App() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authErrorCode, setAuthErrorCode] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const isAdminBuild = import.meta.env.VITE_APP_MODE === 'admin';
  const [route, setRoute] = useState<RouteId>(isAdminBuild ? 'admin_panel' : 'home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [editingFromAdmin, setEditingFromAdmin] = useState(false);
  const [ceoUnlocked, setCeoUnlocked] = useState(false);
  const [showCeoWhenSignedOut, setShowCeoWhenSignedOut] = useState(isAdminBuild);
  const [offlineMode, setOfflineMode] = useState(false);
  const [uploadingBuiltIn, setUploadingBuiltIn] = useState(false);
  const [uploadBannerMsg, setUploadBannerMsg] = useState<string | null>(null);

  const [filter, setFilter] = useState<MemberFilter>({
    search: '',
    category: 'all',
    status: 'All',
    branch: '',
    city: '',
    birthYearFrom: '',
    birthYearTo: '',
    birthMonth: '',
  });

  const strings = getStrings(settings.language);
  const theme = getThemePreset(settings.theme);

  // Sync theme, font, direction, and dark class to <html>
  useEffect(() => {
    const root = document.documentElement;
    const font = getFontOption(settings.fontId);
    const activeFont =
      settings.language !== 'en' && !font.rtlFriendly
        ? '"Noto Naskh Arabic", "Noto Nastaliq Urdu", serif'
        : font.cssFamily;

    root.style.setProperty('--mfs-primary', theme.primary);
    root.style.setProperty('--mfs-secondary', theme.secondary);
    root.style.setProperty('--mfs-accent', theme.accent);
    root.style.setProperty('--mfs-accent-light', theme.accentLight);
    root.style.setProperty('--mfs-accent-deep', theme.accentDeep);
    root.style.setProperty('--mfs-bg', theme.bg);
    root.style.setProperty('--mfs-surface', theme.surface);
    root.style.setProperty('--mfs-surface-muted', theme.surfaceMuted);
    root.style.setProperty('--mfs-text', theme.text);
    root.style.setProperty('--mfs-text-muted', theme.textMuted);
    root.style.setProperty('--mfs-border', theme.border);
    root.style.setProperty('--mfs-header-start', settings.headerStartHex || theme.primary);
    root.style.setProperty('--mfs-header-end', settings.headerEndHex || theme.secondary);
    root.style.setProperty('--mfs-font-family', activeFont);
    root.style.setProperty('--mfs-base-font-size', `${settings.baseFontSize}px`);
    root.dir = strings.dir;
    root.lang = settings.language;

    if (theme.isDark) root.classList.add('dark');
    else root.classList.remove('dark');

    syncNativeStatusBar(settings.headerStartHex || theme.primary, true);

    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings, theme, strings.dir]);

  // Hide native Android splash screen once auth readiness settles
  useEffect(() => {
    if (authReady) {
      hideNativeSplash();
    }
  }, [authReady]);

  // Handle Android hardware Back button cleanly across drawers, popovers, and routes
  useEffect(() => {
    return registerAndroidBackButton(() => {
      if (drawerOpen) {
        setDrawerOpen(false);
        return true;
      }
      if (notifOpen) {
        setNotifOpen(false);
        return true;
      }
      if (!user && showCeoWhenSignedOut) {
        setShowCeoWhenSignedOut(false);
        return true;
      }
      if (route === 'member_detail') {
        setRoute('members');
        return true;
      }
      if (route === 'add' && editingMember) {
        setEditingMember(null);
        setRoute('member_detail');
        return true;
      }
      if (route === 'ceo_login') {
        setRoute('settings');
        return true;
      }
      if (route !== 'home') {
        setRoute('home');
        return true;
      }
      if (!user && offlineMode) {
        setOfflineMode(false);
        return true;
      }
      return false;
    });
  }, [drawerOpen, notifOpen, route, editingMember, user, showCeoWhenSignedOut, offlineMode]);

  useEffect(() => {
    testConnection().then(setIsOnline);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    completeGoogleRedirectSignIn().catch((err) => {
      if (err instanceof AuthActionError) {
        setAuthErrorCode(err.code);
        setAuthError(err.message);
      } else if (err) {
        setAuthError(err instanceof Error ? err.message : String(err));
      }
    });

    const unsub = subscribeAuth(async (signedInUser) => {
      setUser(signedInUser);
      setAuthReady(true);
      if (signedInUser) {
        setLoadingData(true);
        try {
          const [prof, list] = await Promise.all([
            fetchOrCreateProfile(signedInUser),
            listMembers(signedInUser.uid),
          ]);
          setProfile(prof);
          setMembers(list);
        } catch (err) {
          console.error('Initial data load failed:', err);
        } finally {
          setLoadingData(false);
        }
      } else {
        setProfile(null);
        setMembers([]);
      }
    });

    const unsubNetwork = subscribeNativeNetwork((connected) => setIsOnline(connected));

    return () => {
      unsub();
      unsubNetwork();
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const usingBuiltInBackup = !user && offlineMode || Boolean(user && !loadingData && members.length === 0);
  const displayMembers = usingBuiltInBackup ? MFS98_BACKUP_MEMBERS : members;
  const isReadOnlyDirectory = offlineMode || usingBuiltInBackup;

  const todaysBirthdays = useMemo(
    () => getUpcomingBirthdays(displayMembers, 0).filter((b) => b.daysUntil === 0),
    [displayMembers]
  );

  const updateSettings = (patch: Partial<AppSettings>) =>
    setSettings((prev) => ({ ...prev, ...patch }));

  const toggleLightDark = () => {
    const nextTheme = theme.isDark ? 'emerald' : 'dark';
    const nextPreset = getThemePreset(nextTheme);
    updateSettings({
      theme: nextTheme,
      headerStartHex: nextPreset.primary,
      headerEndHex: nextPreset.secondary,
    });
  };

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    setAuthErrorCode(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      if (err instanceof AuthActionError) {
        setAuthErrorCode(err.code);
        setAuthError(err.message);
      } else {
        setAuthError(err instanceof Error ? err.message : 'Sign-in was cancelled or blocked.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const refreshMembers = async () => {
    if (!user) return;
    const list = await listMembers(user.uid);
    setMembers(list);
  };

  const handleUploadBuiltInBackup = async () => {
    if (!user) return;
    setUploadingBuiltIn(true);
    setUploadBannerMsg(null);
    try {
      await batchImportMembers(user.uid, MFS98_BACKUP_MEMBERS);
      await refreshMembers();
      const ts = new Date().toISOString();
      await updateUserProfile(user.uid, { lastBackupAt: ts, memberCount: MFS98_BACKUP_MEMBERS.length });
      setProfile((p) => (p ? { ...p, lastBackupAt: ts, memberCount: MFS98_BACKUP_MEMBERS.length } : p));
      await logAuditAction(user.uid, 'IMPORT', 'Members', `Uploaded ${MFS98_BACKUP_MEMBERS.length} built-in backup records`);
      setUploadBannerMsg(
        settings.language === 'ur'
          ? `تمام ${MFS98_BACKUP_MEMBERS.length} اراکین کامیابی سے کلاؤڈ میں اپ لوڈ ہو گئے۔`
          : settings.language === 'sd'
          ? `سڀ ${MFS98_BACKUP_MEMBERS.length} ميمبر ڪاميابي سان ڪلائوڊ ۾ اپ لوڊ ٿي ويا.`
          : `Uploaded all ${MFS98_BACKUP_MEMBERS.length} backup members to cloud.`
      );
    } finally {
      setUploadingBuiltIn(false);
    }
  };

  const handleSaveMember = async (payload: Partial<FamilyMember> & { id?: string }, isEdit: boolean) => {
    if (!user) return;
    const id = await saveMember(user.uid, payload, isEdit);
    await logAuditAction(user.uid, isEdit ? 'UPDATE' : 'CREATE', 'Member', `${isEdit ? 'Updated' : 'Added'} ${payload.name}`);
    await refreshMembers();
    if (settings.autoCloudBackup) {
      const ts = new Date().toISOString();
      await updateUserProfile(user.uid, { lastBackupAt: ts, memberCount: members.length + (isEdit ? 0 : 1) });
      setProfile((p) => (p ? { ...p, lastBackupAt: ts } : p));
    }
    const fresh = (await listMembers(user.uid)).find((m) => m.id === id);
    if (editingFromAdmin) {
      setRoute('admin_panel');
    } else if (fresh) {
      setSelectedMember(fresh);
      setRoute('member_detail');
    } else {
      setRoute('members');
    }
    setEditingMember(null);
    setEditingFromAdmin(false);
  };

  const handleDeleteMember = async (m: FamilyMember) => {
    if (!user) return;
    await removeMember(user.uid, m.id);
    await logAuditAction(user.uid, 'DELETE', 'Member', `Deleted ${m.name}`);
    await refreshMembers();
    if (selectedMember?.id === m.id) setSelectedMember(null);
  };

  const handleUpdatePhoto = async (m: FamilyMember, thumb: string) => {
    if (!user) return;
    await saveMember(user.uid, { ...m, photoThumb: thumb }, true);
    await refreshMembers();
    if (selectedMember?.id === m.id) setSelectedMember({ ...m, photoThumb: thumb });
  };

  const openCategory = (category: string) => {
    setFilter((f) => ({ ...f, category, status: 'All', branch: '', city: '' }));
    setRoute('members');
  };

  const openAdmin = () => {
    setDrawerOpen(false);
    setRoute(ceoUnlocked ? 'admin_panel' : 'ceo_login');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[var(--mfs-bg)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <MfsLogo size={56} />
          <div className="text-sm font-semibold text-[var(--mfs-text-muted)]">Loading MFS91...</div>
        </div>
      </div>
    );
  }

  // Signed-out CEO Login flow (also default startup for standalone MFS91 Admin build)
  if (!user && showCeoWhenSignedOut) {
    if (ceoUnlocked) {
      return (
        <div dir={strings.dir} className="min-h-screen bg-[var(--mfs-bg)] p-4 sm:p-6 max-w-5xl mx-auto">
          <AdminPanelView
            strings={strings}
            language={settings.language}
            uid={null}
            members={MFS98_BACKUP_MEMBERS}
            canModifyMembers={false}
            settings={settings}
            onChangeSettings={updateSettings}
            onRequestGoogleSignIn={handleSignIn}
            onLock={() => {
              setCeoUnlocked(false);
              if (!isAdminBuild) setShowCeoWhenSignedOut(false);
            }}
          />
        </div>
      );
    }
    return (
      <CeoLoginView
        strings={strings}
        titleOverride={isAdminBuild ? 'MFS91 Admin Panel' : undefined}
        onSuccess={() => {
          setCeoUnlocked(true);
          if (isAdminBuild) setRoute('admin_panel');
        }}
        onBack={isAdminBuild ? undefined : () => setShowCeoWhenSignedOut(false)}
      />
    );
  }

  // Standalone Admin build: require CEO passcode even when Google user session is active
  if (isAdminBuild && user && !ceoUnlocked) {
    return (
      <CeoLoginView
        strings={strings}
        titleOverride="MFS91 Admin Panel"
        onSuccess={() => {
          setCeoUnlocked(true);
          setRoute('admin_panel');
        }}
      />
    );
  }

  if (!user && !offlineMode) {
    return (
      <AuthScreen
        strings={strings}
        language={settings.language}
        onChangeLanguage={(lang) => updateSettings({ language: lang })}
        onSignIn={handleSignIn}
        isSigningIn={isSigningIn}
        error={authError}
        errorCode={authErrorCode}
        onOpenCeoLogin={() => setShowCeoWhenSignedOut(true)}
        onBrowseOffline={() => {
          setOfflineMode(true);
          setRoute('members');
        }}
        builtInCount={MFS98_BACKUP_MEMBERS.length}
      />
    );
  }

  if (route === 'ceo_login') {
    return (
      <CeoLoginView
        strings={strings}
        onSuccess={() => {
          setCeoUnlocked(true);
          setRoute('admin_panel');
        }}
        onBack={() => setRoute('settings')}
      />
    );
  }

  const navItems: Array<{ id: RouteId; label: string; icon: React.ComponentType<{ className?: string }>; testId: string; isAdd?: boolean }> = [
    { id: 'home', label: strings.navHome, icon: Home, testId: 'nav_home' },
    { id: 'members', label: strings.navMembers, icon: Users, testId: 'nav_members' },
    { id: 'add', label: strings.navAdd, icon: Plus, testId: 'nav_add', isAdd: true },
    { id: 'records', label: strings.navRecords, icon: LayoutGrid, testId: 'nav_cards' },
    { id: 'settings', label: strings.navSettings, icon: SettingsIcon, testId: 'nav_settings' },
  ];

  const handleNavClick = (id: RouteId) => {
    if (id === 'add') setEditingMember(null);
    setRoute(id);
  };

  return (
    <div dir={strings.dir} className="min-h-screen bg-[var(--mfs-bg)] text-[var(--mfs-text)] flex flex-col">
      {/* Curved Emerald & Gold Top Header */}
      <header
        className={`no-print sticky top-0 z-30 relative overflow-hidden rounded-b-[28px] px-4 sm:px-6 py-3 text-white shadow-md ${
          settings.headerGlow ? 'mfs-header-glow' : ''
        }`}
        style={{
          background: `linear-gradient(135deg, var(--mfs-header-start), var(--mfs-header-end))`,
        }}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <MfsLogo size={40} />
            <div className="min-w-0">
              <div className="truncate text-base font-extrabold tracking-tight leading-tight">
                {strings.appName}
              </div>
              <div className="truncate text-[11px] font-medium text-[#F0D98A]">
                {isOnline ? strings.cloudSynced : strings.localMode}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <PWAInstallButton strings={strings} variant="header" />

            <select
              aria-label="Language selector"
              value={settings.language}
              onChange={(e) => updateSettings({ language: e.target.value as LanguageCode })}
              className="min-h-[40px] rounded-xl bg-white/15 px-2.5 text-xs font-bold uppercase text-white outline-none hover:bg-white/25 cursor-pointer"
            >
              <option value="en" className="text-slate-900">EN</option>
              <option value="ur" className="text-slate-900">UR</option>
              <option value="sd" className="text-slate-900">SD</option>
            </select>

            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Today's birthdays notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20"
            >
              <Bell className="h-4 w-4" />
              {todaysBirthdays.length > 0 && (
                <span className="absolute top-2 end-2 h-2 w-2 rounded-full bg-[#F0D98A]" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleLightDark}
              aria-label="Toggle Light/Dark theme"
              className="hidden md:flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20"
            >
              {theme.isDark ? <Sun className="h-4 w-4 text-[#F0D98A]" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setRoute('settings')}
              aria-label="Settings"
              className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20"
            >
              <SettingsIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (!user) {
                  setOfflineMode(false);
                } else {
                  setRoute('profile');
                }
              }}
              aria-label={user ? 'Profile' : 'Sign In'}
              className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-[#F0D98A]/70 bg-white/15 text-xs font-extrabold"
            >
              {user?.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || 'User'} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              ) : (
                (user?.displayName || 'M').slice(0, 1).toUpperCase()
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Birthdays Popover */}
      {notifOpen && (
        <div className="fixed top-20 end-4 z-40 w-72 rounded-2xl border border-[#D9B44A]/50 bg-[var(--mfs-surface)] p-4 shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-[var(--mfs-text)]">{strings.todaysBirthdays}</span>
            <button type="button" onClick={() => setNotifOpen(false)} className="p-1"><X className="h-4 w-4" /></button>
          </div>
          {todaysBirthdays.length === 0 ? (
            <p className="text-xs text-[var(--mfs-text-muted)]">No birthdays today.</p>
          ) : (
            <div className="space-y-1.5">
              {todaysBirthdays.map((b) => (
                <button
                  key={b.member.id}
                  type="button"
                  onClick={() => {
                    setSelectedMember(b.member);
                    setRoute('member_detail');
                    setNotifOpen(false);
                  }}
                  className="w-full rounded-lg bg-[var(--mfs-surface-muted)] p-2 text-start text-xs font-semibold hover:underline"
                >
                  {translateMemberText(b.member.name, settings.language)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Body Layout with Side NavigationRail (>= md) */}
      <div className="flex flex-1 mx-auto w-full max-w-[1400px]">
        <aside className="no-print hidden md:flex w-[96px] lg:w-[210px] shrink-0 flex-col gap-1.5 border-e border-[var(--mfs-border)] bg-[var(--mfs-surface)]/70 p-3 pt-6">
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={item.testId}
                onClick={() => handleNavClick(item.id)}
                className={`min-h-[48px] rounded-2xl px-3 flex items-center justify-center lg:justify-start gap-3 text-sm font-bold transition-all mfs-press ${
                  item.isAdd
                    ? 'text-[#064E3B] shadow-sm'
                    : active
                    ? 'bg-[var(--mfs-primary)] text-white'
                    : 'text-[var(--mfs-text-muted)] hover:bg-[var(--mfs-surface-muted)] hover:text-[var(--mfs-text)]'
                }`}
                style={item.isAdd ? { background: 'linear-gradient(135deg, #F0D98A, #D9B44A)' } : undefined}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                <span className="hidden lg:inline truncate">{item.label}</span>
              </button>
            );
          })}

          <div className="my-3 h-px bg-[var(--mfs-border)]" />

          <button type="button" onClick={() => setRoute('tools')} className={`min-h-[44px] rounded-xl px-3 flex items-center justify-center lg:justify-start gap-3 text-xs font-bold ${route === 'tools' ? 'bg-[var(--mfs-primary)]/15 text-[var(--mfs-primary)]' : 'text-[var(--mfs-text-muted)] hover:bg-[var(--mfs-surface-muted)]'}`}>
            <Wrench className="h-4 w-4 shrink-0" />
            <span className="hidden lg:inline truncate">{strings.drawerTools}</span>
          </button>
          <button type="button" onClick={() => setRoute('chat')} className={`min-h-[44px] rounded-xl px-3 flex items-center justify-center lg:justify-start gap-3 text-xs font-bold ${route === 'chat' ? 'bg-[var(--mfs-primary)]/15 text-[var(--mfs-primary)]' : 'text-[var(--mfs-text-muted)] hover:bg-[var(--mfs-surface-muted)]'}`}>
            <MessageSquare className="h-4 w-4 shrink-0" />
            <span className="hidden lg:inline truncate">{strings.drawerChat}</span>
          </button>
          <button type="button" onClick={() => setRoute('ai_studio')} className={`min-h-[44px] rounded-xl px-3 flex items-center justify-center lg:justify-start gap-3 text-xs font-bold ${route === 'ai_studio' ? 'bg-[var(--mfs-primary)]/15 text-[var(--mfs-primary)]' : 'text-[var(--mfs-text-muted)] hover:bg-[var(--mfs-surface-muted)]'}`}>
            <Sparkles className="h-4 w-4 shrink-0" />
            <span className="hidden lg:inline truncate">{strings.drawerAiStudio}</span>
          </button>
          <button type="button" onClick={openAdmin} className={`min-h-[44px] rounded-xl px-3 flex items-center justify-center lg:justify-start gap-3 text-xs font-bold ${route === 'admin_panel' ? 'bg-amber-100 text-amber-900' : 'text-[var(--mfs-text-muted)] hover:bg-[var(--mfs-surface-muted)]'}`}>
            <Crown className="h-4 w-4 shrink-0 text-[#A8831F]" />
            <span className="hidden lg:inline truncate">{strings.drawerAdmin}</span>
          </button>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 pb-28 md:pb-8">
          <InstallAndroidBanner strings={strings} />

          {!user && offlineMode && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9B44A]/60 bg-[#FFF8E6] px-4 py-3 text-[#4A3806]">
              <div className="text-xs font-semibold leading-relaxed">
                {settings.language === 'ur'
                  ? `آف لائن ڈائریکٹری: تمام ${MFS98_BACKUP_MEMBERS.length} اراکین انگریزی، اردو اور سندھی میں دستیاب ہیں۔ کلاؤڈ پر محفوظ کرنے کے لیے سائن ان کریں۔`
                  : settings.language === 'sd'
                  ? `آف لائن ڊائريڪٽري: سڀ ${MFS98_BACKUP_MEMBERS.length} ميمبر انگريزي، اردو ۽ سنڌي ۾ دستياب آهن. ڪلائوڊ تي محفوظ ڪرڻ لاءِ سائن ان ڪريو.`
                  : `Offline Directory: Viewing all ${MFS98_BACKUP_MEMBERS.length} backup members in EN / UR / SD. Sign in to save to your cloud account.`}
              </div>
              <button
                type="button"
                onClick={() => setOfflineMode(false)}
                className="min-h-[38px] rounded-xl bg-[#064E3B] px-3.5 text-xs font-bold text-white"
              >
                {settings.language === 'ur' ? 'سائن ان کریں' : settings.language === 'sd' ? 'سائن ان ڪريو' : 'Sign In'}
              </button>
            </div>
          )}

          {user && !loadingData && members.length === 0 && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9B44A]/60 bg-[#FFF8E6] px-4 py-3 text-[#4A3806]">
              <div className="text-xs font-semibold leading-relaxed">
                {uploadBannerMsg ||
                  (settings.language === 'ur'
                    ? `بیک اپ کے تمام ${MFS98_BACKUP_MEMBERS.length} اراکین لوڈ ہیں۔ کلاؤڈ میں محفوظ کرنے کے لیے بٹن دبائیں۔`
                    : settings.language === 'sd'
                    ? `بيڪ اپ جا سڀ ${MFS98_BACKUP_MEMBERS.length} ميمبر لوڊ آهن. ڪلائوڊ ۾ محفوظ ڪرڻ لاءِ بٽڻ دٻايو.`
                    : `Showing ${MFS98_BACKUP_MEMBERS.length} built-in backup records. Tap to upload them to your cloud database.`)}
              </div>
              <button
                type="button"
                disabled={uploadingBuiltIn}
                onClick={handleUploadBuiltInBackup}
                className="min-h-[38px] rounded-xl bg-[#064E3B] px-4 text-xs font-bold text-white disabled:opacity-60"
              >
                {uploadingBuiltIn
                  ? settings.language === 'ur' ? 'اپ لوڈ ہو رہا ہے...' : settings.language === 'sd' ? 'اپ لوڊ ٿي رهيو آهي...' : 'Uploading...'
                  : settings.language === 'ur' ? `${MFS98_BACKUP_MEMBERS.length} اراکین کلاؤڈ پر اپ لوڈ کریں` : settings.language === 'sd' ? `${MFS98_BACKUP_MEMBERS.length} ميمبر ڪلائوڊ تي اپ لوڊ ڪريو` : `Upload ${MFS98_BACKUP_MEMBERS.length} Records to Cloud`}
              </button>
            </div>
          )}

          {loadingData && members.length === 0 ? (
            <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-10 text-center text-sm text-[var(--mfs-text-muted)]">
              Syncing your family directory...
            </div>
          ) : (
            <>
              {route === 'home' && (
                <HomeDashboard
                  strings={strings}
                  language={settings.language}
                  userName={profile?.displayName || user?.displayName || 'Family Member'}
                  isOnline={isOnline}
                  isDark={theme.isDark}
                  onToggleTheme={toggleLightDark}
                  members={displayMembers}
                  ageLimit={settings.redLineAgeLimit}
                  motionEnabled={settings.card3dMotion}
                  onOpenCategory={openCategory}
                  onSelectMember={(m) => { setSelectedMember(m); setRoute('member_detail'); }}
                  onAddNew={() => {
                    if (!user) { setOfflineMode(false); return; }
                    setEditingMember(null);
                    setRoute('add');
                  }}
                />
              )}

              {route === 'members' && (
                <MembersDirectory
                  strings={strings}
                  language={settings.language}
                  members={displayMembers}
                  filter={filter}
                  onChangeFilter={setFilter}
                  ageLimit={settings.redLineAgeLimit}
                  privacyHideDetails={settings.privacyHideDetails}
                  onSelectMember={(m) => { setSelectedMember(m); setRoute('member_detail'); }}
                  onAddNew={() => {
                    if (!user) { setOfflineMode(false); return; }
                    setEditingMember(null);
                    setRoute('add');
                  }}
                />
              )}

              {route === 'member_detail' && selectedMember && (
                <MemberDetailView
                  strings={strings}
                  language={settings.language}
                  member={selectedMember}
                  privacyHideDetails={settings.privacyHideDetails}
                  readOnly={isReadOnlyDirectory}
                  onBack={() => setRoute('members')}
                  onOpenAdminPanel={openAdmin}
                />
              )}

              {route === 'add' && user && (
                <MemberFormView
                  strings={strings}
                  initial={editingMember}
                  allMembers={displayMembers}
                  autoSingleOver18={settings.autoSingleOver18}
                  onCancel={() => {
                    const returnToAdmin = editingFromAdmin;
                    setEditingFromAdmin(false);
                    setEditingMember(null);
                    setRoute(returnToAdmin ? 'admin_panel' : editingMember ? 'member_detail' : 'home');
                  }}
                  onSave={handleSaveMember}
                />
              )}

              {route === 'records' && (
                <FamilyCardsView
                  strings={strings}
                  members={displayMembers}
                  settings={settings}
                  onOpenCategory={openCategory}
                />
              )}

              {route === 'tools' && (
                <ToolsHubView
                  strings={strings}
                  language={settings.language}
                  uid={user?.uid || 'local_backup'}
                  members={displayMembers}
                  readOnly={!user}
                  onSelectMember={(m) => { setSelectedMember(m); setRoute('member_detail'); }}
                  onOpenBranchFilter={(branch) => {
                    setFilter((f) => ({ ...f, category: 'all', branch }));
                    setRoute('members');
                  }}
                />
              )}

              {route === 'chat' && (
                user ? (
                  <FamilyChatView
                    strings={strings}
                    uid={user.uid}
                    senderName={profile?.displayName || user.displayName || 'Family Member'}
                  />
                ) : (
                  <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-8 text-center text-sm text-[var(--mfs-text-muted)]">
                    {settings.language === 'ur' ? 'فیملی چیٹ کے لیے سائن ان کریں۔' : settings.language === 'sd' ? 'خانداني چيٽ لاءِ سائن ان ڪريو.' : 'Sign in with Google to use Family Chat.'}
                  </div>
                )
              )}

              {route === 'profile' && (
                user ? (
                  <ProfileView
                    strings={strings}
                    uid={user.uid}
                    profile={profile}
                    memberCount={displayMembers.length}
                    onUpdated={(patch) => setProfile((p) => (p ? { ...p, ...patch } : p))}
                  />
                ) : (
                  <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-8 text-center text-sm text-[var(--mfs-text-muted)]">
                    {settings.language === 'ur' ? 'پروفائل دیکھنے کے لیے سائن ان کریں۔' : settings.language === 'sd' ? 'پروفائيل ڏسڻ لاءِ سائن ان ڪريو.' : 'Sign in with Google to view your profile.'}
                  </div>
                )
              )}

              {route === 'ai_studio' && <AiStudioView strings={strings} />}

              {route === 'settings' && (
                <SettingsView
                  strings={strings}
                  settings={settings}
                  members={displayMembers}
                  lastBackupAt={profile?.lastBackupAt}
                  builtInCount={MFS98_BACKUP_MEMBERS.length}
                  onUploadBuiltInBackup={user ? handleUploadBuiltInBackup : undefined}
                  onChangeSettings={updateSettings}
                  onManualBackup={async () => {
                    if (!user) throw new Error('Sign in with Google to run cloud backup.');
                    const ts = new Date().toISOString();
                    await updateUserProfile(user.uid, { lastBackupAt: ts, memberCount: displayMembers.length });
                    setProfile((p) => (p ? { ...p, lastBackupAt: ts, memberCount: displayMembers.length } : p));
                  }}
                  onImportMembers={async (list) => {
                    if (!user) throw new Error('Sign in with Google to import records to cloud.');
                    await batchImportMembers(user.uid, list);
                    await refreshMembers();
                    await logAuditAction(user.uid, 'IMPORT', 'Members', `Imported ${list.length} records via JSON backup`);
                  }}
                  onOpenAdminPanel={openAdmin}
                />
              )}

              {route === 'admin_panel' && (
                <AdminPanelView
                  strings={strings}
                  language={settings.language}
                  uid={user?.uid || null}
                  members={displayMembers}
                  canModifyMembers={Boolean(user && !isReadOnlyDirectory)}
                  settings={settings}
                  onChangeSettings={updateSettings}
                  onEditMember={(m) => {
                    setEditingMember(m);
                    setEditingFromAdmin(true);
                    setRoute('add');
                  }}
                  onDeleteMember={handleDeleteMember}
                  onUpdateMemberPhoto={handleUpdatePhoto}
                  onRequestGoogleSignIn={handleSignIn}
                  onLock={() => {
                    setCeoUnlocked(false);
                    setRoute(isAdminBuild ? 'admin_panel' : 'settings');
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Bottom Navigation Bar — Fixed LTR Order in ALL Languages */}
      <nav
        dir="ltr"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 rounded-t-[28px] border-t border-[var(--mfs-border)] bg-[var(--mfs-surface)]/95 backdrop-blur-md px-2 py-2 shadow-2xl"
      >
        <div className="grid grid-cols-5 items-center gap-1">
          {navItems.map((item) => {
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={item.testId}
                onClick={() => handleNavClick(item.id)}
                className="flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl transition-all mfs-press"
              >
                {item.isAdd ? (
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl text-[#064E3B] shadow-md"
                    style={{ background: 'linear-gradient(135deg, #F0D98A, #D9B44A)' }}
                  >
                    <item.icon className="h-5 w-5" />
                  </div>
                ) : (
                  <>
                    <div
                      className={`flex h-8 w-12 items-center justify-center rounded-xl transition-colors ${
                        active ? 'bg-[var(--mfs-primary)] text-white' : 'text-[var(--mfs-text-muted)]'
                      }`}
                    >
                      <item.icon className="h-5 w-5" />
                    </div>
                    <span className={`text-[10px] font-bold truncate max-w-[66px] ${active ? 'text-[var(--mfs-primary)]' : 'text-[var(--mfs-text-muted)]'}`}>
                      {item.label}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Navigation Drawer */}
      {drawerOpen && (
        <div className="no-print fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/45 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-[var(--mfs-surface)] shadow-2xl">
            <div className="p-6 text-white mfs-geometric-pattern" style={{ background: 'linear-gradient(135deg, var(--mfs-header-start), var(--mfs-header-end))' }}>
              <div className="flex items-start justify-between gap-2">
                <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-[#F0D98A] bg-white/15 flex items-center justify-center text-xl font-extrabold">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || 'User'} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                  ) : (
                    (user?.displayName || 'M').slice(0, 1).toUpperCase()
                  )}
                </div>
                <button type="button" onClick={() => setDrawerOpen(false)} className="h-9 w-9 rounded-xl bg-white/10 flex items-center justify-center"><X className="h-5 w-5" /></button>
              </div>
              <div className="mt-3 text-lg font-extrabold truncate">{profile?.displayName || user?.displayName || 'MFS91 Directory'}</div>
              <div className="text-xs text-[#F0D98A] truncate">{user?.email || (settings.language === 'ur' ? 'آف لائن موڈ' : settings.language === 'sd' ? 'آف لائن موڊ' : 'Offline Mode')}</div>
            </div>
            <div className="h-1 w-full bg-[#D9B44A]" />

            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              {[
                { label: strings.drawerTools, icon: Wrench, action: () => setRoute('tools') },
                { label: strings.drawerChat, icon: MessageSquare, action: () => setRoute('chat') },
                { label: strings.drawerProfile, icon: UserIcon, action: () => setRoute('profile') },
                { label: strings.drawerAiStudio, icon: Sparkles, action: () => setRoute('ai_studio') },
                { label: strings.drawerAdmin, icon: Crown, action: openAdmin },
              ].map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => { link.action(); setDrawerOpen(false); }}
                  className="min-h-[48px] w-full rounded-2xl px-4 text-start text-sm font-bold text-[var(--mfs-text)] hover:bg-[var(--mfs-surface-muted)] flex items-center gap-3"
                >
                  <link.icon className="h-5 w-5 text-[var(--mfs-primary)]" />
                  <span>{link.label}</span>
                </button>
              ))}
              <div className="pt-2">
                <PWAInstallButton strings={strings} variant="drawer" />
              </div>
            </div>

            <div className="border-t border-[var(--mfs-border)] p-3">
              <button
                type="button"
                onClick={async () => {
                  setDrawerOpen(false);
                  if (user) {
                    await signOutUser();
                  } else {
                    setOfflineMode(false);
                  }
                }}
                className="min-h-[48px] w-full rounded-2xl px-4 text-start text-sm font-bold text-[#DC4C4C] hover:bg-red-50 flex items-center gap-3"
              >
                <LogOut className="h-5 w-5" />
                <span>{user ? strings.signOut : (settings.language === 'ur' ? 'سائن ان اسکرین' : settings.language === 'sd' ? 'سائن ان اسڪرين' : 'Back to Sign In')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator strings={strings} />
    </div>
  );
}
