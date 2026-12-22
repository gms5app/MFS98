import { useEffect, useState } from 'react';
import {
  Crown,
  Eye,
  EyeOff,
  Lock,
  ArrowLeft,
  KeyRound,
  Check,
  X,
  Plus,
} from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import type { AppSettings, ApprovalRequest } from '../types/mfs';
import {
  changeCeoPassword,
  configureCeoCredentials,
  getConfiguredCeoLoginId,
  isCeoConfigured,
  verifyCeoCredentials,
} from '../lib/ceoAuth';
import {
  addApprovalRequest,
  listApprovalRequests,
  updateApprovalStatus,
} from '../lib/firebase';

const ALL_CARDS = [
  ['live', 'Live'],
  ['death', 'Death'],
  ['male', 'Male'],
  ['female', 'Female'],
  ['married', 'Married'],
  ['single', 'Single'],
  ['ali_nawaz', 'Ali Nawaz'],
  ['bachal_shah', 'Bachal Shah'],
  ['bus_stand', 'Bus Stand'],
  ['hafiz', 'Hafiz'],
  ['alim', 'Alim'],
  ['red_line', 'Red Line'],
  ['widow', 'Widow'],
  ['age_groups', 'Age Groups'],
  ['no_date', 'No Date'],
  ['second_marriage', 'Second Marriage'],
];

