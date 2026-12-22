import { useMemo, useState } from 'react';
import {
  HeartPulse,
  Sparkles,
  UserCheck,
  UserRound,
  Heart,
  Users,
  GitBranch,
  MapPin,
  BookOpen,
  GraduationCap,
  AlertTriangle,
  CalendarOff,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Crown,
} from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import type { AppSettings, FamilyMember } from '../types/mfs';
import { computeFamilyStats } from '../lib/familyStats';
import { MfsSoftIconBadge, MfsStatNumber } from './MfsPrimitives';

export function FamilyCardsView({
  strings,
  members,
  settings,
  onOpenCategory,
}: {
  strings: MfsStrings;
  members: FamilyMember[];
  settings: AppSettings;
  onOpenCategory: (category: string) => void;
}) {
  const [ageExpanded, setAgeExpanded] = useState(true);
  const stats = useMemo(
    () => computeFamilyStats(members, settings.redLineAgeLimit),
    [members, settings.redLineAgeLimit]
  );

  const cards = [
    { id: 'live', label: strings.live, value: stats.live, icon: HeartPulse, accent: '#16A34A', badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
    { id: 'death', label: strings.death, value: stats.death, icon: Sparkles, accent: '#DC4C4C', badge: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300' },
    { id: 'male', label: strings.male, value: stats.male, icon: UserCheck, accent: 'var(--mfs-primary)', badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
    { id: 'female', label: strings.female, value: stats.female, icon: UserRound, accent: '#0F766E', badge: 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300' },
    { id: 'married', label: strings.married, value: stats.married, icon: Heart, accent: '#D9B44A', badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
    { id: 'single', label: strings.single, value: stats.single, icon: Users, accent: 'var(--mfs-primary)', badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200' },
    { id: 'ali_nawaz', label: strings.aliNawaz, value: stats.aliNawaz, icon: GitBranch, accent: 'var(--mfs-primary)', badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
    { id: 'bachal_shah', label: strings.bachalShah, value: stats.bachalShah, icon: Crown, accent: 'var(--mfs-primary)', badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
    { id: 'bus_stand', label: strings.busStand, value: stats.busStand, icon: MapPin, accent: 'var(--mfs-primary)', badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
    { id: 'hafiz', label: strings.hafiz, value: stats.hafiz, icon: BookOpen, accent: '#D9B44A', badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
    { id: 'alim', label: strings.alim, value: stats.alim, icon: GraduationCap, accent: '#D9B44A', badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
    { id: 'red_line', label: strings.redLine, value: stats.redLine, icon: AlertTriangle, accent: '#DC4C4C', badge: 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300' },
    { id: 'widow', label: strings.widow, value: stats.widow, icon: Users, accent: '#64748B', badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200' },
    { id: 'no_date', label: strings.noDate, value: stats.noDate, icon: CalendarOff, accent: '#EAB308', badge: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-950/60 dark:text-yellow-300' },
    { id: 'second_marriage', label: strings.secondMarriage, value: stats.secondMarriage, icon: Heart, accent: '#D9B44A', badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
  ].filter((c) => !settings.cardConfig.hidden.includes(c.id));

  const gridColsClass =
    settings.gridColumns === 1
      ? 'grid-cols-1'
      : settings.gridColumns === 3
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-2';

  const padClass =
    settings.cardSize === 'small' ? 'p-3.5' : settings.cardSize === 'large' ? 'p-6' : 'p-5';

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--mfs-text)]">{strings.navRecords}</h2>
        <p className="text-sm text-[var(--mfs-text-muted)]">Tap any family category card to inspect its members.</p>
      </div>

      <div className={`grid ${gridColsClass} gap-4`}>
        {cards.map((card, i) => {
          const customLabel = settings.cardConfig.customLabels[card.id] || card.label;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onOpenCategory(card.id)}
              style={{ animationDelay: `${i * 30}ms` }}
              className={`relative overflow-hidden rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] ${padClass} text-start shadow-xs hover:shadow-md transition-all mfs-press ${
                settings.card3dMotion ? 'mfs-card-appear' : ''
              }`}
            >
              <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: card.accent }} />
              <div className="flex items-start justify-between gap-3">
                <MfsSoftIconBadge
                  icon={card.icon}
                  bgClass={card.badge}
                  size={settings.cardSize === 'small' ? 'sm' : 'md'}
                />
                <div className={`${settings.cardSize === 'large' ? 'text-4xl' : 'text-3xl'} font-extrabold text-[var(--mfs-text)]`}>
                  <MfsStatNumber value={card.value} />
                </div>
              </div>
              <div className="mt-4 text-sm font-bold text-[var(--mfs-text)] truncate">{customLabel}</div>
            </button>
          );
        })}

        {/* 16th Card: Expandable Age Groups */}
        {!settings.cardConfig.hidden.includes('age_groups') && (
          <div className="col-span-full rounded-3xl border border-[#D9B44A]/40 bg-[var(--mfs-surface)] p-6 shadow-xs">
            <button
              type="button"
              onClick={() => setAgeExpanded((v) => !v)}
              className="w-full flex items-center justify-between gap-3 min-h-[44px]"
            >
              <div className="flex items-center gap-3">
                <MfsSoftIconBadge icon={BarChart3} bgClass="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300" />
                <div className="text-start">
                  <div className="text-base font-bold text-[var(--mfs-text)]">
                    {settings.cardConfig.customLabels.age_groups || strings.ageGroups}
                  </div>
                  <div className="text-xs text-[var(--mfs-text-muted)]">7 interactive age distribution buckets</div>
                </div>
              </div>
              {ageExpanded ? <ChevronUp className="h-5 w-5 text-[var(--mfs-text-muted)]" /> : <ChevronDown className="h-5 w-5 text-[var(--mfs-text-muted)]" />}
            </button>
            {ageExpanded && (
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                {stats.ageBuckets.map((b) => (
                  <button
                    key={b.key}
                    type="button"
                    onClick={() => onOpenCategory(`age:${b.key}`)}
                    className="space-y-1.5 rounded-xl p-2 text-start hover:bg-[var(--mfs-surface-muted)]"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{b.label} yrs</span>
                      <span className="tabular-nums text-[var(--mfs-text-muted)]">{b.count} · {b.percent}%</span>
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
        )}
      </div>
    </div>
  );
}
