import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X, UserPlus, Phone, MapPin } from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import type { FamilyMember, LanguageCode, MemberFilter } from '../types/mfs';
import { computeMemberAge, filterMembers } from '../lib/familyStats';
import {
  formatMemberAge,
  getMemberInitials,
  getParentPrefix,
  translateCategoryLabel,
  translateMemberGender,
  translateMemberStatus,
  translateMemberText,
} from '../lib/memberI18n';

const CATEGORY_IDS = [
  'all',
  'live',
  'death',
  'male',
  'female',
  'married',
  'single',
  'widow',
  'second_marriage',
  'red_line',
  'no_date',
  'hafiz',
  'alim',
  'ali_nawaz',
  'bachal_shah',
  'bus_stand',
];

export function MembersDirectory({
  strings,
  language,
  members,
  filter,
  onChangeFilter,
  ageLimit,
  privacyHideDetails,
  onSelectMember,
  onAddNew,
}: {
  strings: MfsStrings;
  language: LanguageCode;
  members: FamilyMember[];
  filter: MemberFilter;
  onChangeFilter: (f: MemberFilter) => void;
  ageLimit: number;
  privacyHideDetails: boolean;
  onSelectMember: (m: FamilyMember) => void;
  onAddNew: () => void;
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const branches = useMemo(() => {
    const seen = new Map<string, string>();
    for (const m of members) {
      if (!m.branch) continue;
      const key = translateMemberText(m.branch, 'en').toLowerCase();
      if (!seen.has(key)) seen.set(key, m.branch);
    }
    return Array.from(seen.values()).sort((a, b) =>
      translateMemberText(a, language).localeCompare(translateMemberText(b, language))
    );
  }, [members, language]);

  const cities = useMemo(() => {
    const seen = new Map<string, string>();
    for (const m of members) {
      if (!m.city) continue;
      const key = translateMemberText(m.city, 'en').toLowerCase();
      if (!seen.has(key)) seen.set(key, m.city);
    }
    return Array.from(seen.values()).sort((a, b) =>
      translateMemberText(a, language).localeCompare(translateMemberText(b, language))
    );
  }, [members, language]);

  const filtered = useMemo(() => filterMembers(members, filter, ageLimit), [members, filter, ageLimit]);

  const resetFilters = () =>
    onChangeFilter({
      search: '',
      category: 'all',
      status: 'All',
      branch: '',
      city: '',
      birthYearFrom: '',
      birthYearTo: '',
      birthMonth: '',
    });

  return (
    <div className="space-y-5 pb-8">
      {/* Search + Filter Bar */}
      <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-[var(--mfs-text-muted)]" />
            <input
              type="text"
              value={filter.search}
              onChange={(e) => onChangeFilter({ ...filter, search: e.target.value })}
              placeholder={strings.searchPlaceholder}
              className="min-h-[46px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] ps-10 pe-4 text-sm text-[var(--mfs-text)] outline-none focus:border-[var(--mfs-primary)]"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className={`min-h-[46px] rounded-xl border px-4 text-sm font-semibold flex items-center gap-2 transition-colors ${
              showAdvanced
                ? 'border-[var(--mfs-primary)] bg-[var(--mfs-primary)]/10 text-[var(--mfs-primary)]'
                : 'border-[var(--mfs-border)] bg-[var(--mfs-surface)] text-[var(--mfs-text)]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>{language === 'ur' ? 'فلٹرز' : language === 'sd' ? 'فلٽر' : 'Filters'}</span>
          </button>

          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[46px] rounded-xl border border-[var(--mfs-border)] px-4 text-sm font-semibold text-[var(--mfs-text-muted)] hover:text-[var(--mfs-text)] flex items-center gap-1.5"
          >
            <X className="h-4 w-4" />
            <span>{strings.clearFilters}</span>
          </button>
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORY_IDS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onChangeFilter({ ...filter, category: id })}
              className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                filter.category === id
                  ? 'bg-[var(--mfs-primary)] text-white'
                  : 'bg-[var(--mfs-surface-muted)] text-[var(--mfs-text-muted)] hover:text-[var(--mfs-text)]'
              }`}
            >
              {translateCategoryLabel(id, language)}
            </button>
          ))}
        </div>

        {showAdvanced && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-[var(--mfs-border)]">
            <select
              value={filter.status}
              onChange={(e) => onChangeFilter({ ...filter, status: e.target.value as MemberFilter['status'] })}
              className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm text-[var(--mfs-text)]"
            >
              <option value="All">{language === 'ur' ? 'حالت: سب' : language === 'sd' ? 'حالت: سڀ' : 'Status: All'}</option>
              <option value="Live">{translateMemberStatus('Live', language)}</option>
              <option value="Death">{translateMemberStatus('Death', language)}</option>
            </select>

            <select
              value={filter.branch}
              onChange={(e) => onChangeFilter({ ...filter, branch: e.target.value })}
              className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm text-[var(--mfs-text)]"
            >
              <option value="">{strings.allBranches}</option>
              {branches.map((b) => (
                <option key={b} value={b}>{translateMemberText(b, language)}</option>
              ))}
            </select>

            <select
              value={filter.city}
              onChange={(e) => onChangeFilter({ ...filter, city: e.target.value })}
              className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm text-[var(--mfs-text)]"
            >
              <option value="">{strings.allCities}</option>
              {cities.map((c) => (
                <option key={c} value={c}>{translateMemberText(c, language)}</option>
              ))}
            </select>

            <input
              type="number"
              placeholder={language === 'ur' ? 'پیدائش سال سے' : language === 'sd' ? 'پيدائش سال کان' : 'Birth Year From'}
              value={filter.birthYearFrom}
              onChange={(e) => onChangeFilter({ ...filter, birthYearFrom: e.target.value })}
              className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm text-[var(--mfs-text)]"
            />

            <select
              value={filter.birthMonth}
              onChange={(e) => onChangeFilter({ ...filter, birthMonth: e.target.value })}
              className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm text-[var(--mfs-text)]"
            >
              <option value="">{language === 'ur' ? 'پیدائش کا مہینہ: سب' : language === 'sd' ? 'پيدائش مهينو: سڀ' : 'Birth Month: All'}</option>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={String(i + 1)}>
                  {new Date(2000, i, 1).toLocaleString(language === 'en' ? 'en' : 'ur', { month: 'long' })}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between px-1 text-xs font-semibold text-[var(--mfs-text-muted)]">
        <span className="tabular-nums">
          {language === 'ur'
            ? `${members.length} میں سے ${filtered.length} اراکین`
            : language === 'sd'
            ? `${members.length} مان ${filtered.length} ميمبر`
            : `${filtered.length} of ${members.length} members`}
        </span>
        {filter.category !== 'all' && (
          <span>
            {language === 'ur' ? 'قسم: ' : language === 'sd' ? 'قسم: ' : 'Category: '}
            {translateCategoryLabel(filter.category, language)}
          </span>
        )}
      </div>

      {/* Member Cards or Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--mfs-surface-muted)] text-[var(--mfs-primary)]">
            <UserPlus className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-[var(--mfs-text)]">{strings.noMembersTitle}</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--mfs-text-muted)]">{strings.noMembersDesc}</p>
          <button
            type="button"
            onClick={onAddNew}
            className="mt-6 min-h-[46px] rounded-xl bg-[var(--mfs-primary)] px-6 text-sm font-bold text-white"
          >
            {strings.addFirstMember}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((m) => {
            const age = computeMemberAge(m);
            const displayName = translateMemberText(m.name, language);
            const displayFather = translateMemberText(m.fatherName, language);
            const displayBranch = translateMemberText(m.branch, language);
            const displayCity = translateMemberText(m.city, language);
            const initials = getMemberInitials(displayName);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMember(m)}
                className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-4 text-start shadow-xs hover:border-[#D9B44A] hover:shadow-md transition-all mfs-press flex items-center gap-4"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#D9B44A]/50 bg-[var(--mfs-primary)]/10 flex items-center justify-center text-base font-extrabold text-[var(--mfs-primary)]">
                  {m.photoThumb ? (
                    <img src={m.photoThumb} alt={displayName} className="h-full w-full object-cover" />
                  ) : (
                    initials
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="truncate text-base font-bold text-[var(--mfs-text)]">{displayName}</div>
                    <span
                      className={`shrink-0 text-xs font-bold ${
                        m.status === 'Live' ? 'text-[#0F7A3E] dark:text-emerald-300' : 'text-[#B91C1C] dark:text-red-300'
                      }`}
                    >
                      {translateMemberStatus(m.status, language)}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-xs text-[var(--mfs-text-muted)]">
                    {displayFather
                      ? `${getParentPrefix(m.gender, language)} ${displayFather}`
                      : displayBranch || translateMemberGender(m.gender, language)}
                    {age !== null ? ` · ${formatMemberAge(age, language)}` : ''}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--mfs-text-muted)]">
                    {displayCity && (
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {displayCity}
                      </span>
                    )}
                    {!privacyHideDetails && m.phone && (
                      <span className="flex items-center gap-1 tabular-nums truncate">
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                        {m.phone}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
