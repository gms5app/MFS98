import { useState } from 'react';
import { ArrowLeft, Edit3, Phone, MessageCircle, Printer, Trash2, Camera } from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import type { FamilyMember, LanguageCode } from '../types/mfs';
import { computeMemberAge } from '../lib/familyStats';
import {
  formatMemberAge,
  getMemberInitials,
  translateMaritalStatus,
  translateMemberGender,
  translateMemberStatus,
  translateMemberText,
} from '../lib/memberI18n';
import { ConfirmModal, resizeImageToThumb } from './MfsPrimitives';

export function MemberDetailView({
  strings,
  language,
  member,
  privacyHideDetails,
  readOnly = false,
  onBack,
  onEdit,
  onDelete,
  onUpdatePhoto,
}: {
  strings: MfsStrings;
  language: LanguageCode;
  member: FamilyMember;
  privacyHideDetails: boolean;
  readOnly?: boolean;
  onBack: () => void;
  onEdit: (m: FamilyMember) => void;
  onDelete: (m: FamilyMember) => void;
  onUpdatePhoto: (m: FamilyMember, thumbDataUrl: string) => Promise<void>;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const age = computeMemberAge(member);
  const hiddenLabel = language === 'ur' ? 'پوشیدہ' : language === 'sd' ? 'لڪايل' : 'Hidden';

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const thumb = await resizeImageToThumb(file);
      await onUpdatePhoto(member, thumb);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const rows = (items: Array<[string, string | number | undefined]>) =>
    items.filter(([, v]) => v !== undefined && String(v).trim() !== '');

  const displayName = translateMemberText(member.name, language);
  const displayBranch = translateMemberText(member.branch, language);
  const displayOccupation = translateMemberText(member.occupation, language);
  const displayGender = translateMemberGender(member.gender, language);
  const displayStatus = translateMemberStatus(member.status, language);

  const identity = rows([
    [strings.fieldName, displayName],
    [strings.fieldNickname, translateMemberText(member.nickname, language)],
    [strings.fieldGender, displayGender],
    [strings.fieldStatus, displayStatus],
    [strings.fieldDob, member.dob],
    [strings.fieldAge, age !== null ? formatMemberAge(age, language) : undefined],
    [strings.fieldBloodGroup, member.bloodGroup],
    [strings.fieldNic, privacyHideDetails ? hiddenLabel : member.nic],
    [strings.fieldEducation, member.education],
    [strings.fieldOccupation, displayOccupation],
  ]);

  const lineage = rows([
    [strings.fieldFather, translateMemberText(member.fatherName, language)],
    [strings.fieldMother, translateMemberText(member.motherName, language)],
    [strings.fieldGrandfather, translateMemberText(member.grandfatherName, language)],
    [strings.fieldGrandmother, translateMemberText(member.grandmotherName, language)],
    [strings.fieldSpouse, translateMemberText(member.spouseName, language)],
    [strings.fieldRelation, translateMemberText(member.relation, language)],
    [strings.fieldBranch, displayBranch],
    [strings.fieldMaritalStatus, translateMaritalStatus(member.maritalStatus, language)],
    [strings.fieldMarriageDate, member.marriageDate],
    [strings.fieldMarriagePlace, translateMemberText(member.marriagePlace, language)],
  ]);

  const contact = rows([
    [strings.fieldPhone, privacyHideDetails ? hiddenLabel : member.phone],
    [strings.fieldWhatsapp, privacyHideDetails ? hiddenLabel : member.whatsapp],
    [strings.fieldEmergencyPhone, privacyHideDetails ? hiddenLabel : member.emergencyPhone],
    [strings.fieldCity, translateMemberText(member.city, language)],
    [strings.fieldAddress, privacyHideDetails ? hiddenLabel : translateMemberText(member.address, language)],
  ]);

  const deathInfo = rows([
    [strings.fieldDeathDate, member.deathDate],
    [strings.fieldDeathLocation, translateMemberText(member.deathLocation, language)],
    [strings.fieldBurialDate, translateMemberText(member.burialDate, language)],
  ]);

  const phoneDigits = (member.phone || '').replace(/[^\d+]/g, '');
  const waDigits = (member.whatsapp || member.phone || '').replace(/[^\d]/g, '');

  return (
    <div className="space-y-6 pb-10">
      <div className="no-print flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] px-4 text-sm font-semibold text-[var(--mfs-text)] flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{strings.back}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] px-4 text-sm font-semibold text-[var(--mfs-text)] flex items-center gap-2"
          >
            <Printer className="h-4 w-4" />
            <span className="hidden sm:inline">{strings.printCard}</span>
          </button>
          {!readOnly && (
            <>
              <button
                type="button"
                onClick={() => onEdit(member)}
                className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] px-4 text-sm font-semibold text-white flex items-center gap-2"
              >
                <Edit3 className="h-4 w-4" />
                <span>{strings.edit}</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="min-h-[44px] rounded-xl bg-[#DC4C4C] px-4 text-sm font-semibold text-white flex items-center gap-2"
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">{strings.delete}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Hero Profile Card */}
      <div className="rounded-3xl border border-[#D9B44A]/45 bg-[var(--mfs-surface)] p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="relative">
            <div className="h-28 w-28 overflow-hidden rounded-full border-4 border-[#D9B44A] bg-[var(--mfs-primary)]/10 flex items-center justify-center text-3xl font-extrabold text-[var(--mfs-primary)]">
              {member.photoThumb ? (
                <img src={member.photoThumb} alt={displayName} className="h-full w-full object-cover" />
              ) : (
                getMemberInitials(displayName)
              )}
            </div>
            {!readOnly && (
              <label className="no-print absolute bottom-0 end-0 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[var(--mfs-primary)] text-white shadow-md hover:opacity-90">
                <Camera className="h-4 w-4" />
                <input type="file" accept="image/*" onChange={handlePhotoChange} className="sr-only" disabled={uploading} />
              </label>
            )}
          </div>

          <div className="flex-1 text-center sm:text-start">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 text-xs font-bold">
              <span className={member.status === 'Live' ? 'text-[#0F7A3E] dark:text-emerald-300' : 'text-[#B91C1C] dark:text-red-300'}>
                {displayStatus}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[var(--mfs-text-muted)]">{displayGender}</span>
              {displayBranch && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#A8831F] dark:text-[#F0D98A]">{displayBranch}</span>
                </>
              )}
            </div>
            <h2 className="mt-1 text-3xl font-extrabold text-[var(--mfs-text)]">{displayName}</h2>
            {displayOccupation && <p className="mt-1 text-sm font-medium text-[var(--mfs-text-muted)]">{displayOccupation}</p>}

            <div className="no-print mt-4 flex flex-wrap justify-center sm:justify-start gap-2.5">
              {phoneDigits && (
                <a
                  href={`tel:${phoneDigits}`}
                  className="min-h-[44px] rounded-xl bg-emerald-50 dark:bg-emerald-950/60 px-4 text-sm font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2"
                >
                  <Phone className="h-4 w-4" />
                  <span>{strings.call}</span>
                </a>
              )}
              {waDigits && (
                <a
                  href={`https://wa.me/${waDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] rounded-xl bg-amber-50 dark:bg-amber-950/60 px-4 text-sm font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-2"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{strings.whatsapp}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grouped Record Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <DetailSection title={strings.identitySection} items={identity} />
        <DetailSection title={strings.familyLinksSection} items={lineage} />
        <DetailSection title={strings.contactSection} items={contact} />
        {member.status === 'Death' && deathInfo.length > 0 && (
          <DetailSection title={strings.deathSection} items={deathInfo} danger />
        )}
      </div>

      <ConfirmModal
        open={confirmOpen}
        title={strings.confirmDelete}
        description={strings.confirmDeleteDesc}
        confirmLabel={strings.delete}
        cancelLabel={strings.cancel}
        danger
        onConfirm={() => {
          setConfirmOpen(false);
          onDelete(member);
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

function DetailSection({
  title,
  items,
  danger = false,
}: {
  title: string;
  items: Array<[string, string | number | undefined]>;
  danger?: boolean;
}) {
  return (
    <div
      className={`rounded-3xl border bg-[var(--mfs-surface)] p-6 shadow-xs ${
        danger ? 'border-[#DC4C4C]/40' : 'border-[var(--mfs-border)]'
      }`}
    >
      <h3 className="text-sm font-bold text-[var(--mfs-text)] pb-3 border-b border-[var(--mfs-border)]">{title}</h3>
      <dl className="mt-4 divide-y divide-[var(--mfs-border)]">
        {items.map(([label, value]) => (
          <div key={label} className="flex items-start justify-between gap-4 py-2.5 text-sm">
            <dt className="text-[var(--mfs-text-muted)] font-medium">{label}</dt>
            <dd className="text-end font-semibold text-[var(--mfs-text)] break-words tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
