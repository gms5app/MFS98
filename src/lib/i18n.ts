import type { LanguageCode } from '../types/mfs';

export interface MfsStrings {
  dir: 'ltr' | 'rtl';
  langName: string;
  appName: string;
  appSubtitle: string;
  cloudSynced: string;
  localMode: string;
  online: string;
  offline: string;
  welcome: string;
  navHome: string;
  navMembers: string;
  navAdd: string;
  navRecords: string;
  navSettings: string;
  drawerTools: string;
  drawerChat: string;
  drawerProfile: string;
  drawerAiStudio: string;
  drawerAdmin: string;
  signOut: string;
  totalMembers: string;
  live: string;
  death: string;
  male: string;
  female: string;
  married: string;
  single: string;
  widow: string;
  secondMarriage: string;
  redLine: string;
  noDate: string;
  hafiz: string;
  alim: string;
  aliNawaz: string;
  bachalShah: string;
  busStand: string;
  ageGroups: string;
  ageStatsTitle: string;
  upcomingBirthdays: string;
  todaysBirthdays: string;
  noBirthdays: string;
  liveClock: string;
  searchPlaceholder: string;
  allCategories: string;
  allBranches: string;
  allCities: string;
  clearFilters: string;
  noMembersTitle: string;
  noMembersDesc: string;
  addFirstMember: string;
  edit: string;
  delete: string;
  save: string;
  cancel: string;
  confirmDelete: string;
  confirmDeleteDesc: string;
  call: string;
  whatsapp: string;
  printCard: string;
  back: string;
  identitySection: string;
  familyLinksSection: string;
  maritalSection: string;
  contactSection: string;
  deathSection: string;
  fieldName: string;
  fieldNickname: string;
  fieldGender: string;
  fieldStatus: string;
  fieldDob: string;
  fieldAge: string;
  fieldBloodGroup: string;
  fieldNic: string;
  fieldEducation: string;
  fieldOccupation: string;
  fieldFather: string;
  fieldMother: string;
  fieldGrandfather: string;
  fieldGrandmother: string;
  fieldSpouse: string;
  fieldRelation: string;
  fieldBranch: string;
  fieldMaritalStatus: string;
  fieldMarriageDate: string;
  fieldMarriagePlace: string;
  fieldPhone: string;
  fieldWhatsapp: string;
  fieldEmergencyPhone: string;
  fieldCity: string;
  fieldAddress: string;
  fieldDeathDate: string;
  fieldDeathLocation: string;
  fieldBurialDate: string;
  uploadPhoto: string;
  settingsTitle: string;
  themeSection: string;
  fontsSection: string;
  rulesSection: string;
  backupSection: string;
  ceoCardTitle: string;
  ceoName: string;
  ceoRole: string;
  openAdminPanel: string;
  cloudBackupNow: string;
  exportJson: string;
  exportCsv: string;
  printReport: string;
  importJson: string;
  signInTitle: string;
  signInSubtitle: string;
  signInWithGoogle: string;
  ceoLoginShortcut: string;
  toolsHubTitle: string;
  familyChatTitle: string;
  profileTitle: string;
  aiStudioTitle: string;
  adminPanelTitle: string;
  ceoLoginTitle: string;
  installToPhone: string;
  installToPhoneDesc: string;
  installBtnLabel: string;
  installIosTitle: string;
  installIosStep1: string;
  installIosStep2: string;
  installAndroidTitle: string;
  installAndroidStep1: string;
  installAndroidStep2: string;
  installAndroidStep3: string;
  installReadyHint: string;
  installOpenStandaloneNote: string;
  installOpenAppLink: string;
  installClose: string;
  offlineBanner: string;
}