export function CeoLoginView({
  strings,
  onSuccess,
  onBack,
}: {
  strings: MfsStrings;
  onSuccess: () => void;
  onBack: () => void;
}) {
  const configured = isCeoConfigured();
  const [loginId, setLoginId] = useState(getConfiguredCeoLoginId() || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (!configured) {
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        await configureCeoCredentials(loginId, password);
        onSuccess();
      } else {
        const ok = await verifyCeoCredentials(loginId, password);
        if (!ok) throw new Error('Invalid Login ID or password.');
        onSuccess();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div dir={strings.dir} className="min-h-screen bg-[var(--mfs-bg)] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl border border-[#D9B44A]/50 bg-[var(--mfs-surface)] p-8 shadow-lg space-y-6">
        <button type="button" onClick={onBack} className="min-h-[40px] text-sm font-semibold text-[var(--mfs-text-muted)] hover:text-[var(--mfs-text)] flex items-center gap-1.5">
          <ArrowLeft className="h-4 w-4" />
          <span>{strings.back}</span>
        </button>

        <div className="flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#F0D98A] to-[#A8831F] text-[#064E3B] flex items-center justify-center">
            <Crown className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-[var(--mfs-text)]">{strings.ceoLoginTitle}</h2>
            <p className="text-xs text-[var(--mfs-text-muted)]">
              {configured ? 'Enter CEO credentials protected with PBKDF2-SHA256.' : 'First-time setup: create your local PBKDF2-SHA256 CEO passcode.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">Login ID / Phone</label>
            <input
              required
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="CEO Login ID or Phone"
              className="min-h-[46px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">Password</label>
            <div className="relative">
              <input
                required
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="min-h-[46px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3.5 pe-12 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute top-1/2 end-2 -translate-y-1/2 h-9 w-9 flex items-center justify-center text-[var(--mfs-text-muted)]"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {!configured && (
            <div>
              <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">Confirm Password</label>
              <input
                required
                type={showPass ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="min-h-[46px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3.5 text-sm"
              />
            </div>
          )}

          {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">{error}</div>}

          <button
            type="submit"
            disabled={busy}
            className="min-h-[48px] w-full rounded-xl bg-[var(--mfs-primary)] text-sm font-bold text-white hover:opacity-95 disabled:opacity-60"
          >
            {busy ? 'Verifying...' : configured ? 'Unlock Admin Panel' : 'Set Up & Unlock'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminPanelView({
  strings,
  uid,
  settings,
  onChangeSettings,
  onLock,
}: {
  strings: MfsStrings;
  uid: string | null;
  settings: AppSettings;
  onChangeSettings: (next: Partial<AppSettings>) => void;
  onLock: () => void;
}) {
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [reqName, setReqName] = useState('');
  const [reqSummary, setReqSummary] = useState('');
  const [showPwdDialog, setShowPwdDialog] = useState(false);
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');

  const loadApprovals = async () => {
    if (!uid) return;
    try {
      setApprovals(await listApprovalRequests(uid));
    } catch (err) {
      console.error('Approvals fetch failed:', err);
    }
  };

  useEffect(() => {
    loadApprovals();
  }, [uid]);

  const toggleCardVisibility = (id: string) => {
    const hidden = settings.cardConfig.hidden.includes(id)
      ? settings.cardConfig.hidden.filter((x) => x !== id)
      : [...settings.cardConfig.hidden, id];
    onChangeSettings({ cardConfig: { ...settings.cardConfig, hidden } });
  };

  const updateCardLabel = (id: string, label: string) => {
    onChangeSettings({
      cardConfig: {
        ...settings.cardConfig,
        customLabels: { ...settings.cardConfig.customLabels, [id]: label },
      },
    });
  };

  const handleChangePwd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await changeCeoPassword(curPwd, newPwd);
      setPwdMsg('Password updated securely.');
      setCurPwd(''); setNewPwd('');
    } catch (err) {
      setPwdMsg(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <div className="rounded-3xl p-6 text-white flex flex-wrap items-center justify-between gap-4 mfs-geometric-pattern" style={{ background: 'linear-gradient(135deg, #064E3B, #087A50)' }}>
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-[#D9B44A] text-[#064E3B] flex items-center justify-center">
            <Crown className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-[#F0D98A]">CEO Governance Console</div>
            <h2 className="text-2xl font-extrabold">{strings.ceoName}</h2>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setShowPwdDialog((v) => !v)} className="min-h-[42px] rounded-xl bg-white/15 px-4 text-xs font-bold text-white flex items-center gap-1.5 hover:bg-white/25">
            <KeyRound className="h-4 w-4" />
            <span>Change Password</span>
          </button>
          <button type="button" onClick={onLock} className="min-h-[42px] rounded-xl bg-[#D9B44A] px-4 text-xs font-bold text-[#064E3B] flex items-center gap-1.5">
            <Lock className="h-4 w-4" />
            <span>Lock Panel</span>
          </button>
        </div>
      </div>

      {showPwdDialog && (
        <form onSubmit={handleChangePwd} className="rounded-3xl border border-[#D9B44A]/50 bg-[var(--mfs-surface)] p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input type="password" placeholder="Current password" value={curPwd} onChange={(e) => setCurPwd(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
          <input type="password" placeholder="New password (8+ chars)" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
          <button type="submit" className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] text-sm font-bold text-white">Update Password</button>
          {pwdMsg && <p className="sm:col-span-3 text-xs font-semibold text-[#0F7A3E]">{pwdMsg}</p>}
        </form>
      )}

      {/* Approvals */}
      {uid && (
        <section className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-4">
          <h3 className="text-base font-bold text-[var(--mfs-text)]">Family Approval Requests</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!reqName.trim() || !reqSummary.trim()) return;
              await addApprovalRequest(uid, reqName, reqSummary);
              setReqName(''); setReqSummary('');
              await loadApprovals();
            }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input placeholder="Requester Name" value={reqName} onChange={(e) => setReqName(e.target.value)} className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
            <input placeholder="Request summary" value={reqSummary} onChange={(e) => setReqSummary(e.target.value)} className="sm:col-span-2 min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm" />
            <button type="submit" className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] text-sm font-bold text-white flex items-center justify-center gap-1.5">
              <Plus className="h-4 w-4" /> Log Request
            </button>
          </form>
          <div className="space-y-2">
            {approvals.length === 0 ? (
              <p className="text-xs text-[var(--mfs-text-muted)]">No pending approval requests.</p>
            ) : (
              approvals.map((a) => (
                <div key={a.id} className="rounded-xl border border-[var(--mfs-border)] p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[var(--mfs-text)]">{a.requesterName}</div>
                    <div className="text-xs text-[var(--mfs-text-muted)]">{a.summary} · {a.status}</div>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={async () => { await updateApprovalStatus(uid, a.id, 'approved'); await loadApprovals(); }} className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center"><Check className="h-4 w-4" /></button>
                    <button type="button" onClick={async () => { await updateApprovalStatus(uid, a.id, 'rejected'); await loadApprovals(); }} className="h-9 w-9 rounded-lg bg-red-50 text-red-700 flex items-center justify-center"><X className="h-4 w-4" /></button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Card Visibility & Custom Labels */}
      <section className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-4">
        <h3 className="text-base font-bold text-[var(--mfs-text)]">Category Card Visibility &amp; Custom Labels</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ALL_CARDS.map(([id, defaultLabel]) => {
            const visible = !settings.cardConfig.hidden.includes(id);
            return (
              <div key={id} className="flex items-center gap-3 rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] p-2.5">
                <input type="checkbox" checked={visible} onChange={() => toggleCardVisibility(id)} className="h-5 w-5 accent-[var(--mfs-primary)]" />
                <input
                  value={settings.cardConfig.customLabels[id] ?? ''}
                  onChange={(e) => updateCardLabel(id, e.target.value)}
                  placeholder={defaultLabel}
                  className="min-h-[38px] flex-1 rounded-lg border border-[var(--mfs-border)] bg-[var(--mfs-surface)] px-2.5 text-sm"
                />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
