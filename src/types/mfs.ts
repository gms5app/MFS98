export type LanguageCode = 'en' | 'ur' | 'sd';

export type ThemePresetId =
  | 'logo'
  | 'emerald'
  | 'red'
  | 'dark'
  | 'light'
  | 'blue'
  | 'gold'
  | 'purple'
  | 'rose'
  | 'ocean'
  | 'slate';

export type FontOptionId =
  | 'system'
  | 'inter'
  | 'montserrat'
  | 'plus_jakarta_sans'
  | 'poppins'
  | 'roboto'
  | 'open_sans'
  | 'lato'
  | 'noto_nastaliq'
  | 'naskh_arabic'
  | 'amiri'
  | 'georgia'
  | 'monospace';

export type RouteId =
  | 'home'
  | 'members'
  | 'add'
  | 'records'
  | 'settings'
  | 'member_detail'
  | 'tools'
  | 'chat'
  | 'profile'
  | 'ai_studio'
  | 'ceo_login'
  | 'admin_panel';

export type ToolId =
  | 'birthdays'
  | 'gallery'
  | 'duplicates'
  | 'map'
  | 'card_editor'
  | 'ledger'
  | 'notes'
  | 'tree'
  | 'relationship'
  | 'branches'
  | 'marriages'
  | 'events'
  | 'audit';

export type MemberGender = 'Male' | 'Female' | 'Kids';
export type MemberStatus = 'Live' | 'Death';
export type MaritalStatus = 'Married' | 'Single' | 'Widowed' | 'Second marriage';

export interface FamilyMember {
  id: string;
  ownerUid: string;
  name: string;
  nickname?: string;
  gender: MemberGender;
  status: MemberStatus;
  dob?: string;
  age?: number;
  bloodGroup?: string;
  nic?: string;
  education?: string;
  occupation?: string;
  fatherName?: string;
  motherName?: string;
  grandfatherName?: string;
  grandmotherName?: string;
  spouseName?: string;
  relation?: string;
  branch?: string;
  fatherId?: string;
  motherId?: string;
  spouseId?: string;
  maritalStatus?: MaritalStatus;
  marriageDate?: string;
  marriagePlace?: string;
  phone?: string;
  whatsapp?: string;
  emergencyPhone?: string;
  city?: string;
  address?: string;
  deathDate?: string;
  deathLocation?: string;
  burialDate?: string;
  photoThumb?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LedgerEntry {
  id: string;
  ownerUid: string;
  title: string;
  type: 'income' | 'expense';
  amount: number;
  category?: string;
  date: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FamilyNote {
  id: string;
  ownerUid: string;
  title: string;
  body: string;
  date: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MarriageRecord {
  id: string;
  ownerUid: string;
  memberName: string;
  spouseName: string;
  date: string;
  marriageType?: string;
  place?: string;
  registrar?: string;
  mehr?: string;
  witnesses?: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FamilyEvent {
  id: string;
  ownerUid: string;
  title: string;
  eventType?: string;
  date: string;
  time?: string;
  place?: string;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessage {
  id: string;
  ownerUid: string;
  room: string;
  senderName: string;
  text: string;
  createdAt?: unknown;
}

export interface AuditLog {
  id: string;
  ownerUid: string;
  action: string;
  entity: string;
  summary: string;
  createdAt?: unknown;
}

export interface ApprovalRequest {
  id: string;
  ownerUid: string;
  requesterName: string;
  summary: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  phone?: string;
  city?: string;
  bio?: string;
  lastBackupAt?: string;
  memberCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type CardSize = 'small' | 'medium' | 'large';

export interface CardVisibilityConfig {
  hidden: string[];
  customLabels: Record<string, string>;
}

export interface AppSettings {
  theme: ThemePresetId;
  headerStartHex: string;
  headerEndHex: string;
  headerGlow: boolean;
  card3dMotion: boolean;
  fontId: FontOptionId;
  baseFontSize: number;
  language: LanguageCode;
  gridColumns: 1 | 2 | 3;
  cardSize: CardSize;
  redLineAgeLimit: number;
  autoSingleOver18: boolean;
  privacyHideDetails: boolean;
  autoCloudBackup: boolean;
  cardConfig: CardVisibilityConfig;
}

export interface MemberFilter {
  search: string;
  category: string;
  status: 'All' | MemberStatus;
  branch: string;
  city: string;
  birthYearFrom: string;
  birthYearTo: string;
  birthMonth: string;
}