const EN_STRINGS: MfsStrings = {
  dir: 'ltr',
  langName: 'English',
  appName: 'MFS91',
  appSubtitle: 'Mahesar Family System & Directory',
  cloudSynced: 'Cloud Synced',
  localMode: 'Local Mode',
  online: 'Online',
  offline: 'Offline',
  welcome: 'Assalam-o-Alaikum',
  navHome: 'Home',
  navMembers: 'Members',
  navAdd: 'Add New',
  navRecords: 'Records',
  navSettings: 'Settings',
  drawerTools: 'Tools Hub',
  drawerChat: 'Family Chat',
  drawerProfile: 'Profile',
  drawerAiStudio: 'Gemini AI Studio',
  drawerAdmin: 'Admin Control Panel',
  signOut: 'Sign Out',
  totalMembers: 'Total Members',
  live: 'Live',
  death: 'Death',
  male: 'Male',
  female: 'Female',
  married: 'Married',
  single: 'Single',
  widow: 'Widow',
  secondMarriage: 'Second Marriage',
  redLine: 'Red Line',
  noDate: 'No Date',
  hafiz: 'Hafiz',
  alim: 'Alim',
  aliNawaz: 'Goth Ali Nawaz Mahesar',
  bachalShah: 'Bachal Shah Miani Sukkur',
  busStand: 'Bus Stand Sukkur Mahesar Mohalla',
  ageGroups: 'Age Groups',
  ageStatsTitle: 'Age-Related Statistics',
  upcomingBirthdays: 'Upcoming Birthdays',
  todaysBirthdays: "Today's Birthdays",
  noBirthdays: 'No upcoming birthdays recorded yet.',
  liveClock: 'Live Clock & Dual Calendar',
  searchPlaceholder: 'Search name, father, phone, NIC, city, branch...',
  allCategories: 'All Categories',
  allBranches: 'All Branches',
  allCities: 'All Cities',
  clearFilters: 'Clear',
  noMembersTitle: 'No family records yet',
  noMembersDesc: 'Add your first Mahesar family member to populate your directory, category cards, lineage tree, and statistics.',
  addFirstMember: 'Add First Member',
  edit: 'Edit',
  delete: 'Delete',
  save: 'Save Record',
  cancel: 'Cancel',
  confirmDelete: 'Delete Member?',
  confirmDeleteDesc: 'This action removes the record permanently from your cloud directory.',
  call: 'Call',
  whatsapp: 'WhatsApp',
  printCard: 'Print ID Card',
  back: 'Back',
  identitySection: 'Identity & Personal Details',
  familyLinksSection: 'Family Lineage Links',
  maritalSection: 'Marital Information',
  contactSection: 'Contact & Location',
  deathSection: 'Death & Burial Information',
  fieldName: 'Full Name',
  fieldNickname: 'Nickname',
  fieldGender: 'Gender',
  fieldStatus: 'Status',
  fieldDob: 'Date of Birth',
  fieldAge: 'Age',
  fieldBloodGroup: 'Blood Group',
  fieldNic: 'NIC / CNIC',
  fieldEducation: 'Education',
  fieldOccupation: 'Occupation / Title',
  fieldFather: "Father's Name",
  fieldMother: "Mother's Name",
  fieldGrandfather: "Grandfather's Name",
  fieldGrandmother: "Grandmother's Name",
  fieldSpouse: 'Wife / Husband',
  fieldRelation: 'Relation',
  fieldBranch: 'Family Branch',
  fieldMaritalStatus: 'Marital Status',
  fieldMarriageDate: 'Marriage Date',
  fieldMarriagePlace: 'Marriage Place',
  fieldPhone: 'Phone Number',
  fieldWhatsapp: 'WhatsApp Number',
  fieldEmergencyPhone: 'Emergency Phone',
  fieldCity: 'Resident City',
  fieldAddress: 'Permanent Address',
  fieldDeathDate: 'Death Date',
  fieldDeathLocation: 'Death Location',
  fieldBurialDate: 'Burial Date',
  uploadPhoto: 'Upload Photo',
  settingsTitle: 'Settings',
  themeSection: 'Theme & Appearance',
  fontsSection: 'Fonts & Text Size',
  rulesSection: 'Rules & Privacy',
  backupSection: 'Backup, Export & Restore',
  ceoCardTitle: 'App Ownership & Governance',
  ceoName: 'Ghulam Mujtaba Mahesar',
  ceoRole: 'Founder & CEO — MFS91',
  openAdminPanel: 'CEO / Admin Panel',
  cloudBackupNow: 'Sync Cloud Backup',
  exportJson: 'Export JSON',
  exportCsv: 'Export CSV',
  printReport: 'Print PDF Report',
  importJson: 'Import JSON',
  signInTitle: 'Mahesar Family System',
  signInSubtitle: 'Securely preserve your lineage, records, marriages, events, and family directory with Google Sign-In and private cloud storage.',
  signInWithGoogle: 'Sign in with Google',
  ceoLoginShortcut: 'CEO / Admin Login',
  toolsHubTitle: 'Tools Hub',
  familyChatTitle: 'Family Chat',
  profileTitle: 'Profile',
  aiStudioTitle: 'MFS91 AI Studio',
  adminPanelTitle: 'Admin Control Panel',
  ceoLoginTitle: 'CEO Authentication',
  installToPhone: 'Install app to your Android device',
  installToPhoneDesc: 'Add MFS91 to your Android home screen for full-screen, fast, offline-ready access.',
  installBtnLabel: 'Install app',
  installIosTitle: 'Install MFS91 on iPhone / iPad',
  installIosStep1: 'Tap the Share button in the Safari toolbar.',
  installIosStep2: 'Scroll down and tap Add to Home Screen.',
  installAndroidTitle: 'Install app to your Android device',
  installAndroidStep1: 'Open this app in Google Chrome on your Android phone.',
  installAndroidStep2: 'Tap the Chrome menu (⋮) in the top-right corner.',
  installAndroidStep3: 'Tap "Install app" or "Add to Home screen" and confirm.',
  installReadyHint: 'Ready for one-tap Android install.',
  installOpenStandaloneNote: 'Tip: If you are viewing inside an embedded preview, open MFS91 in a new Chrome tab to trigger the one-tap Android install prompt.',
  installOpenAppLink: 'Open app in new tab',
  installClose: 'Close',
  offlineBanner: 'Offline Mode — Cached data is being used.',
};

