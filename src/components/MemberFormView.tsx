import { useState } from 'react';
import { Save, Camera, ArrowLeft } from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import type { FamilyMember, MaritalStatus, MemberGender, MemberStatus } from '../types/mfs';
import { resizeImageToThumb } from './MfsPrimitives';

const OCCUPATIONS = ['General Member', 'Hafiz Quran', 'Religious Scholar', 'Government Employee'];
const BLOOD_GROUPS = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const BRANCH_PRESETS = ['Goth Ali Nawaz Mahesar', 'Bachal Shah Miani Sukkur', 'Bus Stand Sukkur Mahesar Mohalla'];

export function MemberFormView({
  strings,
  initial,
  allMembers,
  autoSingleOver18,
  onCancel,
  onSave,
}: {
  strings: MfsStrings;
  initial: FamilyMember | null;
  allMembers: FamilyMember[];
  autoSingleOver18: boolean;
  onCancel: () => void;
  onSave: (payload: Partial<FamilyMember> & { id?: string }, isEdit: boolean) => Promise<void>;
}) {
  const isEdit = Boolean(initial?.id);
  const [form, setForm] = useState<Partial<FamilyMember>>(() => ({
    id: initial?.id,
    name: initial?.name ?? '',
    nickname: initial?.nickname ?? '',
    gender: initial?.gender ?? 'Male',
    status: initial?.status ?? 'Live',
    dob: initial?.dob ?? '',
    age: initial?.age,
    bloodGroup: initial?.bloodGroup ?? '',
    nic: initial?.nic ?? '',
    education: initial?.education ?? '',
    occupation: initial?.occupation ?? 'General Member',
    fatherName: initial?.fatherName ?? '',
    motherName: initial?.motherName ?? '',
    grandfatherName: initial?.grandfatherName ?? '',
    grandmotherName: initial?.grandmotherName ?? '',
    spouseName: initial?.spouseName ?? '',
    relation: initial?.relation ?? '',
    branch: initial?.branch ?? '',
    fatherId: initial?.fatherId ?? '',
    motherId: initial?.motherId ?? '',
    spouseId: initial?.spouseId ?? '',
    maritalStatus: initial?.maritalStatus ?? 'Single',
    marriageDate: initial?.marriageDate ?? '',
    marriagePlace: initial?.marriagePlace ?? '',
    phone: initial?.phone ?? '',
    whatsapp: initial?.whatsapp ?? '',
    emergencyPhone: initial?.emergencyPhone ?? '',
    city: initial?.city ?? '',
    address: initial?.address ?? '',
    deathDate: initial?.deathDate ?? '',
    deathLocation: initial?.deathLocation ?? '',
    burialDate: initial?.burialDate ?? '',
    photoThumb: initial?.photoThumb ?? '',
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof FamilyMember>(key: K, val: FamilyMember[K]) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const handleDobChange = (dob: string) => {
    const next: Partial<FamilyMember> = { ...form, dob };
    if (dob) {
      const d = new Date(dob);
      if (!Number.isNaN(d.getTime())) {
        let age = new Date().getFullYear() - d.getFullYear();
        const m = new Date().getMonth() - d.getMonth();
        if (m < 0 || (m === 0 && new Date().getDate() < d.getDate())) age--;
        next.age = Math.max(0, Math.min(150, age));
        if (autoSingleOver18 && age >= 18 && !next.spouseName && !next.spouseId) {
          next.maritalStatus = 'Single';
        }
      }
    }
    setForm(next);
  };

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const thumb = await resizeImageToThumb(file);
      set('photoThumb', thumb);
    } catch {
      setError('Could not process selected photo.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name?.trim()) {
      setError('Full Name is required.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSave(form, isEdit);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save member record.');
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'min-h-[46px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3.5 text-sm text-[var(--mfs-text)] outline-none focus:border-[var(--mfs-primary)]';
  const labelCls = 'block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-10">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] px-4 text-sm font-semibold text-[var(--mfs-text)] flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{strings.back}</span>
        </button>
        <h2 className="text-xl font-extrabold text-[var(--mfs-text)]">
          {isEdit ? `${strings.edit}: ${initial?.name}` : strings.navAdd}
        </h2>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Photo Picker */}
      <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-5 flex items-center gap-5">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[#D9B44A] bg-[var(--mfs-surface-muted)] flex items-center justify-center text-xl font-bold text-[var(--mfs-primary)]">
          {form.photoThumb ? (
            <img src={form.photoThumb} alt="Member preview" className="h-full w-full object-cover" />
          ) : (
            (form.name || 'M').slice(0, 2).toUpperCase()
          )}
        </div>
        <label className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-4 text-sm font-semibold text-[var(--mfs-text)] flex items-center gap-2 hover:border-[#D9B44A]">
          <Camera className="h-4 w-4" />
          <span>{strings.uploadPhoto}</span>
          <input type="file" accept="image/*" onChange={handlePhoto} className="sr-only" />
        </label>
      </div>

      {/* Identity */}
      <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-4">
        <h3 className="text-sm font-bold text-[var(--mfs-text)] border-b border-[var(--mfs-border)] pb-3">{strings.identitySection}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>{strings.fieldName} *</label>
            <input className={inputCls} required value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldNickname}</label>
            <input className={inputCls} value={form.nickname} onChange={(e) => set('nickname', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldGender}</label>
            <select className={inputCls} value={form.gender} onChange={(e) => set('gender', e.target.value as MemberGender)}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Kids">Kids</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>{strings.fieldStatus}</label>
            <select className={inputCls} value={form.status} onChange={(e) => set('status', e.target.value as MemberStatus)}>
              <option value="Live">Live</option>
              <option value="Death">Death</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>{strings.fieldDob}</label>
            <input type="date" className={inputCls} value={form.dob} onChange={(e) => handleDobChange(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldAge}</label>
            <input
              type="number"
              min={0}
              max={150}
              className={inputCls}
              value={form.age ?? ''}
              onChange={(e) => set('age', e.target.value === '' ? undefined : Number(e.target.value))}
            />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldBloodGroup}</label>
            <select className={inputCls} value={form.bloodGroup} onChange={(e) => set('bloodGroup', e.target.value)}>
              {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg || 'Select'}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>{strings.fieldNic}</label>
            <input className={inputCls} value={form.nic} onChange={(e) => set('nic', e.target.value)} placeholder="45301-XXXXXXX-X" />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldEducation}</label>
            <input className={inputCls} value={form.education} onChange={(e) => set('education', e.target.value)} />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className={labelCls}>{strings.fieldOccupation}</label>
            <input list="occ-list" className={inputCls} value={form.occupation} onChange={(e) => set('occupation', e.target.value)} />
            <datalist id="occ-list">
              {OCCUPATIONS.map((o) => <option key={o} value={o} />)}
            </datalist>
          </div>
        </div>
      </div>

      {/* Family Links */}
      <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-4">
        <h3 className="text-sm font-bold text-[var(--mfs-text)] border-b border-[var(--mfs-border)] pb-3">{strings.familyLinksSection}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>{strings.fieldFather}</label>
            <input className={inputCls} value={form.fatherName} onChange={(e) => set('fatherName', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldMother}</label>
            <input className={inputCls} value={form.motherName} onChange={(e) => set('motherName', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldBranch}</label>
            <input list="branch-list" className={inputCls} value={form.branch} onChange={(e) => set('branch', e.target.value)} />
            <datalist id="branch-list">
              {BRANCH_PRESETS.map((b) => <option key={b} value={b} />)}
            </datalist>
          </div>
          <div>
            <label className={labelCls}>{strings.fieldGrandfather}</label>
            <input className={inputCls} value={form.grandfatherName} onChange={(e) => set('grandfatherName', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldGrandmother}</label>
            <input className={inputCls} value={form.grandmotherName} onChange={(e) => set('grandmotherName', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldRelation}</label>
            <input className={inputCls} value={form.relation} onChange={(e) => set('relation', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Link Father Record</label>
            <select className={inputCls} value={form.fatherId} onChange={(e) => set('fatherId', e.target.value)}>
              <option value="">None</option>
              {allMembers.filter((m) => m.id !== initial?.id).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Link Mother Record</label>
            <select className={inputCls} value={form.motherId} onChange={(e) => set('motherId', e.target.value)}>
              <option value="">None</option>
              {allMembers.filter((m) => m.id !== initial?.id).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Link Spouse Record</label>
            <select className={inputCls} value={form.spouseId} onChange={(e) => set('spouseId', e.target.value)}>
              <option value="">None</option>
              {allMembers.filter((m) => m.id !== initial?.id).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Marital Info */}
      <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-4">
        <h3 className="text-sm font-bold text-[var(--mfs-text)] border-b border-[var(--mfs-border)] pb-3">{strings.maritalSection}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className={labelCls}>{strings.fieldMaritalStatus}</label>
            <select className={inputCls} value={form.maritalStatus} onChange={(e) => set('maritalStatus', e.target.value as MaritalStatus)}>
              <option value="Single">Single</option>
              <option value="Married">Married</option>
              <option value="Widowed">Widowed</option>
              <option value="Second marriage">Second marriage</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>{strings.fieldSpouse}</label>
            <input className={inputCls} value={form.spouseName} onChange={(e) => set('spouseName', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldMarriageDate}</label>
            <input type="date" className={inputCls} value={form.marriageDate} onChange={(e) => set('marriageDate', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldMarriagePlace}</label>
            <input className={inputCls} value={form.marriagePlace} onChange={(e) => set('marriagePlace', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-4">
        <h3 className="text-sm font-bold text-[var(--mfs-text)] border-b border-[var(--mfs-border)] pb-3">{strings.contactSection}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>{strings.fieldPhone}</label>
            <input className={inputCls} value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldWhatsapp}</label>
            <input className={inputCls} value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldEmergencyPhone}</label>
            <input className={inputCls} value={form.emergencyPhone} onChange={(e) => set('emergencyPhone', e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>{strings.fieldCity}</label>
            <input className={inputCls} value={form.city} onChange={(e) => set('city', e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>{strings.fieldAddress}</label>
            <input className={inputCls} value={form.address} onChange={(e) => set('address', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Death Info */}
      {form.status === 'Death' && (
        <div className="rounded-3xl border border-[#DC4C4C]/40 bg-[var(--mfs-surface)] p-6 space-y-4">
          <h3 className="text-sm font-bold text-[#B91C1C] dark:text-red-300 border-b border-[var(--mfs-border)] pb-3">{strings.deathSection}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>{strings.fieldDeathDate}</label>
              <input type="date" className={inputCls} value={form.deathDate} onChange={(e) => set('deathDate', e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>{strings.fieldDeathLocation}</label>
              <input className={inputCls} value={form.deathLocation} onChange={(e) => set('deathLocation', e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>{strings.fieldBurialDate}</label>
              <input type="date" className={inputCls} value={form.burialDate} onChange={(e) => set('burialDate', e.target.value)} />
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[48px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] px-6 text-sm font-semibold text-[var(--mfs-text)]"
        >
          {strings.cancel}
        </button>
        <button
          type="submit"
          disabled={saving}
          className="min-h-[48px] rounded-xl bg-[var(--mfs-primary)] px-6 text-sm font-bold text-white flex items-center gap-2 hover:opacity-95 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : strings.save}</span>
        </button>
      </div>
    </form>
  );
}
