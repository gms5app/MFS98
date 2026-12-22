import { useState } from 'react';
import {
  Palette,
  Type,
  ShieldCheck,
  DatabaseBackup,
  Download,
  Upload,
  Printer,
  Crown,
} from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import type { AppSettings, CardSize, FamilyMember, FontOptionId, LanguageCode } from '../types/mfs';
import { FONT_OPTIONS, THEME_PRESETS } from '../lib/themes';
import { downloadTextFile, exportMembersCsv } from '../lib/familyStats';
import { PWAInstallButton } from './PWAInstallButton';

export function SettingsView({
  strings,
  settings,
  members,
  lastBackupAt,
  builtInCount = 0,
  onUploadBuiltInBackup,
  onChangeSettings,
  onManualBackup,
  onImportMembers,
  onOpenAdminPanel,
}: {
  strings: MfsStrings;
  settings: AppSettings;
  members: FamilyMember[];
  lastBackupAt?: string;
  builtInCount?: number;
  onUploadBuiltInBackup?: () => Promise<void>;
  onChangeSettings: (next: Partial<AppSettings>) => void;
  onManualBackup: () => Promise<void>;
  onImportMembers: (list: Array<Partial<FamilyMember>>) => Promise<void>;
  onOpenAdminPanel: () => void;
}) {
  const [backupStatus, setBackupStatus] = useState('');
  const [uploadingBuiltIn, setUploadingBuiltIn] = useState(false);

  const handleBackup = async () => {
    setBackupStatus(
      settings.language === 'ur' ? 'سنک ہو رہا ہے...' : settings.language === 'sd' ? 'سنڪ ٿي رهيو آهي...' : 'Syncing...'
    );
    try {
      await onManualBackup();
      setBackupStatus(
        settings.language === 'ur'
          ? 'کلاؤڈ بیک اپ مکمل ہو گیا۔'
          : settings.language === 'sd'
          ? 'ڪلائوڊ بيڪ اپ مڪمل ٿي ويو.'
          : 'Cloud backup complete.'
      );
    } catch (err) {
      setBackupStatus(err instanceof Error ? err.message : 'Backup failed.');
    }
  };

  const handleUploadBuiltIn = async () => {
    if (!onUploadBuiltInBackup) return;
    setUploadingBuiltIn(true);
    setBackupStatus(
      settings.language === 'ur'
        ? `${builtInCount} اراکین کلاؤڈ پر اپ لوڈ ہو رہے ہیں...`
        : settings.language === 'sd'
        ? `${builtInCount} ميمبر ڪلائوڊ تي اپ لوڊ ٿي رهيا آهن...`
        : `Uploading ${builtInCount} backup records to cloud...`
    );
    try {
      await onUploadBuiltInBackup();
      setBackupStatus(
        settings.language === 'ur'
          ? `کامیابی! تمام ${builtInCount} اراکین کلاؤڈ میں محفوظ ہو گئے۔`
          : settings.language === 'sd'
          ? `ڪاميابي! سڀ ${builtInCount} ميمبر ڪلائوڊ ۾ محفوظ ٿي ويا.`
          : `Uploaded all ${builtInCount} family records to cloud.`
      );
    } catch (err) {
      setBackupStatus(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingBuiltIn(false);
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : parsed.members;
      if (!Array.isArray(list)) throw new Error('Invalid JSON backup structure.');
      await onImportMembers(list);
      setBackupStatus(`Imported ${list.length} records to cloud.`);
    } catch (err) {
      setBackupStatus(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <h2 className="text-2xl font-extrabold text-[var(--mfs-text)]">{strings.settingsTitle}</h2>

      {/* 1. Theme & Appearance */}
      <section className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-5">
        <div className="flex items-center gap-2.5 text-base font-bold text-[var(--mfs-text)]">
          <Palette className="h-5 w-5 text-[var(--mfs-primary)]" />
          <span>{strings.themeSection}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {THEME_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onChangeSettings({
                  theme: preset.id,
                  headerStartHex: preset.primary,
                  headerEndHex: preset.secondary,
                })
              }
              className={`min-h-[58px] rounded-2xl border p-2.5 text-start transition-all ${
                settings.theme === preset.id
                  ? 'border-[var(--mfs-accent)] ring-2 ring-[var(--mfs-accent)]/40'
                  : 'border-[var(--mfs-border)]'
              }`}
            >
              <div className="h-4 w-full rounded-lg" style={{ background: `linear-gradient(90deg, ${preset.primary}, ${preset.secondary})` }} />
              <div className="mt-1.5 text-xs font-bold text-[var(--mfs-text)] truncate">{preset.name}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <label className="flex items-center justify-between gap-3 rounded-xl bg-[var(--mfs-surface-muted)] px-4 py-3 text-sm font-semibold">
            <span>Header Gradient Start</span>
            <input type="color" value={settings.headerStartHex} onChange={(e) => onChangeSettings({ headerStartHex: e.target.value })} className="h-8 w-12 cursor-pointer rounded" />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-xl bg-[var(--mfs-surface-muted)] px-4 py-3 text-sm font-semibold">
            <span>Header Gradient End</span>
            <input type="color" value={settings.headerEndHex} onChange={(e) => onChangeSettings({ headerEndHex: e.target.value })} className="h-8 w-12 cursor-pointer rounded" />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ToggleRow label="Live Header Shimmer Glow" checked={settings.headerGlow} onChange={(v) => onChangeSettings({ headerGlow: v })} />
          <ToggleRow label="Card Entrance Motion" checked={settings.card3dMotion} onChange={(v) => onChangeSettings({ card3dMotion: v })} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">Records Grid Columns</label>
            <select value={settings.gridColumns} onChange={(e) => onChangeSettings({ gridColumns: Number(e.target.value) as 1 | 2 | 3 })} className="min-h-[44px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm">
              <option value={1}>1 Column</option>
              <option value={2}>2 Columns</option>
              <option value={3}>3 Columns</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">Records Card Size</label>
            <select value={settings.cardSize} onChange={(e) => onChangeSettings({ cardSize: e.target.value as CardSize })} className="min-h-[44px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm">
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
        </div>
      </section>

      {/* 2. Fonts & Text Size */}
      <section className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-base font-bold text-[var(--mfs-text)]">
          <Type className="h-5 w-5 text-[var(--mfs-primary)]" />
          <span>{strings.fontsSection}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">Typography (13 Fonts)</label>
            <select
              value={settings.fontId}
              onChange={(e) => onChangeSettings({ fontId: e.target.value as FontOptionId })}
              className="min-h-[46px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm"
            >
              {FONT_OPTIONS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1 tabular-nums">
              Base Text Size: {settings.baseFontSize}px
            </label>
            <input
              type="range"
              min={13}
              max={19}
              step={1}
              value={settings.baseFontSize}
              onChange={(e) => onChangeSettings({ baseFontSize: Number(e.target.value) })}
              className="w-full accent-[var(--mfs-primary)] mt-3"
            />
          </div>
        </div>
      </section>

      {/* 3. Rules & Privacy */}
      <section className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-base font-bold text-[var(--mfs-text)]">
          <ShieldCheck className="h-5 w-5 text-[var(--mfs-primary)]" />
          <span>{strings.rulesSection}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">Language (LTR / RTL)</label>
            <select
              value={settings.language}
              onChange={(e) => onChangeSettings({ language: e.target.value as LanguageCode })}
              className="min-h-[46px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm"
            >
              <option value="en">English (EN - LTR)</option>
              <option value="ur">اردو (UR - RTL)</option>
              <option value="sd">سنڌي (SD - RTL)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">Red-Line Age Limit</label>
            <input
              type="number"
              min={18}
              max={60}
              value={settings.redLineAgeLimit}
              onChange={(e) => onChangeSettings({ redLineAgeLimit: Math.max(18, Number(e.target.value) || 25) })}
              className="min-h-[46px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ToggleRow label="Auto-Single Over Age 18" checked={settings.autoSingleOver18} onChange={(v) => onChangeSettings({ autoSingleOver18: v })} />
          <ToggleRow label="Hide Sensitive Details (Privacy)" checked={settings.privacyHideDetails} onChange={(v) => onChangeSettings({ privacyHideDetails: v })} />
        </div>
      </section>

      {/* 4. Backup, Export & Restore */}
      <section className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-base font-bold text-[var(--mfs-text)]">
          <DatabaseBackup className="h-5 w-5 text-[var(--mfs-primary)]" />
          <span>{strings.backupSection}</span>
        </div>

        <ToggleRow label="Auto Cloud Sync on Changes" checked={settings.autoCloudBackup} onChange={(v) => onChangeSettings({ autoCloudBackup: v })} />

        <p className="text-xs text-[var(--mfs-text-muted)] tabular-nums">
          Records: {members.length} {lastBackupAt ? `· Last backup: ${new Date(lastBackupAt).toLocaleString()}` : ''}
        </p>

        <div className="flex flex-wrap gap-2.5">
          {onUploadBuiltInBackup && builtInCount > 0 && (
            <button
              type="button"
              disabled={uploadingBuiltIn}
              onClick={handleUploadBuiltIn}
              className="min-h-[44px] rounded-xl bg-gradient-to-r from-[#D9B44A] to-[#A8831F] px-4 text-sm font-bold text-[#131D64] flex items-center gap-2 disabled:opacity-60"
            >
              <Upload className="h-4 w-4" />
              <span>
                {uploadingBuiltIn
                  ? settings.language === 'ur' ? 'اپ لوڈ ہو رہا ہے...' : settings.language === 'sd' ? 'اپ لوڊ ٿي رهيو آهي...' : 'Uploading...'
                  : settings.language === 'ur' ? `${builtInCount} اراکین کلاؤڈ پر اپ لوڈ کریں` : settings.language === 'sd' ? `${builtInCount} ميمبر ڪلائوڊ تي اپ لوڊ ڪريو` : `Upload ${builtInCount} Backup Records to Cloud`}
              </span>
            </button>
          )}
          <button type="button" onClick={handleBackup} className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] px-4 text-sm font-bold text-white flex items-center gap-2">
            <DatabaseBackup className="h-4 w-4" />
            <span>{strings.cloudBackupNow}</span>
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile('mfs98-backup.json', JSON.stringify({ exportedAt: new Date().toISOString(), members }, null, 2), 'application/json')}
            className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-4 text-sm font-semibold flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            <span>{strings.exportJson}</span>
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile('mfs98-directory.csv', exportMembersCsv(members), 'text/csv;charset=utf-8')}
            className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-4 text-sm font-semibold flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            <span>{strings.exportCsv}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-4 text-sm font-semibold flex items-center gap-2"
          >
            <Printer className="h-4 w-4" />
            <span>{strings.printReport}</span>
          </button>
          <label className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-4 text-sm font-semibold flex items-center gap-2">
            <Upload className="h-4 w-4" />
            <span>{strings.importJson}</span>
            <input type="file" accept="application/json" onChange={handleImportJson} className="sr-only" />
          </label>
        </div>

        {backupStatus && <p className="text-xs font-semibold text-[#0F7A3E]">{backupStatus}</p>}
      </section>

      {/* 4b. Install to Phone */}
      <PWAInstallButton strings={strings} variant="card" />

      {/* 5. CEO / App Ownership Card */}
      <section className="rounded-3xl border border-[#D9B44A]/50 bg-[var(--mfs-surface)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#F0D98A] to-[#A8831F] text-[#131D64] flex items-center justify-center shrink-0">
            <Crown className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-[var(--mfs-text-muted)]">{strings.ceoCardTitle}</div>
            <div className="text-lg font-extrabold text-[var(--mfs-text)]">{strings.ceoName}</div>
            <div className="text-xs font-medium text-[#A8831F] dark:text-[#F0D98A]">{strings.ceoRole}</div>
          </div>
        </div>
        <button
          type="button"
          data-testid="open_admin_panel_btn"
          onClick={onOpenAdminPanel}
          className="min-h-[46px] rounded-xl px-5 text-sm font-bold text-[#131D64] shrink-0"
          style={{ background: 'linear-gradient(135deg, #F0D98A, #D9B44A)' }}
        >
          {strings.openAdminPanel}
        </button>
      </section>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-xl bg-[var(--mfs-surface-muted)] px-4 py-3 text-sm font-semibold cursor-pointer min-h-[48px]">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 accent-[var(--mfs-primary)] cursor-pointer"
      />
    </label>
  );
}
