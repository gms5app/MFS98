import type React from 'react';
import type { User } from 'firebase/auth';
import {
  Bell,
  Crown,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  User as UserIcon,
  Users,
  Wrench,
} from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import type { LanguageCode, RouteId, UserProfile } from '../types/mfs';
import { MfsLogo } from './MfsPrimitives';
import { PWAInstallButton } from './PWAInstallButton';

export interface ShellNavItem {
  id: RouteId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  testId: string;
  isAdd?: boolean;
}

function getSectionLabels(language: LanguageCode) {
  if (language === 'ur') {
    return {
      directory: 'ڈائریکٹری',
      workspace: 'ٹولز اور ورک اسپیس',
      system: 'سسٹم',
      search: 'نام، والد، فون، شناختی کارڈ یا لوکیشن تلاش کریں...',
      adminEdition: 'ایڈمن ڈیسک ٹاپ',
      desktopEdition: 'ویب ڈیسک ٹاپ ایڈیشن',
      membersCount: 'اراکین',
      signIn: 'سائن ان',
    };
  }
  if (language === 'sd') {
    return {
      directory: 'ڊائريڪٽري',
      workspace: 'ٽولز ۽ ورڪ اسپيس',
      system: 'سسٽم',
      search: 'نالو، والد، فون، شناختي ڪارڊ يا جڳهه ڳوليو...',
      adminEdition: 'ايڊمن ڊيسڪ ٽاپ',
      desktopEdition: 'ويب ڊيسڪ ٽاپ ايڊيشن',
      membersCount: 'ميمبر',
      signIn: 'سائن ان',
    };
  }
  return {
    directory: 'Directory',
    workspace: 'Workspace',
    system: 'System',
    search: 'Search name, father, phone, NIC, or location...',
    adminEdition: 'Admin Desktop',
    desktopEdition: 'Desktop Web App',
    membersCount: 'members',
    signIn: 'Sign In',
  };
}

function getRouteTitle(route: RouteId, strings: MfsStrings): string {
  switch (route) {
    case 'home': return strings.navHome;
    case 'members': return strings.navMembers;
    case 'add': return strings.navAdd;
    case 'records': return strings.navRecords;
    case 'settings': return strings.navSettings;
    case 'tools': return strings.drawerTools;
    case 'chat': return strings.drawerChat;
    case 'profile': return strings.drawerProfile;
    case 'ai_studio': return strings.drawerAiStudio;
    case 'admin_panel': return strings.drawerAdmin;
    case 'member_detail': return strings.navMembers;
    case 'ceo_login': return strings.drawerAdmin;
    default: return strings.appName;
  }
}

