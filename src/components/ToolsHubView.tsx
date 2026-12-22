import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Cake,
  Images,
  CopyCheck,
  MapPin,
  IdCard,
  Wallet,
  StickyNote,
  Network,
  GitCompareArrows,
  GitBranch,
  Heart,
  CalendarDays,
  History,
  Plus,
  Trash2,
  Printer,
  Search,
  ExternalLink,
} from 'lucide-react';
import type { DocumentSnapshot } from 'firebase/firestore';
import type { MfsStrings } from '../lib/i18n';
import type {
  AuditLog,
  FamilyEvent,
  FamilyMember,
  FamilyNote,
  LanguageCode,
  LedgerEntry,
  MarriageRecord,
  ToolId,
} from '../types/mfs';
import {
  findDuplicates,
  findRelationship,
  getUpcomingBirthdays,
} from '../lib/familyStats';
import {
  getMemberInitials,
  translateMemberGender,
  translateMemberText,
} from '../lib/memberI18n';
import {
  addFamilyEvent,
  addFamilyNote,
  addLedgerEntry,
  addMarriageRecord,
  deleteSubdoc,
  listAuditLogs,
  listEventsPage,
  listLedgerPage,
  listMarriagesPage,
  listNotesPage,
  logAuditAction,
} from '../lib/firebase';
import { MfsLogo, MfsStatNumber } from './MfsPrimitives';

