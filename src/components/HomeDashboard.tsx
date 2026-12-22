import { useEffect, useMemo, useState } from 'react';
import {
  Users,
  HeartPulse,
  UserCheck,
  UserRound,
  Heart,
  Sparkles,
  AlertTriangle,
  CalendarOff,
  ChevronDown,
  ChevronUp,
  Cake,
  Clock,
  Sun,
  Moon,
  Plus,
} from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import type { FamilyMember, LanguageCode } from '../types/mfs';
import { computeFamilyStats, getUpcomingBirthdays } from '../lib/familyStats';
import { translateMemberText } from '../lib/memberI18n';
import { MfsSoftIconBadge, MfsStatNumber } from './MfsPrimitives';

function getHijriDateString(date: Date): string {
  try {
    return new Intl.DateTimeFormat('en-TN-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}

export function HomeDashboard({
  strings,
  language,
  userName,
  isOnline,
  isDark,
  onToggleTheme,
  members,
  ageLimit,
  motionEnabled,
  onOpenCategory,
  onSelectMember,
  onAddNew,
}: {
  strings: MfsStrings;
  language: LanguageCode;
  userName: string;
  isOnline: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
  members: FamilyMember[];
  ageLimit: number;
  motionEnabled: boolean;
  onOpenCategory: (category: string) => void;
  onSelectMember: (member: FamilyMember) => void;
  onAddNew: () => void;
}) {
  const [ageExpanded, setAgeExpanded] = useState(true);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const stats = useMemo(() => computeFamilyStats(members, ageLimit), [members, ageLimit]);
  const birthdays = useMemo(() => getUpcomingBirthdays(members, 60), [members]);
  const hijri = useMemo(() => getHijriDateString(now), [now.toDateString()]);
  const gregorian = now.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeStr = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const statCards = [
    { key: 'male', label: strings.male, value: stats.male, icon: UserCheck, badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300', border: 'border-[var(--mfs-border)]' },
    { key: 'female', label: strings.female, value: stats.female, icon: UserRound, badge: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300', border: 'border-[var(--mfs-border)]' },
    { key: 'married', label: strings.married, value: stats.married, icon: Heart, badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300', border: 'border-[#D9B44A]/35' },
    { key: 'single', label: strings.single, value: stats.single, icon: Users, badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200', border: 'border-[var(--mfs-border)]' },
    { key: 'red_line', label: strings.redLine, value: stats.redLine, icon: AlertTriangle, badge: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300', border: 'border-[#DC4C4C]/40' },
    { key: 'no_date', label: strings.noDate, value: stats.noDate, icon: CalendarOff, badge: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-950/60 dark:text-yellow-300', border: 'border-[#EAB308]/45' },
  ];

  return (
    <div className="space-y-5 pb-8">
      {/* 1. TOP Live Clock & Dual Calendar Banner */}
      <div
        className={`relative overflow-hidden rounded-3xl px-5 py-4 sm:px-7 sm:py-5 text-white shadow-md mfs-geometric-pattern ${
          motionEnabled ? 'mfs-card-appear' : ''
        }`}
        style={{
          background: 'linear-gradient(135deg, var(--mfs-header-start), var(--mfs-header-end))',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/85">
              <Clock className="h-3.5 w-3.5 text-[#A3BBE8]" />
              {strings.liveClock}
            </span>
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums leading-none pt-0.5">
              {timeStr}
            </div>
          </div>

          <div className="sm:text-end border-t border-white/15 pt-2.5 sm:border-t-0 sm:pt-0 space-y-0.5">
            <p className="text-sm sm:text-base font-bold text-white leading-snug">{gregorian}</p>
            {hijri && (
              <p className="text-xs sm:text-sm font-semibold text-[#F0D98A]">{hijri} AH</p>
            )}
          </div>
        </div>
      </div>

      {/* 2. Compact Welcome & Action Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-0.5">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--mfs-text-muted)]">
            {strings.welcome} · {isOnline ? strings.online : strings.offline}
          </p>
          <h2 className="truncate text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--mfs-text)]">
            {userName}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle Light/Dark theme"
            className="min-h-[42px] min-w-[42px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] text-[var(--mfs-text)] flex items-center justify-center hover:border-[var(--mfs-primary)] transition-colors md:hidden"
          >
            {isDark ? <Sun className="h-5 w-5 text-[#F0D98A]" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onAddNew}
            className="min-h-[42px] rounded-xl px-4 text-sm font-bold text-[#131D64] shadow-sm flex items-center gap-2 mfs-press"
            style={{ background: 'linear-gradient(135deg, #F0D98A, #D9B44A)' }}
          >
            <Plus className="h-4 w-4" />
            <span>{strings.navAdd}</span>
          </button>
        </div>
      </div>

      {/* 3. Redesigned 3 Primary Cards: Total Members, Live, Death */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Total Members Card — Clean, No Small Location Subtext */}
        <button
          type="button"
          data-testid="hero_total_btn"
          onClick={() => onOpenCategory('all')}
          className={`col-span-2 sm:col-span-1 relative overflow-hidden rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 sm:p-6 text-start shadow-sm hover:shadow-md transition-all mfs-press flex items-center justify-between gap-4 ${
            motionEnabled ? 'mfs-card-appear' : ''
          }`}
        >
          <div
            className="absolute inset-x-0 top-0 h-1.5"
            style={{ background: 'linear-gradient(90deg, var(--mfs-secondary), var(--mfs-primary), var(--mfs-accent))' }}
          />
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--mfs-text-muted)]">
              {strings.totalMembers}
            </p>
            <div className="mt-1.5 text-4xl sm:text-5xl font-extrabold tracking-tight text-[var(--mfs-text)] leading-none">
              <MfsStatNumber value={stats.total} />
            </div>
          </div>
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
            style={{ background: 'linear-gradient(135deg, var(--mfs-primary), var(--mfs-secondary))' }}
          >
            <Users className="h-7 w-7" />
          </div>
        </button>

        {/* Live Members Card */}
        <button
          type="button"
          data-testid="hero_live_btn"
          onClick={() => onOpenCategory('live')}
          className={`relative overflow-hidden rounded-3xl border border-[#16A34A]/30 bg-[var(--mfs-surface)] p-5 sm:p-6 text-start shadow-sm hover:shadow-md hover:border-[#16A34A]/60 transition-all mfs-press flex items-center justify-between gap-3 ${
            motionEnabled ? 'mfs-card-appear' : ''
          }`}
          style={{ animationDelay: '50ms' }}
        >
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-600 to-green-400" />
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-[#0F7A3E] dark:text-emerald-300 truncate">
              {strings.live}
            </p>
            <div className="mt-1.5 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F7A3E] dark:text-emerald-300 leading-none">
              <MfsStatNumber value={stats.live} />
            </div>
          </div>
          <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-[#16A34A]/12 text-[#0F7A3E] dark:text-emerald-300">
            <HeartPulse className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
        </button>

        {/* Death Members Card */}
        <button
          type="button"
          data-testid="hero_death_btn"
          onClick={() => onOpenCategory('death')}
          className={`relative overflow-hidden rounded-3xl border border-[#DC4C4C]/30 bg-[var(--mfs-surface)] p-5 sm:p-6 text-start shadow-sm hover:shadow-md hover:border-[#DC4C4C]/60 transition-all mfs-press flex items-center justify-between gap-3 ${
            motionEnabled ? 'mfs-card-appear' : ''
          }`}
          style={{ animationDelay: '100ms' }}
        >
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-red-600 to-rose-400" />
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wide text-[#B91C1C] dark:text-red-300 truncate">
              {strings.death}
            </p>
            <div className="mt-1.5 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#B91C1C] dark:text-red-300 leading-none">
              <MfsStatNumber value={stats.death} />
            </div>
          </div>
          <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-[#DC4C4C]/12 text-[#B91C1C] dark:text-red-300">
            <Sparkles className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
        </button>
      </div>

      {/* 4. Secondary Stat Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
        {statCards.map((card, idx) => (
          <button
            key={card.key}
            type="button"
            onClick={() => onOpenCategory(card.key)}
            style={{ animationDelay: `${idx * 40}ms` }}
            className={`group rounded-2xl border ${card.border} bg-[var(--mfs-surface)] p-4 text-start shadow-xs hover:shadow-md transition-all mfs-press flex flex-col justify-between gap-3 min-h-[108px] ${
              motionEnabled ? 'mfs-card-appear' : ''
            }`}
          >
            <MfsSoftIconBadge icon={card.icon} bgClass={card.badge} size="sm" />
            <div>
              <div className="text-2xl font-extrabold text-[var(--mfs-text)]">
                <MfsStatNumber value={card.value} />
              </div>
              <div className="text-xs font-semibold text-[var(--mfs-text-muted)] truncate">{card.label}</div>
            </div>
          </button>
        ))}
      </div>

      {/* 5. Expandable Age-Related Statistics */}
      <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 sm:p-6 shadow-xs">
        <button
          type="button"
          onClick={() => setAgeExpanded((v) => !v)}
          className="w-full flex items-center justify-between gap-4 text-start min-h-[44px]"
        >
          <div>
            <h3 className="text-base font-bold text-[var(--mfs-text)]">{strings.ageStatsTitle}</h3>
            <p className="text-xs text-[var(--mfs-text-muted)]">7 age buckets across recorded family dates of birth</p>
          </div>
          {ageExpanded ? (
            <ChevronUp className="h-5 w-5 text-[var(--mfs-text-muted)]" />
          ) : (
            <ChevronDown className="h-5 w-5 text-[var(--mfs-text-muted)]" />
          )}
        </button>

        {ageExpanded && (
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {stats.ageBuckets.map((b) => (
              <button
                key={b.key}
                type="button"
                onClick={() => onOpenCategory(`age:${b.key}`)}
                className="group text-start space-y-1.5 rounded-xl p-1.5 hover:bg-[var(--mfs-surface-muted)] transition-colors"
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[var(--mfs-text)]">{b.label} yrs</span>
                  <span className="tabular-nums text-[var(--mfs-text-muted)]">
                    {b.count} · {b.percent}%
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--mfs-surface-muted)]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(b.count > 0 ? 4 : 0, b.percent)}%`,
                      background: 'linear-gradient(90deg, var(--mfs-primary), var(--mfs-accent))',
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 6. Upcoming Birthdays */}
      <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 sm:p-6 shadow-xs">
        <div className="flex items-center gap-2.5">
          <MfsSoftIconBadge icon={Cake} bgClass="bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300" size="sm" />
          <h3 className="text-base font-bold text-[var(--mfs-text)]">{strings.upcomingBirthdays}</h3>
        </div>
        {birthdays.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--mfs-text-muted)]">{strings.noBirthdays}</p>
        ) : (
          <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
            {birthdays.slice(0, 12).map((b) => (
              <button
                key={b.member.id}
                type="button"
                onClick={() => onSelectMember(b.member)}
                className="min-w-[190px] shrink-0 rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] p-3.5 text-start hover:border-[var(--mfs-primary)] transition-colors mfs-press"
              >
                <div className="text-sm font-bold text-[var(--mfs-text)] truncate">
                  {translateMemberText(b.member.name, language)}
                </div>
                <div className="mt-1 text-xs text-[var(--mfs-text-muted)] tabular-nums">
                  {b.daysUntil === 0
                    ? language === 'ur'
                      ? 'آج!'
                      : language === 'sd'
                      ? 'اڄ!'
                      : 'Today'
                    : language === 'ur'
                    ? `${b.daysUntil} دن بعد`
                    : language === 'sd'
                    ? `${b.daysUntil} ڏينهن پوءِ`
                    : `In ${b.daysUntil} day${b.daysUntil === 1 ? '' : 's'}`}{' '}
                  · {b.member.dob}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