export function DesktopSidebar({
  strings,
  language,
  route,
  memberCount,
  isAdminBuild,
  user,
  profile,
  onNavigate,
  onOpenAdmin,
  onAuthAction,
}: {
  strings: MfsStrings;
  language: LanguageCode;
  route: RouteId;
  memberCount: number;
  isAdminBuild: boolean;
  user: User | null;
  profile: UserProfile | null;
  onNavigate: (id: RouteId) => void;
  onOpenAdmin: () => void;
  onAuthAction: () => void;
}) {
  const labels = getSectionLabels(language);

  const linkClass = (active: boolean) =>
    `group relative flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3.5 text-sm transition-all ${
      active
        ? 'bg-[var(--mfs-primary)]/10 text-[var(--mfs-primary)] font-extrabold border-s-[3px] border-[var(--mfs-primary)]'
        : 'text-[var(--mfs-text-muted)] font-semibold hover:bg-[var(--mfs-surface-muted)] hover:text-[var(--mfs-text)] border-s-[3px] border-transparent'
    }`;

  return (
    <aside className="no-print sticky top-0 h-screen w-[256px] shrink-0 flex flex-col border-e border-[var(--mfs-border)] bg-[var(--mfs-surface)]">
      {/* Brand Lockup */}
      <div className="h-16 px-4 flex items-center gap-3 border-b border-[var(--mfs-border)] shrink-0">
        <MfsLogo size={38} />
        <div className="min-w-0">
          <div className="truncate text-base font-extrabold tracking-tight text-[var(--mfs-text)] leading-tight">
            {strings.appName}
          </div>
          <div className="truncate text-[11px] font-semibold text-[var(--mfs-primary)]">
            {isAdminBuild ? labels.adminEdition : labels.desktopEdition}
          </div>
        </div>
      </div>

      {/* Primary Action */}
      <div className="px-4 pt-4 pb-2">
        <button
          type="button"
          data-testid="nav_add"
          onClick={() => onNavigate('add')}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-white shadow-sm transition-all hover:opacity-95 mfs-press"
          style={{ background: 'linear-gradient(135deg, var(--mfs-primary), var(--mfs-secondary))' }}
        >
          <Plus className="h-4 w-4" />
          <span className="truncate">{strings.navAdd}</span>
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
        <div className="space-y-1">
          <div className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--mfs-text-muted)]">
            {labels.directory}
          </div>
          <button type="button" data-testid="nav_home" onClick={() => onNavigate('home')} className={linkClass(route === 'home')}>
            <Home className="h-4 w-4 shrink-0" />
            <span className="truncate">{strings.navHome}</span>
          </button>
          <button type="button" data-testid="nav_members" onClick={() => onNavigate('members')} className={linkClass(route === 'members' || route === 'member_detail')}>
            <Users className="h-4 w-4 shrink-0" />
            <span className="truncate flex-1 text-start">{strings.navMembers}</span>
            <span className="rounded-md bg-[var(--mfs-surface-muted)] px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-[var(--mfs-text-muted)]">
              {memberCount}
            </span>
          </button>
          <button type="button" data-testid="nav_cards" onClick={() => onNavigate('records')} className={linkClass(route === 'records')}>
            <LayoutGrid className="h-4 w-4 shrink-0" />
            <span className="truncate">{strings.navRecords}</span>
          </button>
        </div>

        <div className="space-y-1">
          <div className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--mfs-text-muted)]">
            {labels.workspace}
          </div>
          <button type="button" onClick={() => onNavigate('tools')} className={linkClass(route === 'tools')}>
            <Wrench className="h-4 w-4 shrink-0" />
            <span className="truncate">{strings.drawerTools}</span>
          </button>
          <button type="button" onClick={() => onNavigate('chat')} className={linkClass(route === 'chat')}>
            <MessageSquare className="h-4 w-4 shrink-0" />
            <span className="truncate">{strings.drawerChat}</span>
          </button>
          <button type="button" onClick={() => onNavigate('ai_studio')} className={linkClass(route === 'ai_studio')}>
            <Sparkles className="h-4 w-4 shrink-0" />
            <span className="truncate">{strings.drawerAiStudio}</span>
          </button>
          <button type="button" onClick={() => onNavigate('profile')} className={linkClass(route === 'profile')}>
            <UserIcon className="h-4 w-4 shrink-0" />
            <span className="truncate">{strings.drawerProfile}</span>
          </button>
        </div>

        <div className="space-y-1">
          <div className="px-3 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--mfs-text-muted)]">
            {labels.system}
          </div>
          <button type="button" data-testid="nav_settings" onClick={() => onNavigate('settings')} className={linkClass(route === 'settings')}>
            <SettingsIcon className="h-4 w-4 shrink-0" />
            <span className="truncate">{strings.navSettings}</span>
          </button>
          <button
            type="button"
            onClick={onOpenAdmin}
            className={linkClass(route === 'admin_panel' || route === 'ceo_login')}
          >
            <Crown className="h-4 w-4 shrink-0 text-[#C9A238]" />
            <span className="truncate">{strings.drawerAdmin}</span>
          </button>
        </div>
      </nav>

      {/* Bottom User Account Bar */}
      <div className="border-t border-[var(--mfs-border)] p-3 shrink-0 bg-[var(--mfs-surface-muted)]/50">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => (user ? onNavigate('profile') : onAuthAction())}
            className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--mfs-primary)] text-xs font-extrabold text-white"
          >
            {user?.photoURL ? (
              <img src={user.photoURL} alt={user.displayName || 'User'} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            ) : (
              (user?.displayName || 'M').slice(0, 1).toUpperCase()
            )}
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-extrabold text-[var(--mfs-text)]">
              {profile?.displayName || user?.displayName || strings.appName}
            </div>
            <div className="truncate text-[10px] text-[var(--mfs-text-muted)]">
              {user?.email || strings.localMode}
            </div>
          </div>
          <button
            type="button"
            onClick={onAuthAction}
            title={user ? strings.signOut : labels.signIn}
            aria-label={user ? strings.signOut : labels.signIn}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--mfs-text-muted)] hover:bg-[var(--mfs-surface)] hover:text-[#DC4C4C] transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

export function DesktopTopBar({
  strings,
  language,
  route,
  isOnline,
  isDark,
  searchValue,
  todaysBirthdayCount,
  onChangeSearch,
  onSubmitSearch,
  onChangeLanguage,
  onToggleNotifications,
  onToggleTheme,
  onOpenSettings,
}: {
  strings: MfsStrings;
  language: LanguageCode;
  route: RouteId;
  isOnline: boolean;
  isDark: boolean;
  searchValue: string;
  todaysBirthdayCount: number;
  onChangeSearch: (value: string) => void;
  onSubmitSearch: () => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onToggleNotifications: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}) {
  const labels = getSectionLabels(language);

  return (
    <header className="no-print sticky top-0 z-30 h-16 shrink-0 border-b border-[var(--mfs-border)] bg-[var(--mfs-surface)]/95 backdrop-blur-md px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Breadcrumb / Page Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="text-xs font-bold text-[var(--mfs-text-muted)] hidden sm:inline">
          {strings.appName}
        </span>
        <span className="text-xs text-[var(--mfs-text-muted)]/60 hidden sm:inline">/</span>
        <h1 className="truncate text-base font-extrabold text-[var(--mfs-text)]">
          {getRouteTitle(route, strings)}
        </h1>
        <span
          className={`hidden xl:inline-flex items-center gap-1.5 ms-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
            isOnline ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          {isOnline ? strings.cloudSynced : strings.localMode}
        </span>
      </div>

      {/* Global Search Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmitSearch();
        }}
        className="flex-1 max-w-md hidden sm:flex items-center gap-2 rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3.5 h-10 focus-within:border-[var(--mfs-primary)] focus-within:ring-2 focus-within:ring-[var(--mfs-primary)]/15 transition-all"
      >
        <Search className="h-4 w-4 text-[var(--mfs-text-muted)] shrink-0" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onChangeSearch(e.target.value)}
          placeholder={labels.search}
          className="w-full bg-transparent text-xs font-medium text-[var(--mfs-text)] placeholder:text-[var(--mfs-text-muted)] outline-none"
        />
      </form>

      {/* Desktop Controls */}
      <div className="flex items-center gap-2 shrink-0">
        <PWAInstallButton strings={strings} variant="header" />

        <div className="flex items-center rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] p-0.5">
          {(['en', 'ur', 'sd'] as LanguageCode[]).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onChangeLanguage(code)}
              className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-bold uppercase transition-colors ${
                language === code
                  ? 'bg-[var(--mfs-primary)] text-white shadow-xs'
                  : 'text-[var(--mfs-text-muted)] hover:text-[var(--mfs-text)]'
              }`}
            >
              {code}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle Light/Dark theme"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] text-[var(--mfs-text-muted)] hover:text-[var(--mfs-primary)] hover:border-[var(--mfs-primary)]/40 transition-colors"
        >
          {isDark ? <Sun className="h-4 w-4 text-[#D9B44A]" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onToggleNotifications}
          aria-label="Today's birthdays notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] text-[var(--mfs-text-muted)] hover:text-[var(--mfs-primary)] hover:border-[var(--mfs-primary)]/40 transition-colors"
        >
          <Bell className="h-4 w-4" />
          {todaysBirthdayCount > 0 && (
            <span className="absolute top-1.5 end-1.5 h-2 w-2 rounded-full bg-[#DC4C4C]" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] text-[var(--mfs-text-muted)] hover:text-[var(--mfs-primary)] hover:border-[var(--mfs-primary)]/40 transition-colors"
        >
          <SettingsIcon className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}

export function AndroidTopAppBar({
  strings,
  language,
  isOnline,
  headerGlow,
  user,
  todaysBirthdayCount,
  onOpenDrawer,
  onChangeLanguage,
  onToggleNotifications,
  onAvatarClick,
}: {
  strings: MfsStrings;
  language: LanguageCode;
  isOnline: boolean;
  headerGlow: boolean;
  user: User | null;
  todaysBirthdayCount: number;
  onOpenDrawer: () => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onToggleNotifications: () => void;
  onAvatarClick: () => void;
}) {
  return (
    <header
      className={`no-print sticky top-0 z-30 relative overflow-hidden rounded-b-[22px] px-3 py-2.5 text-white shadow-md ${
        headerGlow ? 'mfs-header-glow' : ''
      }`}
      style={{
        background: 'linear-gradient(135deg, var(--mfs-header-start), var(--mfs-header-end))',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full active:bg-white/20 hover:bg-white/10 transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>
          <MfsLogo size={36} />
          <div className="min-w-0">
            <div className="truncate text-[15px] font-extrabold tracking-tight leading-tight">
              {strings.appName}
            </div>
            <div className="truncate text-[10px] font-medium text-white/80">
              {isOnline ? strings.cloudSynced : strings.localMode}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <PWAInstallButton strings={strings} variant="header" />

          <select
            aria-label="Language selector"
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
            className="h-9 rounded-full bg-white/15 px-2.5 text-[11px] font-bold uppercase text-white outline-none cursor-pointer"
          >
            <option value="en" className="text-slate-900">EN</option>
            <option value="ur" className="text-slate-900">UR</option>
            <option value="sd" className="text-slate-900">SD</option>
          </select>

          <button
            type="button"
            onClick={onToggleNotifications}
            aria-label="Today's birthdays notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full active:bg-white/20 hover:bg-white/10"
          >
            <Bell className="h-5 w-5" />
            {todaysBirthdayCount > 0 && (
              <span className="absolute top-2 end-2 h-2 w-2 rounded-full bg-[#F0D98A]" />
            )}
          </button>

          <button
            type="button"
            onClick={onAvatarClick}
            aria-label={user ? 'Profile' : 'Sign In'}
            className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/60 bg-white/15 text-xs font-extrabold"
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
  );
}

export function AndroidBottomNav({
  navItems,
  route,
  onSelect,
}: {
  navItems: ShellNavItem[];
  route: RouteId;
  onSelect: (id: RouteId) => void;
}) {
  return (
    <nav
      dir="ltr"
      className="no-print fixed bottom-0 inset-x-0 z-30 border-t border-[var(--mfs-border)] bg-[var(--mfs-surface)] px-1 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(19,29,100,0.08)]"
    >
      <div className="grid grid-cols-5 items-center gap-0.5">
        {navItems.map((item) => {
          const active = route === item.id || (item.id === 'members' && route === 'member_detail');
          return (
            <button
              key={item.id}
              type="button"
              data-testid={item.testId}
              onClick={() => onSelect(item.id)}
              className="flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl active:scale-95 transition-transform"
            >
              {item.isAdd ? (
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md"
                  style={{ background: 'linear-gradient(135deg, var(--mfs-primary), var(--mfs-secondary))' }}
                >
                  <item.icon className="h-6 w-6" />
                </div>
              ) : (
                <>
                  <div
                    className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                      active
                        ? 'bg-[var(--mfs-primary)]/15 text-[var(--mfs-primary)]'
                        : 'text-[var(--mfs-text-muted)]'
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                  </div>
                  <span
                    className={`text-[10px] leading-none truncate max-w-[68px] ${
                      active ? 'font-extrabold text-[var(--mfs-primary)]' : 'font-semibold text-[var(--mfs-text-muted)]'
                    }`}
                  >
                    {item.label}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
