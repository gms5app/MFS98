import type { FamilyMember, MemberFilter } from '../types/mfs';
import { getMemberSearchVariants, translateMemberText } from './memberI18n';

function isHafiz(occ: string): boolean {
  const low = occ.toLowerCase();
  return low.includes('hafiz') || occ.includes('حافظ');
}

function isAlim(occ: string): boolean {
  const low = occ.toLowerCase();
  return low.includes('scholar') || low.includes('alim') || occ.includes('عالم');
}

function isAliNawaz(branchOrCity: string): boolean {
  const low = branchOrCity.toLowerCase();
  return (
    low.includes('ali nawaz') ||
    branchOrCity.includes('علی نواز') ||
    branchOrCity.includes('علي نواز')
  );
}

function isBachalShah(branchOrCity: string): boolean {
  const low = branchOrCity.toLowerCase();
  return (
    low.includes('bachal shah') ||
    branchOrCity.includes('بچل شاہ') ||
    branchOrCity.includes('بچل شاهه')
  );
}

function isBusStand(branchOrCity: string): boolean {
  const low = branchOrCity.toLowerCase();
  return (
    low.includes('bus stand') ||
    branchOrCity.includes('بس اسٹینڈ') ||
    branchOrCity.includes('بس اسٽينڊ') ||
    branchOrCity.includes('مہیسر محلہ') ||
    branchOrCity.includes('مهيسر محلو')
  );
}

export function computeMemberAge(member: FamilyMember): number | null {
  if (member.dob) {
    const d = new Date(member.dob);
    if (!Number.isNaN(d.getTime())) {
      const refCandidate = member.status === 'Death' && member.deathDate ? new Date(member.deathDate) : new Date();
      const today = Number.isNaN(refCandidate.getTime()) ? new Date() : refCandidate;
      let age = today.getFullYear() - d.getFullYear();
      const m = today.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < d.getDate())) age--;
      return Math.max(0, Math.min(150, age));
    }
  }
  if (typeof member.age === 'number' && Number.isFinite(member.age)) {
    return member.age;
  }
  return null;
}

export function isRedLineMember(member: FamilyMember, ageLimit: number): boolean {
  if (member.status === 'Death') return false;
  const age = computeMemberAge(member);
  return age !== null && age >= ageLimit && member.maritalStatus === 'Single';
}

export function matchesCategory(member: FamilyMember, category: string, ageLimit: number): boolean {
  if (!category || category === 'all') return true;
  const occ = member.occupation || '';
  const loc = `${member.branch || ''} ${member.city || ''} ${member.address || ''}`;
  switch (category) {
    case 'live': return member.status === 'Live';
    case 'death': return member.status === 'Death';
    case 'male': return member.gender === 'Male';
    case 'female': return member.gender === 'Female';
    case 'married': return member.maritalStatus === 'Married';
    case 'single': return member.maritalStatus === 'Single';
    case 'widow': return member.maritalStatus === 'Widowed';
    case 'second_marriage': return member.maritalStatus === 'Second marriage';
    case 'red_line': return isRedLineMember(member, ageLimit);
    case 'no_date': return !member.dob;
    case 'hafiz': return isHafiz(occ);
    case 'alim': return isAlim(occ);
    case 'ali_nawaz': return isAliNawaz(loc);
    case 'bachal_shah': return isBachalShah(loc);
    case 'bus_stand': return isBusStand(loc);
    default: {
      if (category.startsWith('age:')) {
        const range = category.slice(4);
        const age = computeMemberAge(member);
        if (age === null) return false;
        if (range === '60+') return age >= 60;
        const [min, max] = range.split('-').map(Number);
        return age >= min && age <= max;
      }
      return true;
    }
  }
}