const UR_STRINGS: MfsStrings = {
  dir: 'rtl',
  langName: 'اردو',
  appName: 'MFS91',
  appSubtitle: 'ماہسر فیملی سسٹم اور ڈائریکٹری',
  cloudSynced: 'کلاؤڈ سے منسلک',
  localMode: 'لوکل موڈ',
  online: 'آن لائن',
  offline: 'آف لائن',
  welcome: 'السلام علیکم',
  navHome: 'ہوم',
  navMembers: 'افراد',
  navAdd: 'نیا اضافہ',
  navRecords: 'ریکارڈز',
  navSettings: 'ترتیبات',
  drawerTools: 'ٹولز ہب',
  drawerChat: 'فیملی چیٹ',
  drawerProfile: 'پروفائل',
  drawerAiStudio: 'جیمنی اے آئی اسٹوڈیو',
  drawerAdmin: 'ایڈمن کنٹرول پینل',
  signOut: 'سائن آؤٹ',
  totalMembers: 'کل افراد',
  live: 'حیات',
  death: 'وفات',
  male: 'مرد',
  female: 'خواتین',
  married: 'شادی شدہ',
  single: 'غیر شادی شدہ',
  widow: 'بیوہ',
  secondMarriage: 'دوسری شادی',
  redLine: 'ریڈ لائن',
  noDate: 'بغیر تاریخ',
  hafiz: 'حافظ قرآن',
  alim: 'عالم دین',
  aliNawaz: 'گوٹھ علی نواز مھیسر',
  bachalShah: 'بچل شاہ میانی سکھر',
  busStand: 'بس اسٹینڈ سکھر مہیسر محلہ',
  ageGroups: 'عمر کے گروپ',
  ageStatsTitle: 'عمر کے مطابق اعداد و شمار',
  upcomingBirthdays: 'آنے والی سالگرہ',
  todaysBirthdays: 'آج کی سالگرہ',
  noBirthdays: 'ابھی کوئی آنے والی سالگرہ درج نہیں۔',
  liveClock: 'لائیو گھڑی اور دوہرا کیلنڈر',
  searchPlaceholder: 'نام، والد، فون، شناختی کارڈ، شہر یا شاخ تلاش کریں...',
  allCategories: 'تمام اقسام',
  allBranches: 'تمام شاخیں',
  allCities: 'تمام شہر',
  clearFilters: 'صاف کریں',
  noMembersTitle: 'ابھی کوئی ریکارڈ موجود نہیں',
  noMembersDesc: 'ڈائریکٹری، شجرہ نسب اور شماریات شروع کرنے کے لیے پہلا رکن شامل کریں۔',
  addFirstMember: 'پہلا رکن شامل کریں',
  edit: 'ترمیم',
  delete: 'حذف کریں',
  save: 'محفوظ کریں',
  cancel: 'منسوخ کریں',
  confirmDelete: 'رکن حذف کریں؟',
  confirmDeleteDesc: 'یہ عمل ریکارڈ کو مستقل طور پر حذف کر دے گا۔',
  call: 'کال',
  whatsapp: 'واٹس ایپ',
  printCard: 'آئی ڈی کارڈ پرنٹ',
  back: 'واپس',
  identitySection: 'ذاتی معلومات',
  familyLinksSection: 'خاندانی نسب نامہ',
  maritalSection: 'ازدواجی معلومات',
  contactSection: 'رابطہ اور پتہ',
  deathSection: 'وفات اور تدفین کی تفصیلات',
  fieldName: 'پورا نام',
  fieldNickname: 'عرفیت',
  fieldGender: 'جنس',
  fieldStatus: 'حالت',
  fieldDob: 'تاریخ پیدائش',
  fieldAge: 'عمر',
  fieldBloodGroup: 'بلڈ گروپ',
  fieldNic: 'شناختی کارڈ',
  fieldEducation: 'تعلیم',
  fieldOccupation: 'پیشہ / عہدہ',
  fieldFather: 'والد کا نام',
  fieldMother: 'والدہ کا نام',
  fieldGrandfather: 'دادا کا نام',
  fieldGrandmother: 'دادی کا نام',
  fieldSpouse: 'بیوی / شوہر',
  fieldRelation: 'رشتہ',
  fieldBranch: 'خاندانی شاخ',
  fieldMaritalStatus: 'ازدواجی حیثیت',
  fieldMarriageDate: 'شادی کی تاریخ',
  fieldMarriagePlace: 'شادی کی جگہ',
  fieldPhone: 'فون نمبر',
  fieldWhatsapp: 'واٹس ایپ نمبر',
  fieldEmergencyPhone: 'ہنگامی نمبر',
  fieldCity: 'شہر',
  fieldAddress: 'مستقل پتہ',
  fieldDeathDate: 'تاریخ وفات',
  fieldDeathLocation: 'جگہ وفات',
  fieldBurialDate: 'تاریخ تدفین',
  uploadPhoto: 'تصویر اپ لوڈ کریں',
  settingsTitle: 'ترتیبات',
  themeSection: 'تھیم اور ظاہری شکل',
  fontsSection: 'فونٹس اور تحریر کا سائز',
  rulesSection: 'قوانین اور رازداری',
  backupSection: 'بیک اپ اور ایکسپورٹ',
  ceoCardTitle: 'ملکیت اور قیادت',
  ceoName: 'غلام مجتبیٰ ماہسر',
  ceoRole: 'بانی اور سی ای او — MFS91',
  openAdminPanel: 'سی ای او / ایڈمن پینل',
  cloudBackupNow: 'کلاؤڈ بیک اپ کریں',
  exportJson: 'JSON ایکسپورٹ',
  exportCsv: 'CSV ایکسپورٹ',
  printReport: 'رپورٹ پرنٹ کریں',
  importJson: 'JSON امپورٹ',
  signInTitle: 'ماہسر فیملی سسٹم',
  signInSubtitle: 'گوگل سائن ان کے ذریعے اپنے خاندانی ریکارڈ، شجرہ نسب، شادیاں اور تقریبات محفوظ رکھیں۔',
  signInWithGoogle: 'گوگل سے سائن ان کریں',
  ceoLoginShortcut: 'سی ای او / ایڈمن لاگ ان',
  toolsHubTitle: 'ٹولز ہب',
  familyChatTitle: 'فیملی چیٹ',
  profileTitle: 'پروفائل',
  aiStudioTitle: 'اے آئی اسٹوڈیو',
  adminPanelTitle: 'ایڈمن کنٹرول پینل',
  ceoLoginTitle: 'سی ای او تصدیق',
  installToPhone: 'اپنے اینڈرائیڈ فون میں انسٹال کریں',
  installToPhoneDesc: 'تیز اور آف لائن رسائی کے لیے MFS91 کو اپنی اینڈرائیڈ ہوم اسکرین پر شامل کریں۔',
  installBtnLabel: 'ایپ انسٹال کریں',
  installIosTitle: 'آئی فون / آئی پیڈ پر MFS91 انسٹال کریں',
  installIosStep1: 'سفاری ٹول بار میں شیئر (Share) بٹن دبائیں۔',
  installIosStep2: 'نیچے سکرول کریں اور Add to Home Screen منتخب کریں۔',
  installAndroidTitle: 'اینڈرائیڈ ڈیوائس پر ایپ انسٹال کریں',
  installAndroidStep1: 'اپنے اینڈرائیڈ فون پر گوگل کروم میں یہ ایپ کھولیں۔',
  installAndroidStep2: 'اوپر دائیں کونے میں کروم مینو (⋮) دبائیں۔',
  installAndroidStep3: '"Install app" یا "Add to Home screen" پر ٹیپ کریں اور تصدیق کریں۔',
  installReadyHint: 'ون ٹیپ اینڈرائیڈ انسٹال کے لیے تیار ہے۔',
  installOpenStandaloneNote: 'مشورہ: اگر آپ پریویو فریم میں دیکھ رہے ہیں تو ون ٹیپ اینڈرائیڈ انسٹال کے لیے ایپ کو نئے کروم ٹیب میں کھولیں۔',
  installOpenAppLink: 'نئے ٹیب میں ایپ کھولیں',
  installClose: 'بند کریں',
  offlineBanner: 'آف لائن موڈ — محفوظ شدہ ڈیٹا استعمال ہو رہا ہے۔',
};