export function ToolsHubView({
  strings,
  language,
  uid,
  members,
  readOnly = false,
  onSelectMember,
  onOpenBranchFilter,
}: {
  strings: MfsStrings;
  language: LanguageCode;
  uid: string;
  members: FamilyMember[];
  readOnly?: boolean;
  onSelectMember: (m: FamilyMember) => void;
  onOpenBranchFilter: (branch: string) => void;
}) {
  const [activeTool, setActiveTool] = useState<ToolId | null>(null);

  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [ledgerCursor, setLedgerCursor] = useState<DocumentSnapshot | null>(null);
  const [ledgerMore, setLedgerMore] = useState(false);

  const [notes, setNotes] = useState<FamilyNote[]>([]);
  const [notesCursor, setNotesCursor] = useState<DocumentSnapshot | null>(null);
  const [notesMore, setNotesMore] = useState(false);

  const [marriages, setMarriages] = useState<MarriageRecord[]>([]);
  const [marriagesCursor, setMarriagesCursor] = useState<DocumentSnapshot | null>(null);
  const [marriagesMore, setMarriagesMore] = useState(false);

  const [events, setEvents] = useState<FamilyEvent[]>([]);
  const [eventsCursor, setEventsCursor] = useState<DocumentSnapshot | null>(null);
  const [eventsMore, setEventsMore] = useState(false);

  const [audits, setAudits] = useState<AuditLog[]>([]);

  const loadToolData = async (tool: ToolId) => {
    if (readOnly) return;
    try {
      if (tool === 'ledger' && ledger.length === 0) {
        const res = await listLedgerPage(uid, null);
        setLedger(res.items); setLedgerCursor(res.lastDoc); setLedgerMore(res.hasMore);
      } else if (tool === 'notes' && notes.length === 0) {
        const res = await listNotesPage(uid, null);
        setNotes(res.items); setNotesCursor(res.lastDoc); setNotesMore(res.hasMore);
      } else if (tool === 'marriages' && marriages.length === 0) {
        const res = await listMarriagesPage(uid, null);
        setMarriages(res.items); setMarriagesCursor(res.lastDoc); setMarriagesMore(res.hasMore);
      } else if (tool === 'events' && events.length === 0) {
        const res = await listEventsPage(uid, null);
        setEvents(res.items); setEventsCursor(res.lastDoc); setEventsMore(res.hasMore);
      } else if (tool === 'audit') {
        setAudits(await listAuditLogs(uid));
      }
    } catch (err) {
      console.error('Tool load failed:', err);
    }
  };

  useEffect(() => {
    if (activeTool) loadToolData(activeTool);
  }, [activeTool, uid, readOnly]);

  const birthdays = useMemo(() => getUpcomingBirthdays(members, 90), [members]);
  const photos = useMemo(() => members.filter((m) => Boolean(m.photoThumb)), [members]);
  const duplicates = useMemo(() => findDuplicates(members), [members]);
  const cityGroups = useMemo(() => {
    const map = new Map<string, { label: string; list: FamilyMember[] }>();
    for (const m of members) {
      const rawCity = m.city?.trim() || 'Unassigned';
      const normKey = translateMemberText(rawCity, 'en').toLowerCase();
      const existing = map.get(normKey);
      if (existing) existing.list.push(m);
      else map.set(normKey, { label: rawCity, list: [m] });
    }
    return Array.from(map.values())
      .map((entry) => [entry.label, entry.list] as [string, FamilyMember[]])
      .sort((a, b) => b[1].length - a[1].length);
  }, [members]);
  const branchGroups = useMemo(() => {
    const map = new Map<string, { label: string; list: FamilyMember[] }>();
    for (const m of members) {
      const rawBranch = m.branch?.trim() || 'General';
      const normKey = translateMemberText(rawBranch, 'en').toLowerCase();
      const existing = map.get(normKey);
      if (existing) existing.list.push(m);
      else map.set(normKey, { label: rawBranch, list: [m] });
    }
    return Array.from(map.values())
      .map((entry) => [entry.label, entry.list] as [string, FamilyMember[]])
      .sort((a, b) => b[1].length - a[1].length);
  }, [members]);

  const cloudSignInNote =
    language === 'ur'
      ? 'یہ ٹول کلاؤڈ ڈیٹا استعمال کرتا ہے۔ اسے استعمال کرنے کے لیے گوگل سے سائن ان کریں۔'
      : language === 'sd'
      ? 'هي اوزار ڪلائوڊ ڊيٽا استعمال ڪري ٿو. ان کي استعمال ڪرڻ لاءِ گوگل سان سائن ان ڪريو.'
      : 'This tool uses private cloud storage. Sign in with Google to use it.';

  const toolsList: Array<{ id: ToolId; label: string; count: number; icon: React.ComponentType<{ className?: string }>; grad: string }> = [
    { id: 'birthdays', label: 'Birthdays', count: birthdays.length, icon: Cake, grad: 'from-amber-500 to-yellow-600' },
    { id: 'gallery', label: 'Photo Gallery', count: photos.length, icon: Images, grad: 'from-emerald-500 to-teal-600' },
    { id: 'duplicates', label: 'Duplicate Check', count: duplicates.length, icon: CopyCheck, grad: 'from-red-500 to-rose-600' },
    { id: 'map', label: 'Family Map', count: cityGroups.length, icon: MapPin, grad: 'from-teal-500 to-emerald-700' },
    { id: 'card_editor', label: 'Member Card Editor', count: members.length, icon: IdCard, grad: 'from-blue-600 to-indigo-700' },
    { id: 'ledger', label: 'Ledger', count: ledger.length, icon: Wallet, grad: 'from-emerald-600 to-green-800' },
    { id: 'notes', label: 'Notes', count: notes.length, icon: StickyNote, grad: 'from-yellow-500 to-amber-600' },
    { id: 'tree', label: 'Family Tree', count: members.length, icon: Network, grad: 'from-[#0D61E8] to-[#131D64]' },
    { id: 'relationship', label: 'Relationship Finder', count: members.length, icon: GitCompareArrows, grad: 'from-purple-600 to-indigo-700' },
    { id: 'branches', label: 'Branches', count: branchGroups.length, icon: GitBranch, grad: 'from-cyan-600 to-teal-700' },
    { id: 'marriages', label: 'Marriages', count: marriages.length, icon: Heart, grad: 'from-rose-500 to-pink-700' },
    { id: 'events', label: 'Events', count: events.length, icon: CalendarDays, grad: 'from-amber-600 to-orange-700' },
    { id: 'audit', label: 'Audit Log', count: audits.length, icon: History, grad: 'from-slate-600 to-slate-800' },
  ];

  if (!activeTool) {
    return (
      <div className="space-y-6 pb-8">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--mfs-text)]">{strings.toolsHubTitle}</h2>
          <p className="text-sm text-[var(--mfs-text-muted)]">13 integrated family management, genealogy, finance, and register utilities.</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {toolsList.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTool(t.id)}
              className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 text-start shadow-xs hover:border-[#D9B44A] hover:shadow-md transition-all mfs-press flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${t.grad} text-white flex items-center justify-center shadow-sm`}>
                  <t.icon className="h-5 w-5" />
                </div>
                <MfsStatNumber value={t.count} className="text-xl font-extrabold text-[var(--mfs-text)]" />
              </div>
              <div className="text-sm font-bold text-[var(--mfs-text)]">{t.label}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-10">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setActiveTool(null)}
          className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] px-4 text-sm font-semibold text-[var(--mfs-text)] flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{strings.toolsHubTitle}</span>
        </button>
        <h2 className="text-xl font-extrabold text-[var(--mfs-text)]">
          {toolsList.find((t) => t.id === activeTool)?.label}
        </h2>
      </div>

      {activeTool === 'birthdays' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {birthdays.length === 0 ? (
            <EmptyCard text="No upcoming birthdays in the next 90 days." />
          ) : (
            birthdays.map((b) => (
              <button key={b.member.id} type="button" onClick={() => onSelectMember(b.member)} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-4 text-start hover:border-[#D9B44A]">
                <div className="font-bold text-[var(--mfs-text)]">{translateMemberText(b.member.name, language)}</div>
                <div className="text-xs text-[var(--mfs-text-muted)] tabular-nums mt-1">
                  {b.daysUntil === 0
                    ? language === 'ur' ? 'آج!' : language === 'sd' ? 'اڄ!' : 'Today!'
                    : language === 'ur' ? `${b.daysUntil} دن بعد` : language === 'sd' ? `${b.daysUntil} ڏينهن بعد` : `In ${b.daysUntil} days`} · {b.member.dob}
                </div>
              </button>
            ))
          )}
        </div>
      )}

      {activeTool === 'gallery' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {photos.length === 0 ? (
            <EmptyCard text="No member photos uploaded yet. Open any member record to add a photo." />
          ) : (
            photos.map((m) => (
              <button key={m.id} type="button" onClick={() => onSelectMember(m)} className="overflow-hidden rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] text-start hover:border-[#D9B44A]">
                <img src={m.photoThumb} alt={translateMemberText(m.name, language)} className="h-44 w-full object-cover" />
                <div className="p-3 text-sm font-bold text-[var(--mfs-text)] truncate">{translateMemberText(m.name, language)}</div>
              </button>
            ))
          )}
        </div>
      )}

      {activeTool === 'duplicates' && (
        <div className="space-y-4">
          {duplicates.length === 0 ? (
            <EmptyCard text="No duplicate members detected by name, phone, or NIC." />
          ) : (
            duplicates.map((d, i) => (
              <div key={i} className="rounded-2xl border border-red-200 bg-[var(--mfs-surface)] p-4 space-y-2">
                <div className="text-xs font-bold text-red-700">{d.reason}</div>
                <div className="flex flex-wrap gap-2">
                  {d.group.map((m) => (
                    <button key={m.id} type="button" onClick={() => onSelectMember(m)} className="rounded-lg bg-[var(--mfs-surface-muted)] px-3 py-1.5 text-xs font-semibold hover:underline">
                      {translateMemberText(m.name, language)} {m.city ? `(${translateMemberText(m.city, language)})` : ''}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTool === 'map' && <FamilyMapTool language={language} cityGroups={cityGroups} onSelectMember={onSelectMember} />}
      {activeTool === 'card_editor' && <MemberCardEditor language={language} members={members} />}
      {activeTool === 'tree' && <FamilyTreeTool language={language} members={members} onSelectMember={onSelectMember} />}
      {activeTool === 'relationship' && <RelationshipTool language={language} members={members} />}

      {activeTool === 'branches' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {branchGroups.map(([br, list]) => (
            <button key={br} type="button" onClick={() => onOpenBranchFilter(br === 'General' ? '' : br)} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 text-start hover:border-[#D9B44A]">
              <div className="text-3xl font-extrabold text-[var(--mfs-text)] tabular-nums">{list.length}</div>
              <div className="mt-1 text-sm font-bold text-[var(--mfs-text)]">{translateMemberText(br, language)}</div>
              <div className="mt-1 text-xs text-[var(--mfs-text-muted)]">
                {language === 'ur' ? 'فلٹر کرنے کے لیے ٹیپ کریں' : language === 'sd' ? 'فلٽر ڪرڻ لاءِ ٽيپ ڪريو' : 'Tap to filter members'}
              </div>
            </button>
          ))}
        </div>
      )}

      {activeTool === 'ledger' && (
        readOnly ? <EmptyCard text={cloudSignInNote} /> : (
          <LedgerTool
            uid={uid}
            items={ledger}
            hasMore={ledgerMore}
            onRefresh={async () => {
              const res = await listLedgerPage(uid, null);
              setLedger(res.items); setLedgerCursor(res.lastDoc); setLedgerMore(res.hasMore);
            }}
            onLoadMore={async () => {
              const res = await listLedgerPage(uid, ledgerCursor);
              setLedger((p) => [...p, ...res.items]); setLedgerCursor(res.lastDoc); setLedgerMore(res.hasMore);
            }}
          />
        )
      )}

      {activeTool === 'notes' && (
        readOnly ? <EmptyCard text={cloudSignInNote} /> : (
          <NotesTool
            uid={uid}
            items={notes}
            hasMore={notesMore}
            onRefresh={async () => {
              const res = await listNotesPage(uid, null);
              setNotes(res.items); setNotesCursor(res.lastDoc); setNotesMore(res.hasMore);
            }}
            onLoadMore={async () => {
              const res = await listNotesPage(uid, notesCursor);
              setNotes((p) => [...p, ...res.items]); setNotesCursor(res.lastDoc); setNotesMore(res.hasMore);
            }}
          />
        )
      )}

      {activeTool === 'marriages' && (
        readOnly ? <EmptyCard text={cloudSignInNote} /> : (
          <MarriagesTool
            uid={uid}
            items={marriages}
            hasMore={marriagesMore}
            onRefresh={async () => {
              const res = await listMarriagesPage(uid, null);
              setMarriages(res.items); setMarriagesCursor(res.lastDoc); setMarriagesMore(res.hasMore);
            }}
            onLoadMore={async () => {
              const res = await listMarriagesPage(uid, marriagesCursor);
              setMarriages((p) => [...p, ...res.items]); setMarriagesCursor(res.lastDoc); setMarriagesMore(res.hasMore);
            }}
          />
        )
      )}

      {activeTool === 'events' && (
        readOnly ? <EmptyCard text={cloudSignInNote} /> : (
          <EventsTool
            uid={uid}
            items={events}
            hasMore={eventsMore}
            onRefresh={async () => {
              const res = await listEventsPage(uid, null);
              setEvents(res.items); setEventsCursor(res.lastDoc); setEventsMore(res.hasMore);
            }}
            onLoadMore={async () => {
              const res = await listEventsPage(uid, eventsCursor);
              setEvents((p) => [...p, ...res.items]); setEventsCursor(res.lastDoc); setEventsMore(res.hasMore);
            }}
          />
        )
      )}

      {activeTool === 'audit' && (
        readOnly ? <EmptyCard text={cloudSignInNote} /> : (
          <div className="space-y-3">
            {audits.length === 0 ? (
              <EmptyCard text="No audit events logged yet." />
            ) : (
              audits.map((a) => (
                <div key={a.id} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-[var(--mfs-text)]">{a.summary}</div>
                    <div className="text-xs text-[var(--mfs-text-muted)]">{a.action} · {a.entity}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )
      )}
    </div>
  );
}

function EmptyCard({ text }: { text: string }) {
  return (
    <div className="col-span-full rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-8 text-center text-sm text-[var(--mfs-text-muted)]">
      {text}
    </div>
  );
}

function FamilyMapTool({
  language,
  cityGroups,
  onSelectMember,
}: {
  language: LanguageCode;
  cityGroups: Array<[string, FamilyMember[]]>;
  onSelectMember: (m: FamilyMember) => void;
}) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ text: string; places: Array<{ name?: string; url: string }> } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const searchPlaces = async () => {
    if (!query.trim()) return;
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/gemini/maps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Maps grounding lookup failed.');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to query maps.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 space-y-3">
        <div className="text-sm font-bold text-[var(--mfs-text)]">Explore Locations with Google Maps Grounding</div>
        <div className="flex flex-wrap gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a city, town, venue, or landmark (e.g., Khairpur Sindh mosques or halls)"
            className="min-h-[44px] flex-1 min-w-[200px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3.5 text-sm"
          />
          <button
            type="button"
            onClick={searchPlaces}
            disabled={loading}
            className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] px-5 text-sm font-semibold text-white flex items-center gap-2 disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            <span>{loading ? 'Searching...' : 'Find Places'}</span>
          </button>
        </div>
        {error && <div className="text-xs font-medium text-red-600">{error}</div>}
        {result && (
          <div className="mt-2 space-y-2 rounded-xl bg-[var(--mfs-surface-muted)] p-4 text-sm">
            <p className="whitespace-pre-wrap text-[var(--mfs-text)]">{result.text}</p>
            {result.places?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {result.places.map((p, idx) => (
                  <a
                    key={idx}
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--mfs-border)] bg-[var(--mfs-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--mfs-primary)] hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{p.name || 'Open in Google Maps'}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cityGroups.map(([city, list]) => (
          <div key={city} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-bold text-[var(--mfs-text)] flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[var(--mfs-primary)]" />
                {translateMemberText(city, language)}
              </div>
              <span className="text-xs font-bold tabular-nums text-[var(--mfs-text-muted)]">{list.length}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {list.map((m) => (
                <button key={m.id} type="button" onClick={() => onSelectMember(m)} className="rounded-lg bg-[var(--mfs-surface-muted)] px-2.5 py-1 text-xs font-medium hover:underline">
                  {translateMemberText(m.name, language)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MemberCardEditor({ language, members }: { language: LanguageCode; members: FamilyMember[] }) {
  const [selectedId, setSelectedId] = useState(members[0]?.id ?? '');
  const [cardHeading, setCardHeading] = useState('MFS91 Family Identity Card');
  const member = members.find((m) => m.id === selectedId);
  const displayName = member ? translateMemberText(member.name, language) : '';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">
            {language === 'ur' ? 'رکن منتخب کریں' : language === 'sd' ? 'ميمبر چونڊيو' : 'Select Member'}
          </label>
          <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className="min-h-[44px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm">
            {members.map((m) => <option key={m.id} value={m.id}>{translateMemberText(m.name, language)}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">Card Heading</label>
          <input value={cardHeading} onChange={(e) => setCardHeading(e.target.value)} className="min-h-[44px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
        </div>
        <button type="button" onClick={() => window.print()} className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] px-5 text-sm font-bold text-white flex items-center gap-2">
          <Printer className="h-4 w-4" />
          <span>Print Card</span>
        </button>
      </div>

      {member && (
        <div className="rounded-3xl overflow-hidden border-2 border-[#D9B44A] bg-white shadow-lg max-w-md mx-auto w-full text-[#202B27]">
          <div className="px-5 py-4 flex items-center gap-3 text-white" style={{ background: 'linear-gradient(135deg, var(--mfs-primary), var(--mfs-secondary))' }}>
            <MfsLogo size={42} />
            <div>
              <div className="text-sm font-extrabold tracking-tight">{cardHeading}</div>
              <div className="text-[11px] text-[#F0D98A]">Mahesar Family System & Directory</div>
            </div>
          </div>
          <div className="p-5 flex items-center gap-4">
            <div className="h-20 w-20 shrink-0 rounded-2xl border-2 border-[#D9B44A] overflow-hidden bg-emerald-50 flex items-center justify-center font-extrabold text-emerald-800 text-xl">
              {member.photoThumb ? <img src={member.photoThumb} alt={displayName} className="h-full w-full object-cover" /> : getMemberInitials(displayName)}
            </div>
            <div className="text-xs space-y-1">
              <div className="text-base font-extrabold">{displayName}</div>
              {member.fatherName && <div>{language === 'ur' ? 'والد:' : language === 'sd' ? 'پيءُ:' : 'Father:'} <strong>{translateMemberText(member.fatherName, language)}</strong></div>}
              {member.branch && <div>{language === 'ur' ? 'شاخ/گاؤں:' : language === 'sd' ? 'شاخ/ڳوٺ:' : 'Branch:'} <strong>{translateMemberText(member.branch, language)}</strong></div>}
              {member.bloodGroup && <div>{language === 'ur' ? 'بلڈ گروپ:' : language === 'sd' ? 'بلڊ گروپ:' : 'Blood:'} <strong>{member.bloodGroup}</strong></div>}
              {member.phone && <div className="tabular-nums">{language === 'ur' ? 'فون:' : language === 'sd' ? 'فون:' : 'Phone:'} <strong>{member.phone}</strong></div>}
              {member.city && <div>{language === 'ur' ? 'شہر:' : language === 'sd' ? 'شهر:' : 'City:'} <strong>{translateMemberText(member.city, language)}</strong></div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FamilyTreeTool({ language, members, onSelectMember }: { language: LanguageCode; members: FamilyMember[]; onSelectMember: (m: FamilyMember) => void }) {
  const childrenByParent = useMemo(() => {
    const map = new Map<string, FamilyMember[]>();
    for (const m of members) {
      if (m.fatherId) map.set(m.fatherId, [...(map.get(m.fatherId) || []), m]);
    }
    return map;
  }, [members]);

  const roots = members.filter((m) => !m.fatherId || !members.some((p) => p.id === m.fatherId));

  const renderNode = (m: FamilyMember, depth = 0): React.ReactNode => {
    if (depth > 6) return null;
    const kids = childrenByParent.get(m.id) || [];
    return (
      <div key={m.id} className="space-y-2">
        <button
          type="button"
          onClick={() => onSelectMember(m)}
          className="rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] px-4 py-2.5 text-start hover:border-[#D9B44A] shadow-xs"
        >
          <div className="text-sm font-bold text-[var(--mfs-text)]">{translateMemberText(m.name, language)}</div>
          <div className="text-[11px] text-[var(--mfs-text-muted)]">
            {m.spouseName
              ? `${language === 'ur' ? 'شریک حیات:' : language === 'sd' ? 'جيون ساٿي:' : 'Spouse:'} ${translateMemberText(m.spouseName, language)}`
              : m.branch
              ? translateMemberText(m.branch, language)
              : translateMemberGender(m.gender, language)}
          </div>
        </button>
        {kids.length > 0 && (
          <div className="ms-6 ps-4 border-s border-[#D9B44A]/50 space-y-2">
            {kids.map((k) => renderNode(k, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-4 overflow-x-auto">
      {roots.length === 0 ? (
        <p className="text-sm text-[var(--mfs-text-muted)]">Add members and link their father/mother/spouse IDs to visualize your family tree.</p>
      ) : (
        roots.slice(0, 30).map((r) => renderNode(r))
      )}
    </div>
  );
}

function RelationshipTool({ language, members }: { language: LanguageCode; members: FamilyMember[] }) {
  const [fromId, setFromId] = useState(members[0]?.id ?? '');
  const [toId, setToId] = useState(members[1]?.id ?? '');
  const result = useMemo(() => findRelationship(members, fromId, toId), [members, fromId, toId]);

  return (
    <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-4 max-w-2xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <select value={fromId} onChange={(e) => setFromId(e.target.value)} className="min-h-[46px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm">
          <option value="">{language === 'ur' ? 'پہلا رکن' : language === 'sd' ? 'پهريون ميمبر' : 'First Member'}</option>
          {members.map((m) => <option key={m.id} value={m.id}>{translateMemberText(m.name, language)}</option>)}
        </select>
        <select value={toId} onChange={(e) => setToId(e.target.value)} className="min-h-[46px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm">
          <option value="">{language === 'ur' ? 'دوسرا رکن' : language === 'sd' ? 'ٻيو ميمبر' : 'Second Member'}</option>
          {members.map((m) => <option key={m.id} value={m.id}>{translateMemberText(m.name, language)}</option>)}
        </select>
      </div>
      <div className="rounded-2xl bg-[var(--mfs-surface-muted)] p-4 text-sm font-semibold text-[var(--mfs-text)]">
        {result}
      </div>
    </div>
  );
}

function LedgerTool({ uid, items, hasMore, onRefresh, onLoadMore }: { uid: string; items: LedgerEntry[]; hasMore: boolean; onRefresh: () => Promise<void>; onLoadMore: () => Promise<void> }) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));

  const totals = items.reduce(
    (acc, it) => {
      if (it.type === 'income') acc.inc += it.amount; else acc.exp += it.amount;
      return acc;
    },
    { inc: 0, exp: 0 }
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;
    await addLedgerEntry(uid, { title, type, amount: Number(amount), date, category: 'General', notes: '' });
    await logAuditAction(uid, 'CREATE', 'Ledger', `Added ${type}: ${title} (${amount})`);
    setTitle(''); setAmount('');
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl border border-emerald-200 bg-[var(--mfs-surface)] p-4">
          <div className="text-xs text-[var(--mfs-text-muted)]">Income</div>
          <div className="text-2xl font-extrabold text-[#0F7A3E] tabular-nums">{totals.inc.toLocaleString()}</div>
        </div>
        <div className="rounded-2xl border border-red-200 bg-[var(--mfs-surface)] p-4">
          <div className="text-xs text-[var(--mfs-text-muted)]">Expense</div>
          <div className="text-2xl font-extrabold text-[#B91C1C] tabular-nums">{totals.exp.toLocaleString()}</div>
        </div>
        <div className="rounded-2xl border border-[#D9B44A]/50 bg-[var(--mfs-surface)] p-4">
          <div className="text-xs text-[var(--mfs-text-muted)]">Balance</div>
          <div className="text-2xl font-extrabold text-[var(--mfs-text)] tabular-nums">{(totals.inc - totals.exp).toLocaleString()}</div>
        </div>
      </div>

      <form onSubmit={submit} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-4 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input placeholder="Description" value={title} onChange={(e) => setTitle(e.target.value)} className="sm:col-span-2 min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
        <select value={type} onChange={(e) => setType(e.target.value as 'income' | 'expense')} className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm">
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
        <button type="submit" className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] text-sm font-bold text-white flex items-center justify-center gap-1.5">
          <Plus className="h-4 w-4" /> Add
        </button>
      </form>

      <div className="space-y-2">
        {items.map((it) => (
          <div key={it.id} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold text-sm text-[var(--mfs-text)]">{it.title}</div>
              <div className="text-xs text-[var(--mfs-text-muted)] tabular-nums">{it.date} · {it.type}</div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`font-extrabold tabular-nums ${it.type === 'income' ? 'text-[#0F7A3E]' : 'text-[#B91C1C]'}`}>
                {it.type === 'income' ? '+' : '-'}{it.amount.toLocaleString()}
              </span>
              <button type="button" onClick={async () => { await deleteSubdoc(uid, 'ledger', it.id); await onRefresh(); }} className="p-2 text-[var(--mfs-text-muted)] hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        {hasMore && (
          <button type="button" onClick={onLoadMore} className="min-h-[44px] w-full rounded-xl border border-[var(--mfs-border)] text-sm font-semibold">Load More</button>
        )}
      </div>
    </div>
  );
}

function NotesTool({ uid, items, hasMore, onRefresh, onLoadMore }: { uid: string; items: FamilyNote[]; hasMore: boolean; onRefresh: () => Promise<void>; onLoadMore: () => Promise<void> }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addFamilyNote(uid, { title, body, date: new Date().toISOString().slice(0, 10) });
    await logAuditAction(uid, 'CREATE', 'Note', `Created note: ${title}`);
    setTitle(''); setBody('');
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-4 space-y-3">
        <input placeholder="Note title" value={title} onChange={(e) => setTitle(e.target.value)} className="min-h-[44px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
        <textarea rows={3} placeholder="Write family note..." value={body} onChange={(e) => setBody(e.target.value)} className="w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] p-3 text-sm" />
        <button type="submit" className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] px-5 text-sm font-bold text-white">Save Note</button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((n) => (
          <div key={n.id} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 flex justify-between gap-3">
            <div>
              <div className="font-bold text-[var(--mfs-text)]">{n.title}</div>
              <div className="text-xs text-[var(--mfs-text-muted)] tabular-nums mt-0.5">{n.date}</div>
              <p className="mt-2 text-sm text-[var(--mfs-text)] whitespace-pre-wrap">{n.body}</p>
            </div>
            <button type="button" onClick={async () => { await deleteSubdoc(uid, 'notes', n.id); await onRefresh(); }} className="h-9 w-9 shrink-0 flex items-center justify-center text-[var(--mfs-text-muted)] hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
      {hasMore && <button type="button" onClick={onLoadMore} className="min-h-[44px] w-full rounded-xl border border-[var(--mfs-border)] text-sm font-semibold">Load More</button>}
    </div>
  );
}

function MarriagesTool({ uid, items, hasMore, onRefresh, onLoadMore }: { uid: string; items: MarriageRecord[]; hasMore: boolean; onRefresh: () => Promise<void>; onLoadMore: () => Promise<void> }) {
  const [memberName, setMemberName] = useState('');
  const [spouseName, setSpouseName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [place, setPlace] = useState('');
  const [mehr, setMehr] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim() || !spouseName.trim()) return;
    await addMarriageRecord(uid, { memberName, spouseName, date, marriageType: 'Nikah', place, registrar: '', mehr, witnesses: '', notes: '' });
    await logAuditAction(uid, 'CREATE', 'Marriage', `Recorded Nikah: ${memberName} & ${spouseName}`);
    setMemberName(''); setSpouseName(''); setPlace(''); setMehr('');
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-4 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input placeholder="Member Name" value={memberName} onChange={(e) => setMemberName(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
        <input placeholder="Spouse Name" value={spouseName} onChange={(e) => setSpouseName(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
        <input placeholder="Place / Mehr" value={place} onChange={(e) => setPlace(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
        <button type="submit" className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] text-sm font-bold text-white">Add Record</button>
      </form>
      <div className="space-y-2">
        {items.map((r) => (
          <div key={r.id} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold text-[var(--mfs-text)]">{r.memberName} &amp; {r.spouseName}</div>
              <div className="text-xs text-[var(--mfs-text-muted)] tabular-nums">{r.date} {r.place ? `· ${r.place}` : ''} {r.mehr ? `· Mehr: ${r.mehr}` : ''}</div>
            </div>
            <button type="button" onClick={async () => { await deleteSubdoc(uid, 'marriages', r.id); await onRefresh(); }} className="p-2 text-[var(--mfs-text-muted)] hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        {hasMore && <button type="button" onClick={onLoadMore} className="min-h-[44px] w-full rounded-xl border border-[var(--mfs-border)] text-sm font-semibold">Load More</button>}
      </div>
    </div>
  );
}

function EventsTool({ uid, items, hasMore, onRefresh, onLoadMore }: { uid: string; items: FamilyEvent[]; hasMore: boolean; onRefresh: () => Promise<void>; onLoadMore: () => Promise<void> }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [place, setPlace] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addFamilyEvent(uid, { title, eventType: 'Gathering', date, time: '', place, notes: '' });
    await logAuditAction(uid, 'CREATE', 'Event', `Logged event: ${title}`);
    setTitle(''); setPlace('');
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input placeholder="Event Title" value={title} onChange={(e) => setTitle(e.target.value)} className="sm:col-span-2 min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
        <button type="submit" className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] text-sm font-bold text-white">Add Event</button>
      </form>
      <div className="space-y-2">
        {items.map((ev) => (
          <div key={ev.id} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold text-[var(--mfs-text)]">{ev.title}</div>
              <div className="text-xs text-[var(--mfs-text-muted)] tabular-nums">{ev.date} {ev.place ? `· ${ev.place}` : ''}</div>
            </div>
            <button type="button" onClick={async () => { await deleteSubdoc(uid, 'events', ev.id); await onRefresh(); }} className="p-2 text-[var(--mfs-text-muted)] hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        {hasMore && <button type="button" onClick={onLoadMore} className="min-h-[44px] w-full rounded-xl border border-[var(--mfs-border)] text-sm font-semibold">Load More</button>}
      </div>
    </div>
  );
}