export function filterMembers(members: FamilyMember[], filter: MemberFilter, ageLimit: number): FamilyMember[] {
  const q = filter.search.trim().toLowerCase();
  const filterBranchEn = filter.branch ? translateMemberText(filter.branch, 'en').toLowerCase() : '';
  const filterCityEn = filter.city ? translateMemberText(filter.city, 'en').toLowerCase() : '';

  return members.filter((m) => {
    if (!matchesCategory(m, filter.category, ageLimit)) return false;
    if (filter.status !== 'All' && m.status !== filter.status) return false;
    if (filter.branch) {
      const mBranchEn = translateMemberText(m.branch, 'en').toLowerCase();
      if (mBranchEn !== filterBranchEn && (m.branch || '').toLowerCase() !== filter.branch.toLowerCase()) {
        return false;
      }
    }
    if (filter.city) {
      const mCityEn = translateMemberText(m.city, 'en').toLowerCase();
      if (mCityEn !== filterCityEn && (m.city || '').toLowerCase() !== filter.city.toLowerCase()) {
        return false;
      }
    }
    if (filter.birthMonth && m.dob) {
      const month = m.dob.slice(5, 7);
      if (month !== filter.birthMonth.padStart(2, '0')) return false;
    } else if (filter.birthMonth && !m.dob) {
      return false;
    }
    if (filter.birthYearFrom || filter.birthYearTo) {
      const yr = m.dob ? Number(m.dob.slice(0, 4)) : NaN;
      if (Number.isNaN(yr)) return false;
      if (filter.birthYearFrom && yr < Number(filter.birthYearFrom)) return false;
      if (filter.birthYearTo && yr > Number(filter.birthYearTo)) return false;
    }
    if (q) {
      const haystack = [
        ...getMemberSearchVariants(m.name),
        ...getMemberSearchVariants(m.nickname),
        ...getMemberSearchVariants(m.fatherName),
        ...getMemberSearchVariants(m.motherName),
        ...getMemberSearchVariants(m.grandfatherName),
        ...getMemberSearchVariants(m.grandmotherName),
        ...getMemberSearchVariants(m.spouseName),
        ...getMemberSearchVariants(m.city),
        ...getMemberSearchVariants(m.branch),
        ...getMemberSearchVariants(m.occupation),
        m.phone,
        m.whatsapp,
        m.nic,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export interface AgeBucket {
  key: string;
  label: string;
  count: number;
  percent: number;
}

export interface FamilyStats {
  total: number;
  live: number;
  death: number;
  male: number;
  female: number;
  married: number;
  single: number;
  widow: number;
  secondMarriage: number;
  redLine: number;
  noDate: number;
  hafiz: number;
  alim: number;
  aliNawaz: number;
  bachalShah: number;
  busStand: number;
  ageBuckets: AgeBucket[];
}

export function computeFamilyStats(members: FamilyMember[], ageLimit: number): FamilyStats {
  const buckets = [
    { key: '1-5', label: '1–5', min: 0, max: 5, count: 0 },
    { key: '6-12', label: '6–12', min: 6, max: 12, count: 0 },
    { key: '13-19', label: '13–19', min: 13, max: 19, count: 0 },
    { key: '20-30', label: '20–30', min: 20, max: 30, count: 0 },
    { key: '31-45', label: '31–45', min: 31, max: 45, count: 0 },
    { key: '46-60', label: '46–60', min: 46, max: 59, count: 0 },
    { key: '60+', label: '60+', min: 60, max: 200, count: 0 },
  ];

  let live = 0, death = 0, male = 0, female = 0, married = 0, single = 0, widow = 0;
  let secondMarriage = 0, redLine = 0, noDate = 0, hafiz = 0, alim = 0;
  let aliNawaz = 0, bachalShah = 0, busStand = 0;
  let withAge = 0;

  for (const m of members) {
    if (m.status === 'Live') live++; else death++;
    if (m.gender === 'Male') male++;
    if (m.gender === 'Female') female++;
    if (m.maritalStatus === 'Married') married++;
    if (m.maritalStatus === 'Single') single++;
    if (m.maritalStatus === 'Widowed') widow++;
    if (m.maritalStatus === 'Second marriage') secondMarriage++;
    if (isRedLineMember(m, ageLimit)) redLine++;
    if (!m.dob) noDate++;
    const occ = m.occupation || '';
    if (isHafiz(occ)) hafiz++;
    if (isAlim(occ)) alim++;
    const loc = `${m.branch || ''} ${m.city || ''} ${m.address || ''}`;
    if (isAliNawaz(loc)) aliNawaz++;
    if (isBachalShah(loc)) bachalShah++;
    if (isBusStand(loc)) busStand++;
    const age = computeMemberAge(m);
    if (age !== null) {
      withAge++;
      const bucket = buckets.find((b) => age >= b.min && age <= b.max);
      if (bucket) bucket.count++;
    }
  }

  return {
    total: members.length,
    live,
    death,
    male,
    female,
    married,
    single,
    widow,
    secondMarriage,
    redLine,
    noDate,
    hafiz,
    alim,
    aliNawaz,
    bachalShah,
    busStand,
    ageBuckets: buckets.map((b) => ({
      key: b.key,
      label: b.label,
      count: b.count,
      percent: withAge > 0 ? Math.round((b.count / withAge) * 100) : 0,
    })),
  };
}

export interface UpcomingBirthday {
  member: FamilyMember;
  daysUntil: number;
  nextDate: Date;
}

export function getUpcomingBirthdays(members: FamilyMember[], withinDays = 45): UpcomingBirthday[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const results: UpcomingBirthday[] = [];

  for (const m of members) {
    if (!m.dob || m.status === 'Death') continue;
    const parts = m.dob.split('-').map(Number);
    if (parts.length < 3 || Number.isNaN(parts[1]) || Number.isNaN(parts[2])) continue;
    const next = new Date(today.getFullYear(), parts[1] - 1, parts[2]);
    if (next < today) next.setFullYear(today.getFullYear() + 1);
    const diff = Math.round((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (diff <= withinDays) {
      results.push({ member: m, daysUntil: diff, nextDate: next });
    }
  }
  return results.sort((a, b) => a.daysUntil - b.daysUntil);
}

export function findDuplicates(members: FamilyMember[]): Array<{ reason: string; group: FamilyMember[] }> {
  const groups: Array<{ reason: string; group: FamilyMember[] }> = [];
  const byKey = (label: string, fn: (m: FamilyMember) => string) => {
    const map = new Map<string, FamilyMember[]>();
    for (const m of members) {
      const k = fn(m).trim().toLowerCase();
      if (!k) continue;
      map.set(k, [...(map.get(k) || []), m]);
    }
    for (const [k, list] of map.entries()) {
      if (list.length > 1) groups.push({ reason: `${label}: ${k}`, group: list });
    }
  };
  byKey('Matching Name', (m) => m.name);
  byKey('Matching Phone', (m) => m.phone || '');
  byKey('Matching NIC', (m) => m.nic || '');
  return groups;
}

export function findRelationship(members: FamilyMember[], fromId: string, toId: string): string {
  if (!fromId || !toId) return 'Select two family members to trace their relationship.';
  if (fromId === toId) return 'Same person.';
  const byId = new Map(members.map((m) => [m.id, m]));
  const adj = new Map<string, Array<{ id: string; rel: string }>>();
  const addEdge = (a: string, b: string, rel: string) => {
    if (!a || !b || !byId.has(a) || !byId.has(b)) return;
    adj.set(a, [...(adj.get(a) || []), { id: b, rel }]);
  };
  for (const m of members) {
    if (m.fatherId) {
      addEdge(m.id, m.fatherId, 'Father');
      addEdge(m.fatherId, m.id, m.gender === 'Female' ? 'Daughter' : 'Son');
    }
    if (m.motherId) {
      addEdge(m.id, m.motherId, 'Mother');
      addEdge(m.motherId, m.id, m.gender === 'Female' ? 'Daughter' : 'Son');
    }
    if (m.spouseId) {
      addEdge(m.id, m.spouseId, 'Spouse');
      addEdge(m.spouseId, m.id, 'Spouse');
    }
  }
  const visited = new Set<string>([fromId]);
  const queue: Array<{ id: string; path: string[] }> = [{ id: fromId, path: [] }];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.id === toId) {
      const p = cur.path.join(' → ');
      const fromName = byId.get(fromId)?.name;
      const toName = byId.get(toId)?.name;
      if (cur.path.length === 1) return `${toName} is ${fromName}'s ${cur.path[0]}.`;
      if (p === 'Father → Son' || p === 'Mother → Son') return `${toName} is ${fromName}'s Brother.`;
      if (p === 'Father → Daughter' || p === 'Mother → Daughter') return `${toName} is ${fromName}'s Sister.`;
      if (p === 'Father → Father') return `${toName} is ${fromName}'s Paternal Grandfather.`;
      if (p === 'Mother → Father') return `${toName} is ${fromName}'s Maternal Grandfather.`;
      return `Connection path from ${fromName} to ${toName}: ${p}`;
    }
    for (const edge of adj.get(cur.id) || []) {
      if (!visited.has(edge.id)) {
        visited.add(edge.id);
        queue.push({ id: edge.id, path: [...cur.path, edge.rel] });
      }
    }
  }
  return 'No direct linked family path found yet. Link father, mother, or spouse IDs on member profiles to trace lineages.';
}

export function exportMembersCsv(members: FamilyMember[]): string {
  const headers = [
    'ID', 'Name', 'Nickname', 'Gender', 'Status', 'DOB', 'Age', 'BloodGroup', 'NIC',
    'Occupation', 'Education', 'Father', 'Mother', 'Spouse', 'Branch', 'MaritalStatus',
    'Phone', 'WhatsApp', 'EmergencyPhone', 'City', 'Address',
  ];
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = members.map((m) => [
    m.id, m.name, m.nickname, m.gender, m.status, m.dob, m.age ?? '', m.bloodGroup, m.nic,
    m.occupation, m.education, m.fatherName, m.motherName, m.spouseName, m.branch, m.maritalStatus,
    m.phone, m.whatsapp, m.emergencyPhone, m.city, m.address,
  ].map(esc).join(','));
  return [headers.join(','), ...rows].join('\n');
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