const SD_STRINGS: MfsStrings = {
  dir: 'rtl',
  langName: 'سنڌي',
  appName: 'MFS91',
  appSubtitle: 'ماهيسر فيملي سسٽم ۽ ڊائريڪٽري',
  cloudSynced: 'ڪلائوڊ سان ڳنڍيل',
  localMode: 'لوڪل موڊ',
  online: 'آن لائين',
  offline: 'آف لائين',
  welcome: 'السلام عليڪم',
  navHome: 'هوم',
  navMembers: 'ڀاتي',
  navAdd: 'نئون اضافو',
  navRecords: 'ريڪارڊز',
  navSettings: 'سيٽنگون',
  drawerTools: 'ٽولز هب',
  drawerChat: 'فيملي چيٽ',
  drawerProfile: 'پروفائيل',
  drawerAiStudio: 'جيميني اي آءِ اسٽوڊيو',
  drawerAdmin: 'ايڊمن ڪنٽرول پينل',
  signOut: 'سائن آئوٽ',
  totalMembers: 'ڪل ڀاتي',
  live: 'جيئرا',
  death: 'وفات',
  male: 'مرد',
  female: 'عورتون',
  married: 'شادي شده',
  single: 'اڪيلو',
  widow: 'بيوه',
  secondMarriage: 'ٻي شادي',
  redLine: 'ريڊ لائين',
  noDate: 'بنا تاريخ',
  hafiz: 'حافظ قرآن',
  alim: 'عالم دين',
  aliNawaz: 'ڳوٺ علي نواز مهيسر',
  bachalShah: 'بچل شاهه مياڻي سکر',
  busStand: 'بس اسٽينڊ سکر مهيسر محلو',
  ageGroups: 'عمر جا گروپ',
  ageStatsTitle: 'عمر موجب انگ اکر',
  upcomingBirthdays: 'ايندڙ سالگرهه',
  todaysBirthdays: 'اڄ جي سالگرهه',
  noBirthdays: 'اڃا تائين ڪا سالگرهه درج ناهي.',
  liveClock: 'لائيو گهڙي ۽ ٻهرو ڪئلينڊر',
  searchPlaceholder: 'نالو، والد، فون، شناختي ڪارڊ، شهر يا شاخ ڳوليو...',
  allCategories: 'سڀ قسم',
  allBranches: 'سڀ شاخون',
  allCities: 'سڀ شهر',
  clearFilters: 'صاف ڪريو',
  noMembersTitle: 'اڃا ڪو رڪارڊ موجود ناهي',
  noMembersDesc: 'ڊائريڪٽري، شجرو ۽ انگ اکر شروع ڪرڻ لاءِ پهريون ڀاتي شامل ڪريو.',
  addFirstMember: 'پهريون ڀاتي شامل ڪريو',
  edit: 'ترميم',
  delete: 'ختم ڪريو',
  save: 'محفوظ ڪريو',
  cancel: 'رد ڪريو',
  confirmDelete: 'ڀاتي ختم ڪجي؟',
  confirmDeleteDesc: 'هي عمل رڪارڊ هميشه لاءِ ختم ڪري ڇڏيندو.',
  call: 'ڪال',
  whatsapp: 'واٽس ايپ',
  printCard: 'آءِ ڊي ڪارڊ پرنٽ',
  back: 'واپس',
  identitySection: 'ذاتي معلومات',
  familyLinksSection: 'خانداني نسب',
  maritalSection: 'ازدواجي معلومات',
  contactSection: 'رابطو ۽ پتو',
  deathSection: 'وفات ۽ تدفين',
  fieldName: 'پورو نالو',
  fieldNickname: 'عرفيت',
  fieldGender: 'جنس',
  fieldStatus: 'حالت',
  fieldDob: 'ڄم جي تاريخ',
  fieldAge: 'عمر',
  fieldBloodGroup: 'بلڊ گروپ',
  fieldNic: 'شناختي ڪارڊ',
  fieldEducation: 'تعليم',
  fieldOccupation: 'پيشو / عهدو',
  fieldFather: 'والد جو نالو',
  fieldMother: 'والده جو نالو',
  fieldGrandfather: 'ڏاڏي جو نالو',
  fieldGrandmother: 'ڏاڏي (عورت)',
  fieldSpouse: 'زال / مڙس',
  fieldRelation: 'رشتو',
  fieldBranch: 'خانداني شاخ',
  fieldMaritalStatus: 'ازدواجي حيثيت',
  fieldMarriageDate: 'شادي جي تاريخ',
  fieldMarriagePlace: 'شادي جي جڳهه',
  fieldPhone: 'فون نمبر',
  fieldWhatsapp: 'واٽس ايپ نمبر',
  fieldEmergencyPhone: 'هنگامي نمبر',
  fieldCity: 'شهر',
  fieldAddress: 'مستقل پتو',
  fieldDeathDate: 'وفات جي تاريخ',
  fieldDeathLocation: 'وفات جي جڳهه',
  fieldBurialDate: 'تدفين جي تاريخ',
  uploadPhoto: 'تصوير اپلوڊ ڪريو',
  settingsTitle: 'سيٽنگون',
  themeSection: 'ٿيم ۽ شڪل',
  fontsSection: 'فونٽ ۽ لکت جو سائز',
  rulesSection: 'اصول ۽ رازداري',
  backupSection: 'بيڪ اپ ۽ ايڪسپورٽ',
  ceoCardTitle: 'مالڪي ۽ انتظام',
  ceoName: 'غلام مجتبيٰ ماهيسر',
  ceoRole: 'باني ۽ سي اي او — MFS91',
  openAdminPanel: 'سي اي او / ايڊمن پينل',
  cloudBackupNow: 'ڪلائوڊ بيڪ اپ',
  exportJson: 'JSON ايڪسپورٽ',
  exportCsv: 'CSV ايڪسپورٽ',
  printReport: 'رپورٽ پرنٽ',
  importJson: 'JSON امپورٽ',
  signInTitle: 'ماهيسر فيملي سسٽم',
  signInSubtitle: 'گوگل سائن ان سان پنهنجا خانداني رڪارڊ، شجرو، شاديون ۽ تقريبون محفوظ رکو.',
  signInWithGoogle: 'گوگل سان سائن ان ڪريو',
  ceoLoginShortcut: 'سي اي او / ايڊمن لاگ ان',
  toolsHubTitle: 'ٽولز هب',
  familyChatTitle: 'فيملي چيٽ',
  profileTitle: 'پروفائيل',
  aiStudioTitle: 'اي آءِ اسٽوڊيو',
  adminPanelTitle: 'ايڊمن ڪنٽرول پينل',
  ceoLoginTitle: 'سي اي او تصديق',
  installToPhone: 'پنهنجي اينڊرائيڊ فون تي انسٽال ڪريو',
  installToPhoneDesc: 'تيز ۽ آف لائين رسائي لاءِ MFS91 کي هوم اسڪرين تي شامل ڪريو.',
  installBtnLabel: 'ايپ انسٽال ڪريو',
  installIosTitle: 'آءِ فون / آءِ پيڊ تي MFS91 انسٽال ڪريو',
  installIosStep1: 'سفاري ٽول بار ۾ شيئر (Share) بٽڻ دٻايو.',
  installIosStep2: 'هيٺ اسڪرول ڪريو ۽ Add to Home Screen چونڊيو.',
  installAndroidTitle: 'اينڊرائيڊ ڊوائيس تي ايپ انسٽال ڪريو',
  installAndroidStep1: 'پنهنجي اينڊرائيڊ فون تي گوگل ڪروم ۾ هي ايپ کوليو.',
  installAndroidStep2: 'مٿي ساڄي ڪنڊ ۾ ڪروم مينيو (⋮) دٻايو.',
  installAndroidStep3: '"Install app" يا "Add to Home screen" تي ٽيپ ڪري تصديق ڪريو.',
  installReadyHint: 'ون ٽيپ اينڊرائيڊ انسٽال لاءِ تيار آهي.',
  installOpenStandaloneNote: 'صلاح: جيڪڏهن توهان پريويو فريم ۾ ڏسي رهيا آهيو ته ون ٽيپ انسٽال لاءِ نئين ڪروم ٽيب ۾ کوليو.',
  installOpenAppLink: 'نئين ٽيب ۾ ايپ کوليو',
  installClose: 'بند ڪريو',
  offlineBanner: 'آف لائين موڊ — محفوظ ٿيل ڊيٽا استعمال ٿي رهي آهي.',
};

const STRINGS_MAP: Record<LanguageCode, MfsStrings> = {
  en: EN_STRINGS,
  ur: UR_STRINGS,
  sd: SD_STRINGS,
};

export function getStrings(lang: LanguageCode): MfsStrings {
  return STRINGS_MAP[lang] ?? EN_STRINGS;
}
