import { useState } from 'react';
import type React from 'react';
import {
  Palette,
  Type,
  ShieldCheck,
  DatabaseBackup,
  Download,
  Upload,
  Printer,
  Crown,
  ChevronDown,
} from 'lucide-react';
import type { MfsStrings } from '../lib/i18n';
import type { AppSettings, CardSize, FamilyMember, FontOptionId, LanguageCode } from '../types/mfs';
import { FONT_OPTIONS, THEME_PRESETS, getFontOption, getThemePreset } from '../lib/themes';
import { downloadTextFile, exportMembersCsv } from '../lib/familyStats';
import { PWAInstallButton } from './PWAInstallButton';

type FolderId = 'themes' | 'fonts' | 'rules' | 'backup' | 'admin';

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
  const [openFolder, setOpenFolder] = useState<FolderId | null>(null);
  const [backupStatus, setBackupStatus] = useState('');
  const [uploadingBuiltIn, setUploadingBuiltIn] = useState(false);

  const toggleFolder = (id: FolderId) => {
    setOpenFolder((prev) => (prev === id ? null : id));
  };

  const activeTheme = getThemePreset(settings.theme);
  const activeFont = getFontOption(settings.fontId);
  const langLabel =
    settings.language === 'ur' ? 'اردو' : settings.language === 'sd' ? 'سنڌي' : 'English';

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

  const backupSummary =
    settings.language === 'ur'
      ? `${members.length} ریکارڈز`
      : settings.language === 'sd'
      ? `${members.length} رڪارڊ`
      : `${members.length} records`;

  return (
    <div className="space-y-3.5 pb-12 max-w-4xl">
      <h2 className="text-2xl font-extrabold text-[var(--mfs-text)] px-0.5 pb-1">
        {strings.settingsTitle}
      </h2>

      {/* 1. Themes Folder */}
      <SettingsFolder
        icon={Palette}
        title={strings.themeSection}
        subtitle={`${activeTheme.name} · ${settings.gridColumns} cols`}
        isOpen={openFolder === 'themes'}
        onToggle={() => toggleFolder('themes')}
        badgeClass="bg-blue-50 text-[#0D61E8] dark:bg-blue-950/60 dark:text-blue-300"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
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
              className={`min-h-[60px] rounded-2xl border p-2.5 text-start transition-all ${
                settings.theme === preset.id
                  ? 'border-[var(--mfs-accent)] ring-2 ring-[var(--mfs-accent)]/40 bg-[var(--mfs-surface-muted)]/50'
                  : 'border-[var(--mfs-border)] hover:border-[var(--mfs-primary)]/40'
              }`}
            >
              <div
                className="h-4 w-full rounded-lg"
                style={{ background: `linear-gradient(90deg, ${preset.primary}, ${preset.secondary})` }}
              />
              <div className="mt-1.5 text-xs font-bold text-[var(--mfs-text)] truncate">{preset.name}</div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
          <label className="flex items-center justify-between gap-3 rounded-xl bg-[var(--mfs-surface-muted)] px-4 py-3 text-sm font-semibold">
            <span>Header Gradient Start</span>
            <input
              type="color"
              value={settings.headerStartHex}
              onChange={(e) => onChangeSettings({ headerStartHex: e.target.value })}
              className="h-8 w-12 cursor-pointer rounded"
            />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-xl bg-[var(--mfs-surface-muted)] px-4 py-3 text-sm font-semibold">
            <span>Header Gradient End</span>
            <input
              type="color"
              value={settings.headerEndHex}
              onChange={(e) => onChangeSettings({ headerEndHex: e.target.value })}
              className="h-8 w-12 cursor-pointer rounded"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <ToggleRow
            label="Live Header Shimmer Glow"
            checked={settings.headerGlow}
            onChange={(v) => onChangeSettings({ headerGlow: v })}
          />
          <ToggleRow
            label="Card Entrance Motion"
            checked={settings.card3dMotion}
            onChange={(v) => onChangeSettings({ card3dMotion: v })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">
              Records Grid Columns
            </label>
            <select
              value={settings.gridColumns}
              onChange={(e) => onChangeSettings({ gridColumns: Number(e.target.value) as 1 | 2 | 3 })}
              className="min-h-[44px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm"
            >
              <option value={1}>1 Column</option>
              <option value={2}>2 Columns</option>
              <option value={3}>3 Columns</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">
              Records Card Size
            </label>
            <select
              value={settings.cardSize}
              onChange={(e) => onChangeSettings({ cardSize: e.target.value as CardSize })}
              className="min-h-[44px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
        </div>
      </SettingsFolder>

      {/* 2. Fonts Folder */}
      <SettingsFolder
        icon={Type}
        title={strings.fontsSection}
        subtitle={`${activeFont.label} · ${settings.baseFontSize}px`}
        isOpen={openFolder === 'fonts'}
        onToggle={() => toggleFolder('fonts')}
        badgeClass="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">
              Typography (13 Fonts)
            </label>
            <select
              value={settings.fontId}
              onChange={(e) => onChangeSettings({ fontId: e.target.value as FontOptionId })}
              className="min-h-[46px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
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
      </SettingsFolder>

      {/* 3. Rules & Privacy Folder */}
      <SettingsFolder
        icon={ShieldCheck}
        title={strings.rulesSection}
        subtitle={`${langLabel} · ${settings.redLineAgeLimit} yrs`}
        isOpen={openFolder === 'rules'}
        onToggle={() => toggleFolder('rules')}
        badgeClass="bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">
              Language (LTR / RTL)
            </label>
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
            <label className="block text-xs font-semibold text-[var(--mfs-text-muted)] mb-1">
              Red-Line Age Limit
            </label>
            <input
              type="number"
              min={18}
              max={60}
              value={settings.redLineAgeLimit}
              onChange={(e) =>
                onChangeSettings({ redLineAgeLimit: Math.max(18, Number(e.target.value) || 25) })
              }
              className="min-h-[46px] w-full rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-3 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <ToggleRow
            label="Auto-Single Over Age 18"
            checked={settings.autoSingleOver18}
            onChange={(v) => onChangeSettings({ autoSingleOver18: v })}
          />
          <ToggleRow
            label="Hide Sensitive Details (Privacy)"
            checked={settings.privacyHideDetails}
            onChange={(v) => onChangeSettings({ privacyHideDetails: v })}
          />
        </div>
      </SettingsFolder>

      {/* 4. Data & Backup Folder */}
      <SettingsFolder
        icon={DatabaseBackup}
        title={strings.backupSection}
        subtitle={backupSummary}
        isOpen={openFolder === 'backup'}
        onToggle={() => toggleFolder('backup')}
        badgeClass="bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300"
      >
        <ToggleRow
          label="Auto Cloud Sync on Changes"
          checked={settings.autoCloudBackup}
          onChange={(v) => onChangeSettings({ autoCloudBackup: v })}
        />

        <p className="text-xs text-[var(--mfs-text-muted)] tabular-nums">
          Records: {members.length}{' '}
          {lastBackupAt ? `· Last backup: ${new Date(lastBackupAt).toLocaleString()}` : ''}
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
                  ? settings.language === 'ur'
                    ? 'اپ لوڈ ہو رہا ہے...'
                    : settings.language === 'sd'
                    ? 'اپ لوڊ ٿي رهيو آهي...'
                    : 'Uploading...'
                  : settings.language === 'ur'
                  ? `${builtInCount} اراکین کلاؤڈ پر اپ لوڈ کریں`
                  : settings.language === 'sd'
                  ? `${builtInCount} ميمبر ڪلائوڊ تي اپ لوڊ ڪريو`
                  : `Upload ${builtInCount} Backup Records to Cloud`}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={handleBackup}
            className="min-h-[44px] rounded-xl bg-[var(--mfs-primary)] px-4 text-sm font-bold text-white flex items-center gap-2"
          >
            <DatabaseBackup className="h-4 w-4" />
            <span>{strings.cloudBackupNow}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                'mfs91-backup.json',
                JSON.stringify({ exportedAt: new Date().toISOString(), members }, null, 2),
                'application/json'
              )
            }
            className="min-h-[44px] rounded-xl border border-[var(--mfs-border)] bg-[var(--mfs-surface-muted)] px-4 text-sm font-semibold flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            <span>{strings.exportJson}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                'mfs91-directory.csv',
                exportMembersCsv(members),
                'text/csv;charset=utf-8'
              )
            }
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
      </SettingsFolder>

      {/* 5. CEO / Admin Panel Folder */}
      <SettingsFolder
        icon={Crown}
        title={strings.drawerAdmin}
        subtitle={`${strings.ceoName} · ${strings.ceoRole}`}
        isOpen={openFolder === 'admin'}
        onToggle={() => toggleFolder('admin')}
        badgeClass="bg-amber-50 text-[#A8831F] dark:bg-amber-950/60 dark:text-[#F0D98A]"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#F0D98A] to-[#A8831F] text-[#131D64] flex items-center justify-center shrink-0">
              <Crown className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-[var(--mfs-text-muted)]">
                {strings.ceoCardTitle}
              </div>
              <div className="text-base font-extrabold text-[var(--mfs-text)]">{strings.ceoName}</div>
              <div className="text-xs font-medium text-[#A8831F] dark:text-[#F0D98A]">
                {strings.ceoRole}
              </div>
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
        </div>
      </SettingsFolder>

      {/* Install App Card (shown on web browsers only) */}
      <PWAInstallButton strings={strings} variant="card" />
    </div>
  );
}

function SettingsFolder({
  icon: Icon,
  title,
  subtitle,
  badgeClass,
  isOpen,
  onToggle,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  badgeClass: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl border border-[var(--mfs-border)] bg-[var(--mfs-surface)] shadow-xs overflow-hidden transition-shadow hover:shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full min-h-[72px] px-5 py-4 flex items-center justify-between gap-4 text-start hover:bg-[var(--mfs-surface-muted)]/50 transition-colors"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${badgeClass}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-base font-extrabold text-[var(--mfs-text)] truncate">{title}</div>
            <div className="text-xs font-medium text-[var(--mfs-text-muted)] truncate mt-0.5">
              {subtitle}
            </div>
          </div>
        </div>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--mfs-surface-muted)] text-[var(--mfs-text-muted)] transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[var(--mfs-primary)]' : ''
          }`}
        >
          <ChevronDown className="h-5 w-5" />
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-[var(--mfs-border)] px-5 py-5 space-y-4">
          {children}
        </div>
      )}
    </section>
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
