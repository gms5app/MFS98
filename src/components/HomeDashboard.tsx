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
import { translateCategoryLabel, translateMemberText } from '../lib/memberI18n';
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
    { key: 'male', label: strings.male, value: stats.male, icon: UserCheck, badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300', border: 'border-[var(--mfs-border)]' },
    { key: 'female', label: strings.female, value: stats.female, icon: UserRound, badge: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300', border: 'border-[var(--mfs-border)]' },
    { key: 'married', label: strings.married, value: stats.married, icon: Heart, badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300', border: 'border-[#D9B44A]/35' },
    { key: 'single', label: strings.single, value: stats.single, icon: Users, badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200', border: 'border-[var(--mfs-border)]' },
    { key: 'red_line', label: strings.redLine, value: stats.redLine, icon: AlertTriangle, badge: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300', border: 'border-[#DC4C4C]/40' },
    { key: 'no_date', label: strings.noDate, value: stats.noDate, icon: CalendarOff, badge: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-950/60 dark:text-yellow-300', border: 'border-[#EAB308]/45' },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Welcome Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[var(--mfs-text-muted)]">
            {strings.welcome} · {isOnline ? strings.online : strings.offline}
          </p>
          <h2 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--mfs-text)]">
            {userName}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle Light/Dark theme"
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] text-[var(--mfs-text)] flex items-center justify-center hover:border-[#D9B44A] transition-colors md:hidden"
          >
            {isDark ? <Sun className="h-5 w-5 text-[#F0D98A]" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onAddNew}
            className="min-h-[44px] rounded-xl px-4 text-sm font-bold text-[#131D64] shadow-sm flex items-center gap-2 mfs-press"
            style={{ background: 'linear-gradient(135deg, #F0D98A, #D9B44A)' }}
          >
            <Plus className="h-4 w-4" />
            <span>{strings.navAdd}</span>
          </button>
        </div>
      </div>

      {/* Hero Total Members Card + Live Clock Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div
          className={`lg:col-span-7 relative overflow-hidden rounded-3xl border border-[#D9B44A]/45 bg-[var(--mfs-surface)] p-6 sm:p-7 shadow-sm ${
            motionEnabled ? 'mfs-card-appear' : ''
          }`}
        >
          <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: 'linear-gradient(90deg, var(--mfs-secondary), var(--mfs-primary), var(--mfs-accent))' }} />
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[var(--mfs-text-muted)]">{strings.totalMembers}</p>
              <div className="mt-2 text-5xl sm:text-6xl font-extrabold tracking-tight text-[var(--mfs-text)]">
                <MfsStatNumber value={stats.total} />
              </div>
              <p className="mt-2 text-xs text-[var(--mfs-text-muted)]">
                {stats.aliNawaz} {translateCategoryLabel('ali_nawaz', language)} · {stats.bachalShah}{' '}
                {translateCategoryLabel('bachal_shah', language)} · {stats.busStand}{' '}
                {translateCategoryLabel('bus_stand', language)}
              </p>
            </div>
            <div className="flex flex-col gap-2.5 min-w-[140px]">
              <button
                type="button"
                data-testid="hero_live_btn"
                onClick={() => onOpenCategory('live')}
                className="min-h-[48px] rounded-2xl border border-[#16A34A]/30 bg-[#16A34A]/10 px-4 py-2 text-left flex items-center justify-between gap-3 hover:bg-[#16A34A]/15 transition-colors mfs-press"
              >
                <span className="flex items-center gap-2 text-xs font-bold text-[#0F7A3E] dark:text-emerald-300">
                  <HeartPulse className="h-4 w-4" />
                  {strings.live}
                </span>
                <MfsStatNumber value={stats.live} className="text-lg font-extrabold text-[#0F7A3E] dark:text-emerald-300" />
              </button>

              <button
                type="button"
                data-testid="hero_death_btn"
                onClick={() => onOpenCategory('death')}
                className="min-h-[48px] rounded-2xl border border-[#DC4C4C]/30 bg-[#DC4C4C]/10 px-4 py-2 text-left flex items-center justify-between gap-3 hover:bg-[#DC4C4C]/15 transition-colors mfs-press"
              >
                <span className="flex items-center gap-2 text-xs font-bold text-[#B91C1C] dark:text-red-300">
                  <Sparkles className="h-4 w-4" />
                  {strings.death}
                </span>
                <MfsStatNumber value={stats.death} className="text-lg font-extrabold text-[#B91C1C] dark:text-red-300" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Clock & Dual Calendar */}
        <div
          className={`lg:col-span-5 relative overflow-hidden rounded-3xl p-6 text-white shadow-sm mfs-geometric-pattern flex flex-col justify-between ${
            motionEnabled ? 'mfs-card-appear' : ''
          }`}
          style={{
            background: `linear-gradient(135deg, var(--mfs-header-start), var(--mfs-header-end))`,
            animationDelay: '60ms',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#F0D98A] flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {strings.liveClock}
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums">{timeStr}</div>
            <p className="mt-2 text-sm font-medium text-white/95">{gregorian}</p>
            {hijri && <p className="mt-1 text-xs font-semibold text-[#F0D98A]">{hijri} AH</p>}
          </div>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card, idx) => (
          <button
            key={card.key}
            type="button"
            onClick={() => onOpenCategory(card.key)}
            style={{ animationDelay: `${idx * 45}ms` }}
            className={`group rounded-2xl border ${card.border} bg-[var(--mfs-surface)] p-4 text-start shadow-xs hover:shadow-md transition-all mfs-press flex flex-col justify-between gap-3 min-h-[112px] ${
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

      {/* Expandable Age-Related Statistics */}
      <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 shadow-xs">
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

      {/* Upcoming Birthdays */}
      <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 shadow-xs">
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
                className="min-w-[190px] shrink-0 rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] p-3.5 text-start hover:border-[#D9B44A] transition-colors mfs-press"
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
