import { useEffect, useState } from 'react';
import { Send, MessageCircle, User, Save } from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import type { ChatMessage, UserProfile } from '../types/mfs';
import { listChatMessages, sendChatMessage, updateUserProfile } from '../lib/firebase';

const ROOMS = ['General', 'Elders & Decisions', 'Events & Weddings', 'Announcements'];

export function FamilyChatView({
  strings,
  uid,
  senderName,
}: {
  strings: MfsStrings;
  uid: string;
  senderName: string;
}) {
  const [room, setRoom] = useState('General');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setMessages(await listChatMessages(uid));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [uid]);

  const send = async () => {
    if (!text.trim()) return;
    const msg = text.trim();
    setText('');
    await sendChatMessage(uid, room, senderName, msg);
    await load();
  };

  const roomMsgs = messages.filter((m) => m.room === room);

  return (
    <div className="space-y-5 pb-8">
      <div>
        <h2 className="text-2xl font-extrabold text-[var(--mfs-text)]">{strings.familyChatTitle}</h2>
        <p className="text-sm text-[var(--mfs-text-muted)]">Private room-based family messaging stored in your Firestore account.</p>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {ROOMS.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRoom(r)}
            className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-4 text-xs font-bold ${
              room === r ? 'bg-[var(--mfs-primary)] text-white' : 'border border-[var(--mfs-border)] bg-[var(--mfs-surface)] text-[var(--mfs-text)]'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 space-y-4">
        <div className="h-[360px] overflow-y-auto rounded-2xl bg-[var(--mfs-surface-muted)] p-4 space-y-3">
          {loading ? (
            <p className="text-sm text-[var(--mfs-text-muted)]">Loading messages...</p>
          ) : roomMsgs.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-sm text-[var(--mfs-text-muted)]">
              <MessageCircle className="h-8 w-8 mb-2 opacity-50" />
              <p>No messages in {room} yet. Start the conversation below.</p>
            </div>
          ) : (
            roomMsgs.map((m) => (
              <div key={m.id} className="rounded-2xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-3.5">
                <div className="text-xs font-bold text-[var(--mfs-primary)]">{m.senderName}</div>
                <p className="mt-1 text-sm text-[var(--mfs-text)] whitespace-pre-wrap">{m.text}</p>
              </div>
            ))
          )}
        </div>

        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') send(); }}
            placeholder={`Post in ${room}...`}
            className="min-h-[46px] flex-1 rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-4 text-sm"
          />
          <button type="button" onClick={send} className="min-h-[46px] rounded-xl bg-[var(--mfs-primary)] px-5 text-sm font-bold text-white flex items-center gap-2">
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function ProfileView({
  strings,
  uid,
  profile,
  memberCount,
  onUpdated,
}: {
  strings: MfsStrings;
  uid: string;
  profile: UserProfile | null;
  memberCount: number;
  onUpdated: (p: Partial<UserProfile>) => void;
}) {
  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [city, setCity] = useState(profile?.city ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfile(uid, { displayName, phone, city, bio });
    onUpdated({ displayName, phone, city, bio });
    setSavedMsg('Profile saved to cloud.');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const inputCls = 'min-h-[46px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3.5 text-sm text-[var(--mfs-text)]';

  return (
    <form onSubmit={handleSave} className="max-w-2xl space-y-6 pb-10">
      <div className="rounded-3xl border border-[#D9B44A]/45 bg-[var(--mfs-surface)] p-6 flex items-center gap-5">
        <div className="h-16 w-16 rounded-full bg-[var(--mfs-primary)]/15 text-[var(--mfs-primary)] flex items-center justify-center">
          <User className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-xl font-extrabold text-[var(--mfs-text)]">{profile?.displayName || 'Family User'}</h2>
          <p className="text-xs text-[var(--mfs-text-muted)]">{profile?.email}</p>
          <p className="mt-1 text-xs font-semibold text-[#0F7A3E] tabular-nums">
            {memberCount} members synced {profile?.lastBackupAt ? `· Last backup: ${new Date(profile.lastBackupAt).toLocaleString()}` : ''}
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">Display Name</label>
          <input className={inputCls} value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">Phone</label>
            <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">City</label>
            <input className={inputCls} value={city} onChange={(e) => setCity(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">Bio</label>
          <textarea rows={3} className="w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] p-3 text-sm" value={bio} onChange={(e) => setBio(e.target.value)} />
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="min-h-[46px] rounded-xl bg-[var(--mfs-primary)] px-6 text-sm font-bold text-white flex items-center gap-2">
            <Save className="h-4 w-4" />
            <span>{strings.save}</span>
          </button>
          {savedMsg && <span className="text-xs font-semibold text-[#0F7A3E]">{savedMsg}</span>}
        </div>
      </div>
    </form>
  );
}
