import type { LanguageCode, MaritalStatus, MemberGender, MemberStatus } from '../types/mfs';

export interface TrilingualText {
  en: string;
  ur: string;
  sd: string;
}

/**
 * Exact EN / UR / SD dictionary covering every unique person name, nickname,
 * location, village/branch, burial ground, death location, marital status, and
 * occupation found in the MFS98 family backup dataset.
 */
const MEMBER_TEXT_DICT: Record<string, TrilingualText> = {
  // ---------- Locations, Villages, Branches, Burial & Death Places ----------
  'Bachal Shah Miyani New Sukkur': {
    en: 'Bachal Shah Miani Sukkur',
    ur: 'بچل شاہ میانی سکھر',
    sd: 'بچل شاهه مياڻي سکر',
  },
  'Bachal Shah Miani Sukkur': {
    en: 'Bachal Shah Miani Sukkur',
    ur: 'بچل شاہ میانی سکھر',
    sd: 'بچل شاهه مياڻي سکر',
  },
  'بچل شاہ میانی سکھر': {
    en: 'Bachal Shah Miani Sukkur',
    ur: 'بچل شاہ میانی سکھر',
    sd: 'بچل شاهه مياڻي سکر',
  },
  'بچل شاہ میانی': {
    en: 'Bachal Shah Miani Sukkur',
    ur: 'بچل شاہ میانی سکھر',
    sd: 'بچل شاهه مياڻي سکر',
  },
  'بس اسٹینڈ سکھر مہیسر محلہ': {
    en: 'Bus Stand Sukkur Mahesar Mohalla',
    ur: 'بس اسٹینڈ سکھر مہیسر محلہ',
    sd: 'بس اسٽينڊ سکر مهيسر محلو',
  },
  'Bus Stand Sukkur Mahesar Mohalla': {
    en: 'Bus Stand Sukkur Mahesar Mohalla',
    ur: 'بس اسٹینڈ سکھر مہیسر محلہ',
    sd: 'بس اسٽينڊ سکر مهيسر محلو',
  },
  'بس اسٹینڈ سکھر': {
    en: 'Bus Stand Sukkur Mahesar Mohalla',
    ur: 'بس اسٹینڈ سکھر مہیسر محلہ',
    sd: 'بس اسٽينڊ سکر مهيسر محلو',
  },
  'گوٹھ علی نواز مھیسر': {
    en: 'Goth Ali Nawaz Mahesar',
    ur: 'گوٹھ علی نواز مھیسر',
    sd: 'ڳوٺ علي نواز مهيسر',
  },
  'Goth Ali Nawaz Mahesar': {
    en: 'Goth Ali Nawaz Mahesar',
    ur: 'گوٹھ علی نواز مھیسر',
    sd: 'ڳوٺ علي نواز مهيسر',
  },
  'علی نواز میسر': {
    en: 'Goth Ali Nawaz Mahesar',
    ur: 'گوٹھ علی نواز مھیسر',
    sd: 'ڳوٺ علي نواز مهيسر',
  },
  'حاجی بلاول خان کوسو': {
    en: 'Haji Bilawal Khan Khoso',
    ur: 'حاجی بلاول خان کوسو',
    sd: 'حاجي بلاول خان کوسو',
  },
  'شرفا آباد': {
    en: 'Sharfa Abad',
    ur: 'شرفا آباد',
    sd: 'شرفا آباد',
  },
  'کراچی': {
    en: 'Karachi',
    ur: 'کراچی',
    sd: 'ڪراچي',
  },
  'مور': {
    en: 'Moro',
    ur: 'مورو',
    sd: 'مورو',
  },
  'موری': {
    en: 'Mori',
    ur: 'موری',
    sd: 'موري',
  },
  'اسپتال': {
    en: 'Hospital',
    ur: 'اسپتال',
    sd: 'اسپتال',
  },
  'حیرا اسپتال میں': {
    en: 'Hira Hospital',
    ur: 'حیرا اسپتال میں',
    sd: 'هيرا اسپتال ۾',
  },
  'گھر میں': {
    en: 'At Home',
    ur: 'گھر میں',
    sd: 'گهر ۾',
  },
  'شھیدن والا': {
    en: 'Shaheedan Wala',
    ur: 'شھیدن والا',
    sd: 'شهيدن وارو',
  },
  'شھیدن والا قبرستان': {
    en: 'Shaheedan Wala Graveyard',
    ur: 'شھیدن والا قبرستان',
    sd: 'شهيدن وارو قبرستان',
  },
  'Unassigned': {
    en: 'Unassigned',
    ur: 'غیر متعین',
    sd: 'غير مقرر',
  },
  'General': {
    en: 'General',
    ur: 'عام',
    sd: 'عام',
  },

  // ---------- Occupations & Marital Status ----------
  'General Member': {
    en: 'General Member',
    ur: 'عام رکن',
    sd: 'عام ميمبر',
  },
  'عام رکن': {
    en: 'General Member',
    ur: 'عام رکن',
    sd: 'عام ميمبر',
  },
  'Hafiz Quran': {
    en: 'Hafiz Quran',
    ur: 'حافظ قرآن',
    sd: 'حافظ قرآن',
  },
  'حافظ قرآن': {
    en: 'Hafiz Quran',
    ur: 'حافظ قرآن',
    sd: 'حافظ قرآن',
  },
  'Islamic Scholar (Alim)': {
    en: 'Islamic Scholar (Alim)',
    ur: 'عالم دین',
    sd: 'عالم دين',
  },
  'عالم دین': {
    en: 'Islamic Scholar (Alim)',
    ur: 'عالم دین',
    sd: 'عالم دين',
  },
  'Married': {
    en: 'Married',
    ur: 'شادی شدہ',
    sd: 'شادي شده',
  },
  'شادی شدہ': {
    en: 'Married',
    ur: 'شادی شدہ',
    sd: 'شادي شده',
  },
  'Single': {
    en: 'Single',
    ur: 'غیر شادی شدہ',
    sd: 'غير شادي شده',
  },
  'کنواری': {
    en: 'Single',
    ur: 'کنواری / غیر شادی شدہ',
    sd: 'غير شادي شده',
  },
  'Widowed': {
    en: 'Widowed',
    ur: 'بیوہ',
    sd: 'بيوه',
  },
  'Second marriage': {
    en: 'Second Marriage',
    ur: 'دوسری شادی',
    sd: 'ٻي شادي',
  },

  // ---------- English-entry names from backup ----------
  'Hajran Khatoon': { en: 'Hajran Khatoon', ur: 'حاجراں خاتون', sd: 'هاجران خاتون' },
  'Mehwish Kanwal': { en: 'Mehwish Kanwal', ur: 'مہوش کنول', sd: 'مهوش ڪنول' },
  'Meshi': { en: 'Meshi', ur: 'میشی', sd: 'ميشي' },
  'Nabi Bux': { en: 'Nabi Bakhsh', ur: 'نبی بخش', sd: 'نبي بخش' },
  'Sultan Ahmed': { en: 'Sultan Ahmed', ur: 'سلطان احمد', sd: 'سلطان احمد' },

  // ---------- All Unique Urdu Person Names & Nicknames ----------
  'آسم': { en: 'Asim', ur: 'آسم', sd: 'آسم' },
  'آفیہ': { en: 'Afia', ur: 'آفیہ', sd: 'آفيه' },
  'آمنہ خاتون': { en: 'Amna Khatoon', ur: 'آمنہ خاتون', sd: 'آمنه خاتون' },
  'آیت خوشبو': { en: 'Ayat Khushboo', ur: 'آیت خوشبو', sd: 'آيت خوشبو' },
  'ابوبکر': { en: 'Abu Bakar', ur: 'ابوبکر', sd: 'ابوبڪر' },
  'اجواہ': { en: 'Ajwah', ur: 'اجواہ', sd: 'اجوه' },
  'احسان احمد': { en: 'Ehsan Ahmed', ur: 'احسان احمد', sd: 'احسان احمد' },
  'احسان علی': { en: 'Ehsan Ali', ur: 'احسان علی', sd: 'احسان علي' },
  'احمد علی': { en: 'Ahmed Ali', ur: 'احمد علی', sd: 'احمد علي' },
  'احمدعلی': { en: 'Ahmed Ali', ur: 'احمد علی', sd: 'احمد علي' },
  'ارباب خاتون': { en: 'Arbab Khatoon', ur: 'ارباب خاتون', sd: 'ارباب خاتون' },
  'ارشاد خاتون': { en: 'Irshad Khatoon', ur: 'ارشاد خاتون', sd: 'ارشاد خاتون' },
  'اسداللہ': { en: 'Asadullah', ur: 'اسداللہ', sd: 'اسدالله' },
  'اسماء خاتوں': { en: 'Asma Khatoon', ur: 'اسماء خاتون', sd: 'اسماء خاتون' },
  'اصغر علی': { en: 'Asghar Ali', ur: 'اصغر علی', sd: 'اصغر علي' },
  'افسانہ': { en: 'Afsana', ur: 'افسانہ', sd: 'افسانه' },
  'افسانہ خاتون': { en: 'Afsana Khatoon', ur: 'افسانہ خاتون', sd: 'افسانه خاتون' },
  'افسانہ خاتوں': { en: 'Afsana Khatoon', ur: 'افسانہ خاتون', sd: 'افسانه خاتون' },
  'اقراء': { en: 'Iqra', ur: 'اقراء', sd: 'اقراء' },
  'اقصا': { en: 'Aqsa', ur: 'اقصا', sd: 'اقصيٰ' },
  'الاھی بخش': { en: 'Elahi Bakhsh', ur: 'الٰہی بخش', sd: 'الاهي بخش' },
  'ام رابیہ': { en: 'Umme Rabia', ur: 'ام رابیہ', sd: 'ام رابيه' },
  'امان اللہ': { en: 'Amanullah', ur: 'امان اللہ', sd: 'امان الله' },
  'امبرین خاتون': { en: 'Ambreen Khatoon', ur: 'امبرین خاتون', sd: 'امبرين خاتون' },
  'امداداللہ': { en: 'Imdadullah', ur: 'امداداللہ', sd: 'امدادالله' },
  'امہ فرواح': { en: 'Umme Farwah', ur: 'امہ فرواح', sd: 'امه فرواح' },
  'امیر بخش': { en: 'Amir Bakhsh', ur: 'امیر بخش', sd: 'امير بخش' },
  'امیر حمزہ': { en: 'Amir Hamza', ur: 'امیر حمزہ', sd: 'امير حمزه' },
  'انم': { en: 'Anam', ur: 'انم', sd: 'انم' },
  'اومانی': { en: 'Omani', ur: 'اومانی', sd: 'اوماني' },
  'اکبر علی': { en: 'Akbar Ali', ur: 'اکبر علی', sd: 'اڪبر علي' },
  'ایمان': { en: 'Iman', ur: 'ایمان', sd: 'ايمان' },
  'ایمن': { en: 'Aiman', ur: 'ایمن', sd: 'ايمن' },
  'بسمہ': { en: 'Bisma', ur: 'بسمہ', sd: 'بسمه' },
  'بلاول': { en: 'Bilawal', ur: 'بلاول', sd: 'بلاول' },
  'بلکیس خاتون': { en: 'Bilqees Khatoon', ur: 'بلقیس خاتون', sd: 'بلقيس خاتون' },
  'بیبی انمول': { en: 'Bibi Anmol', ur: 'بی بی انمول', sd: 'بيبي انمول' },
  'ثناء اللہ': { en: 'Sanaullah', ur: 'ثناء اللہ', sd: 'ثناء الله' },
  'ثناءاللہ': { en: 'Sanaullah', ur: 'ثناء اللہ', sd: 'ثناء الله' },
  'جمیلہ خاتون': { en: 'Jamila Khatoon', ur: 'جمیلہ خاتون', sd: 'جميله خاتون' },
  'جنید احمد': { en: 'Junaid Ahmed', ur: 'جنید احمد', sd: 'جنيد احمد' },
  'جواد': { en: 'Jawad', ur: 'جواد', sd: 'جواد' },
  'جیئند ولد چھتن ولد جعفر ولد ملوک ولد بخشل': {
    en: 'Jeend s/o Chhatan s/o Jafar s/o Malook s/o Bakhshal',
    ur: 'جیئند ولد چھتن ولد جعفر ولد ملوک ولد بخشل',
    sd: 'جيئند پٽ ڇتن پٽ جعفر پٽ ملوڪ پٽ بخشل',
  },
  'حافظ محمد یعقوب': { en: 'Hafiz Muhammad Yaqoob', ur: 'حافظ محمد یعقوب', sd: 'حافظ محمد يعقوب' },
  'حسنین': { en: 'Hasnain', ur: 'حسنین', sd: 'حسنين' },
  'حسین': { en: 'Hussain', ur: 'حسین', sd: 'حسين' },
  'حفسہ': { en: 'Hafsa', ur: 'حفصہ', sd: 'حفصه' },
  'حفیظہ': { en: 'Hafiza', ur: 'حفیظہ', sd: 'حفيظه' },
  'حماداللہ': { en: 'Hammadullah', ur: 'حماداللہ', sd: 'حمادالله' },
  'حمیرہ': { en: 'Humaira', ur: 'حمیرہ', sd: 'حميره' },
  'حنیفہ': { en: 'Hanifa', ur: 'حنیفہ', sd: 'حنيفه' },
  'حور خاتون': { en: 'Hoor Khatoon', ur: 'حور خاتون', sd: 'حور خاتون' },
  'خالدہ': { en: 'Khalida', ur: 'خالدہ', sd: 'خالده' },
  'خانم خاتون': { en: 'Khanam Khatoon', ur: 'خانم خاتون', sd: 'خانم خاتون' },
  'خاوند ڈنی': { en: 'Khawand Dini', ur: 'خاوند ڈنی', sd: 'خاوند ڏني' },
  'خدا خاتون': { en: 'Khuda Khatoon', ur: 'خدا خاتون', sd: 'خدا خاتون' },
  'خدیت خاتون': { en: 'Khadeeja Khatoon', ur: 'خدیت خاتون', sd: 'خديت خاتون' },
  'خدیجہ الکبرا': { en: 'Khadija-tul-Kubra', ur: 'خدیجہ الکبریٰ', sd: 'خديجه الڪبريٰ' },
  'در محمد': { en: 'Dur Muhammad', ur: 'در محمد', sd: 'در محمد' },
  'درمحمد': { en: 'Dur Muhammad', ur: 'در محمد', sd: 'در محمد' },
  'دعا': { en: 'Dua', ur: 'دعا', sd: 'دعا' },
  'رابیہ خاتون': { en: 'Rabia Khatoon', ur: 'رابیہ خاتون', sd: 'رابيه خاتون' },
  'رحیم بخش': { en: 'Rahim Bakhsh', ur: 'رحیم بخش', sd: 'رحيم بخش' },
  'رحیما خاتون': { en: 'Rahima Khatoon', ur: 'رحیمہ خاتون', sd: 'رحيمه خاتون' },
  'رحیمہ خاتون': { en: 'Rahima Khatoon', ur: 'رحیمہ خاتون', sd: 'رحيمه خاتون' },
  'رخسار خاتون': { en: 'Rukhsar Khatoon', ur: 'رخسار خاتون', sd: 'رخسار خاتون' },
  'رضیہ': { en: 'Razia', ur: 'رضیہ', sd: 'رضيه' },
  'رفیہ': { en: 'Rafia', ur: 'رفیہ', sd: 'رفيه' },
  'رقیعت خاتون': { en: 'Ruqaiya Khatoon', ur: 'رقیعت خاتون', sd: 'رقيت خاتون' },
  'زارا وھاب': { en: 'Zara Wahab', ur: 'زارا وہاب', sd: 'زارا وهاب' },
  'زبیر احمد': { en: 'Zubair Ahmed', ur: 'زبیر احمد', sd: 'زبير احمد' },
  'زبیر احمد ولد بخشل': {
    en: 'Zubair Ahmed s/o Bakhshal',
    ur: 'زبیر احمد ولد بخشل',
    sd: 'زبير احمد پٽ بخشل',
  },
  'زرینا خاتون': { en: 'Zarina Khatoon', ur: 'زرینہ خاتون', sd: 'زرينا خاتون' },
  'زلیخا خاتون': { en: 'Zulekha Khatoon', ur: 'زلیخا خاتون', sd: 'زليخا خاتون' },
  'زوھیب احمد': { en: 'Zohaib Ahmed', ur: 'زوہیب احمد', sd: 'زوهيب احمد' },
  'زید': { en: 'Zaid', ur: 'زید', sd: 'زيد' },
  'سائرہ': { en: 'Saira', ur: 'سائرہ', sd: 'سائره' },
  'ساجدہ': { en: 'Sajida', ur: 'ساجدہ', sd: 'ساجده' },
  'سانیہ': { en: 'Sania', ur: 'سانیہ', sd: 'سانيه' },
  'سبا': { en: 'Saba', ur: 'سبا', sd: 'سبا' },
  'سبحان خاتون': { en: 'Subhan Khatoon', ur: 'سبحان خاتون', sd: 'سبحان خاتون' },
  'سردار خاتون': { en: 'Sardar Khatoon', ur: 'سردار خاتون', sd: 'سردار خاتون' },
  'سریہ': { en: 'Suraiya', ur: 'سریہ', sd: 'سريه' },
  'سعید احمد': { en: 'Saeed Ahmed', ur: 'سعید احمد', sd: 'سعيد احمد' },
  'سلطان احمد': { en: 'Sultan Ahmed', ur: 'سلطان احمد', sd: 'سلطان احمد' },
  'سلما': { en: 'Salma', ur: 'سلمیٰ', sd: 'سلما' },
  'سلما خاتون': { en: 'Salma Khatoon', ur: 'سلمیٰ خاتون', sd: 'سلما خاتون' },
  'سلیم اللّٰہ': { en: 'Saleemullah', ur: 'سلیم اللہ', sd: 'سليم الله' },
  'سمیرا': { en: 'Samira', ur: 'سمیرہ', sd: 'سميرا' },
  'سمینہ خاتون': { en: 'Samina Khatoon', ur: 'سمینہ خاتون', sd: 'سمينه خاتون' },
  'سمیہ': { en: 'Sumaira', ur: 'سمیہ', sd: 'سميه' },
  'سون خاتون': { en: 'Son Khatoon', ur: 'سون خاتون', sd: 'سون خاتون' },
  'سویرہ': { en: 'Sawera', ur: 'سویرہ', sd: 'سويره' },
  'سکندر علی': { en: 'Sikandar Ali', ur: 'سکندر علی', sd: 'سڪندر علي' },
  'سکینہ خاتون': { en: 'Sakina Khatoon', ur: 'سکینہ خاتون', sd: 'سڪينه خاتون' },
  'سگرا خاتون': { en: 'Sughra Khatoon', ur: 'صغریٰ خاتون', sd: 'سگرا خاتون' },
  'شعیب احمد': { en: 'Shoaib Ahmed', ur: 'شعیب احمد', sd: 'شعيب احمد' },
  'شمشاد خاتون': { en: 'Shamshad Khatoon', ur: 'شمشاد خاتون', sd: 'شمشاد خاتون' },
  'شکیلا': { en: 'Shakeela', ur: 'شکیلہ', sd: 'شڪيلا' },
  'صائمہ خاتون': { en: 'Saima Khatoon', ur: 'صائمہ خاتون', sd: 'صائمه خاتون' },
  'صائمہ عرف صنا خاتون': { en: 'Saima alias Sana Khatoon', ur: 'صائمہ عرف ثنا خاتون', sd: 'صائمه عرف ثنا خاتون' },
  'صابرہ': { en: 'Sabira', ur: 'صابرہ', sd: 'صابره' },
  'صاحبہ خاتون': { en: 'Sahiba Khatoon', ur: 'صاحبہ خاتون', sd: 'صاحبه خاتون' },
  'صالحہ خاتون': { en: 'Saliha Khatoon', ur: 'صالحہ خاتون', sd: 'صالحه خاتون' },
  'صامیہ': { en: 'Samia', ur: 'صامیہ', sd: 'صاميه' },
  'صبغت اللہ': { en: 'Sibghatullah', ur: 'صبغت اللہ', sd: 'صبغت الله' },
  'صدرہ': { en: 'Sidra', ur: 'سدرہ', sd: 'سدره' },
  'صدف': { en: 'Sadaf', ur: 'صدف', sd: 'صدف' },
  'صدیقہ خاتون': { en: 'Siddiqa Khatoon', ur: 'صدیقہ خاتون', sd: 'صديقه خاتون' },
  'صفی اللہ': { en: 'Safiullah', ur: 'صفی اللہ', sd: 'صفي الله' },
  'طیبہ': { en: 'Tayyaba', ur: 'طیبہ', sd: 'طيبه' },
  'عادل': { en: 'Adil', ur: 'عادل', sd: 'عادل' },
  'عاطف': { en: 'Atif', ur: 'عاطف', sd: 'عاطف' },
  'عاقب علی': { en: 'Aqib Ali', ur: 'عاقب علی', sd: 'عاقب علي' },
  'عالم خان': { en: 'Alam Khan', ur: 'عالم خان', sd: 'عالم خان' },
  'عالیہ': { en: 'Alia', ur: 'عالیہ', sd: 'عاليه' },
  'عامر': { en: 'Amir', ur: 'عامر', sd: 'عامر' },
  'عبد الباری': { en: 'Abdul Bari', ur: 'عبد الباری', sd: 'عبدالباري' },
  'عبد الجبار': { en: 'Abdul Jabbar', ur: 'عبد الجبار', sd: 'عبدالجبار' },
  'عبد الحفیظ': { en: 'Abdul Hafeez', ur: 'عبد الحفیظ', sd: 'عبدالحفيظ' },
  'عبد الخالق': { en: 'Abdul Khaliq', ur: 'عبد الخالق', sd: 'عبدالخالق' },
  'عبد الرحمٰن': { en: 'Abdul Rehman', ur: 'عبد الرحمٰن', sd: 'عبدالرحمان' },
  'عبد الستار': { en: 'Abdul Sattar', ur: 'عبد الستار', sd: 'عبدالستار' },
  'عبد الغفار': { en: 'Abdul Ghaffar', ur: 'عبد الغفار', sd: 'عبدالغفار' },
  'عبد القادر': { en: 'Abdul Qadir', ur: 'عبد القادر', sd: 'عبدالقادر' },
  'عبد الماجد عرف شارخ علی': { en: 'Abdul Majid alias Shahrukh Ali', ur: 'عبد الماجد عرف شارخ علی', sd: 'عبدالماجد عرف شارخ علي' },
  'عبد الواحد': { en: 'Abdul Wahid', ur: 'عبد الواحد', sd: 'عبدالواحد' },
  'عبد الوھاب': { en: 'Abdul Wahab', ur: 'عبد الوہاب', sd: 'عبدالوهاب' },
  'عبدالاحد': { en: 'Abdul Ahad', ur: 'عبدالاحد', sd: 'عبدالاحد' },
  'عبدالباسط': { en: 'Abdul Basit', ur: 'عبدالباسط', sd: 'عبدالباسط' },
  'عبدالجبار': { en: 'Abdul Jabbar', ur: 'عبدالجبار', sd: 'عبدالجبار' },
  'عبدالخالق': { en: 'Abdul Khaliq', ur: 'عبدالخالق', sd: 'عبدالخالق' },
  'عبدالرئوف': { en: 'Abdul Rauf', ur: 'عبدالرؤف', sd: 'عبدالرئوف' },
  'عبدالرحیم': { en: 'Abdul Rahim', ur: 'عبدالرحیم', sd: 'عبدالرحيم' },
  'عبدالستار': { en: 'Abdul Sattar', ur: 'عبدالستار', sd: 'عبدالستار' },
  'عبدالغفار': { en: 'Abdul Ghaffar', ur: 'عبدالغفار', sd: 'عبدالغفار' },
  'عبدالغفور': { en: 'Abdul Ghafoor', ur: 'عبدالغفور', sd: 'عبدالغفور' },
  'عبدالقیوم': { en: 'Abdul Qayyum', ur: 'عبدالقیوم', sd: 'عبدالقيوم' },
  'عبداللہ': { en: 'Abdullah', ur: 'عبداللہ', sd: 'عبدالله' },
  'عبدالماجد عرف شارک': { en: 'Abdul Majid alias Sharik', ur: 'عبدالماجد عرف شارک', sd: 'عبدالماجد عرف شارڪ' },
  'عبدالواھاب': { en: 'Abdul Wahab', ur: 'عبدالوہاب', sd: 'عبدالوهاب' },
  'عزیر احمد': { en: 'Uzair Ahmed', ur: 'عزیر احمد', sd: 'عزير احمد' },
  'عسرا': { en: 'Usra', ur: 'عسرا', sd: 'عسرا' },
  'عضما': { en: 'Uzma', ur: 'عظمیٰ', sd: 'عظميٰ' },
  'عطاء اللّٰہ': { en: 'Attaullah', ur: 'عطاء اللہ', sd: 'عطاء الله' },
  'عطاء اللہ': { en: 'Attaullah', ur: 'عطاء اللہ', sd: 'عطاء الله' },
  'علی حیدر': { en: 'Ali Haider', ur: 'علی حیدر', sd: 'علي حيدر' },
  'علی شیر': { en: 'Ali Sher', ur: 'علی شیر', sd: 'علي شير' },
  'علی محمد': { en: 'Ali Muhammad', ur: 'علی محمد', sd: 'علي محمد' },
  'علی نوار': { en: 'Ali Nawaz', ur: 'علی نواز', sd: 'علي نواز' },
  'علی نواز': { en: 'Ali Nawaz', ur: 'علی نواز', sd: 'علي نواز' },
  'علیزہ': { en: 'Aliza', ur: 'علیزہ', sd: 'عليزه' },
  'علیشا': { en: 'Alisha', ur: 'علیشا', sd: 'عليشا' },
  'عمر فاروق': { en: 'Umar Farooq', ur: 'عمر فاروق', sd: 'عمر فاروق' },
  'عمراہ خاتون': { en: 'Umra Khatoon', ur: 'عمراہ خاتون', sd: 'عمراه خاتون' },
  'عمیر': { en: 'Umair', ur: 'عمیر', sd: 'عمير' },
  'عنایت اللہ': { en: 'Inayatullah', ur: 'عنایت اللہ', sd: 'عنايت الله' },
  'غلام اللہ': { en: 'Ghulamullah', ur: 'غلام اللہ', sd: 'غلام الله' },
  'غلام رسول': { en: 'Ghulam Rasool', ur: 'غلام رسول', sd: 'غلام رسول' },
  'غلام ضھرا': { en: 'Ghulam Zahra', ur: 'غلام زہرا', sd: 'غلام زهرا' },
  'غلام قادر': { en: 'Ghulam Qadir', ur: 'غلام قادر', sd: 'غلام قادر' },
  'غلام مجتبیٰ': { en: 'Ghulam Mujtaba', ur: 'غلام مجتبیٰ', sd: 'غلام مجتبيٰ' },
  'غلام محمد': { en: 'Ghulam Muhammad', ur: 'غلام محمد', sd: 'غلام محمد' },
  'غلام مرتضیٰ': { en: 'Ghulam Murtaza', ur: 'غلام مرتضیٰ', sd: 'غلام مرتضيٰ' },
  'غلام مصطفی': { en: 'Ghulam Mustafa', ur: 'غلام مصطفیٰ', sd: 'غلام مصطفيٰ' },
  'فراز احمد': { en: 'Faraz Ahmed', ur: 'فراز احمد', sd: 'فراز احمد' },
  'فرحان علی': { en: 'Farhan Ali', ur: 'فرحان علی', sd: 'فرحان علي' },
  'فرحانہ خاتون': { en: 'Farhana Khatoon', ur: 'فرحانہ خاتون', sd: 'فرحانه خاتون' },
  'فردوس خاتون': { en: 'Firdous Khatoon', ur: 'فردوس خاتون', sd: 'فردوس خاتون' },
  'فریہ': { en: 'Faria', ur: 'فریہ', sd: 'فريه' },
  'فقیر غلام قادر': { en: 'Faqeer Ghulam Qadir', ur: 'فقیر غلام قادر', sd: 'فقير غلام قادر' },
  'فلک': { en: 'Falak', ur: 'فلک', sd: 'فلڪ' },
  'فمیدہ خاتون': { en: 'Fehmida Khatoon', ur: 'فہمیدہ خاتون', sd: 'فهميده خاتون' },
  'فھد حسین': { en: 'Fahad Hussain', ur: 'فہد حسین', sd: 'فهد حسين' },
  'قاری در محمد': { en: 'Qari Dur Muhammad', ur: 'قاری در محمد', sd: 'قاري در محمد' },
  'لال خاتون': { en: 'Lal Khatoon', ur: 'لال خاتون', sd: 'لال خاتون' },
  'لطف اللہ': { en: 'Lutfullah', ur: 'لطف اللہ', sd: 'لطف الله' },
  'لیاقت': { en: 'Liaquat', ur: 'لیاقت', sd: 'لياقت' },
  'لیاقت علی': { en: 'Liaquat Ali', ur: 'لیاقت علی', sd: 'لياقت علي' },
  'مائرہ': { en: 'Maira', ur: 'مائرہ', sd: 'مائره' },
  'ماجدہ': { en: 'Majida', ur: 'ماجدہ', sd: 'ماجده' },
  'مجاھد': { en: 'Mujahid', ur: 'مجاہد', sd: 'مجاهد' },
  'مجیب الرحمان': { en: 'Mujeeb-ur-Rehman', ur: 'مجیب الرحمٰن', sd: 'مجيب الرحمان' },
  'محسن علی': { en: 'Mohsin Ali', ur: 'محسن علی', sd: 'محسن علي' },
  'محمد': { en: 'Muhammad', ur: 'محمد', sd: 'محمد' },
  'محمد ابراھیم': { en: 'Muhammad Ibrahim', ur: 'محمد ابراہیم', sd: 'محمد ابراهيم' },
  'محمد ارحم': { en: 'Muhammad Arham', ur: 'محمد ارحم', sd: 'محمد ارحم' },
  'محمد اسامہ': { en: 'Muhammad Osama', ur: 'محمد اسامہ', sd: 'محمد اسامه' },
  'محمد انس': { en: 'Muhammad Anas', ur: 'محمد انس', sd: 'محمد انس' },
  'محمد اویس': { en: 'Muhammad Awais', ur: 'محمد اویس', sd: 'محمد اويس' },
  'محمد ایان': { en: 'Muhammad Ayan', ur: 'محمد ایان', sd: 'محمد ايان' },
  'محمد ایوب': { en: 'Muhammad Ayub', ur: 'محمد ایوب', sd: 'محمد ايوب' },
  'محمد حارث': { en: 'Muhammad Haris', ur: 'محمد حارث', sd: 'محمد حارث' },
  'محمد حذیفہ': { en: 'Muhammad Huzaifa', ur: 'محمد حذیفہ', sd: 'محمد حذيفه' },
  'محمد حسان': { en: 'Muhammad Hassan', ur: 'محمد حسان', sd: 'محمد حسان' },
  'محمد حسن': { en: 'Muhammad Hasan', ur: 'محمد حسن', sd: 'محمد حسن' },
  'محمد حنیف': { en: 'Muhammad Hanif', ur: 'محمد حنیف', sd: 'محمد حنيف' },
  'محمد زین': { en: 'Muhammad Zain', ur: 'محمد زین', sd: 'محمد زين' },
  'محمد صالح': { en: 'Muhammad Saleh', ur: 'محمد صالح', sd: 'محمد صالح' },
  'محمد عالم': { en: 'Muhammad Alam', ur: 'محمد عالم', sd: 'محمد عالم' },
  'محمد عثمان': { en: 'Muhammad Usman', ur: 'محمد عثمان', sd: 'محمد عثمان' },
  'محمد علی': { en: 'Muhammad Ali', ur: 'محمد علی', sd: 'محمد علي' },
  'محمد عمر': { en: 'Muhammad Umar', ur: 'محمد عمر', sd: 'محمد عمر' },
  'محمد عمران': { en: 'Muhammad Imran', ur: 'محمد عمران', sd: 'محمد عمران' },
  'محمد یاسین': { en: 'Muhammad Yaseen', ur: 'محمد یاسین', sd: 'محمد ياسين' },
  'محمد یعقوب': { en: 'Muhammad Yaqoob', ur: 'محمد یعقوب', sd: 'محمد يعقوب' },
  'محمد یوسف': { en: 'Muhammad Yousuf', ur: 'محمد یوسف', sd: 'محمد يوسف' },
  'محمدیعقوب': { en: 'Muhammad Yaqoob', ur: 'محمد یعقوب', sd: 'محمد يعقوب' },
  'مختیار احمد': { en: 'Mukhtiar Ahmed', ur: 'مختیار احمد', sd: 'مختيار احمد' },
  'مختیار علی': { en: 'Mukhtiar Ali', ur: 'مختیار علی', sd: 'مختيار علي' },
  'مریم خاتون': { en: 'Maryam Khatoon', ur: 'مریم خاتون', sd: 'مريم خاتون' },
  'مسبا': { en: 'Misbah', ur: 'مصباح', sd: 'مصباح' },
  'مصباہ': { en: 'Misbah', ur: 'مصباح', sd: 'مصباح' },
  'معاذ احمد': { en: 'Maaz Ahmed', ur: 'معاذ احمد', sd: 'معاذ احمد' },
  'مقدس رانی': { en: 'Muqaddas Rani', ur: 'مقدس رانی', sd: 'مقدس راڻي' },
  'منتھا': { en: 'Muntaha', ur: 'منتہیٰ', sd: 'منتها' },
  'میر': { en: 'Meer', ur: 'میر', sd: 'مير' },
  'میمونہ': { en: 'Maimoona', ur: 'میمونہ', sd: 'ميمونه' },
  'نادیہ خاتون': { en: 'Nadia Khatoon', ur: 'نادیہ خاتون', sd: 'ناديه خاتون' },
  'نبی بخش': { en: 'Nabi Bakhsh', ur: 'نبی بخش', sd: 'نبي بخش' },
  'نثار احمد': { en: 'Nisar Ahmed', ur: 'نثار احمد', sd: 'نثار احمد' },
  'نجمہ': { en: 'Najma', ur: 'نجمہ', sd: 'نجمه' },
  'نذیر خاتون': { en: 'Nazir Khatoon', ur: 'نذیر خاتون', sd: 'نذير خاتون' },
  'نعمت اللہ': { en: 'Naimatullah', ur: 'نعمت اللہ', sd: 'نعمت الله' },
  'نفیسہ': { en: 'Nafeesa', ur: 'نفیسہ', sd: 'نفيسه' },
  'نقشو': { en: 'Naqsho', ur: 'نقشو', sd: 'نقشو' },
  'نور احمد': { en: 'Noor Ahmed', ur: 'نور احمد', sd: 'نور احمد' },
  'نور جان': { en: 'Noor Jaan', ur: 'نور جان', sd: 'نور جان' },
  'نور جھان': { en: 'Noor Jahan', ur: 'نور جہاں', sd: 'نور جهان' },
  'نور حیا': { en: 'Noor Haya', ur: 'نور حیا', sd: 'نور حيا' },
  'نور خاتون': { en: 'Noor Khatoon', ur: 'نور خاتون', sd: 'نور خاتون' },
  'نور محمد': { en: 'Noor Muhammad', ur: 'نور محمد', sd: 'نور محمد' },
  'نوراحمد': { en: 'Noor Ahmed', ur: 'نور احمد', sd: 'نور احمد' },
  'نورنساء': { en: 'Noor-un-Nisa', ur: 'نورنساء', sd: 'نورالنساء' },
  'نوید احمد': { en: 'Naveed Ahmed', ur: 'نوید احمد', sd: 'نويد احمد' },
  'وقار احمد': { en: 'Waqar Ahmed', ur: 'وقار احمد', sd: 'وقار احمد' },
  'پٹاٹ خان': { en: 'Patat Khan', ur: 'پٹاٹ خان', sd: 'پٽاٽ خان' },
  'کائنات': { en: 'Kainat', ur: 'کائنات', sd: 'ڪائنات' },
  'کاشان احمد': { en: 'Kashan Ahmed', ur: 'کاشان احمد', sd: 'ڪاشان احمد' },
  'کاشف علی': { en: 'Kashif Ali', ur: 'کاشف علی', sd: 'ڪاشف علي' },
  'کریمہ خاتون': { en: 'Karima Khatoon', ur: 'کریمہ خاتون', sd: 'ڪريمه خاتون' },
  'کشف': { en: 'Kashaf', ur: 'کشف', sd: 'ڪشف' },
  'کفایت اللہ': { en: 'Kifayatullah', ur: 'کفایت اللہ', sd: 'ڪفايت الله' },
  'کلسوم': { en: 'Kulsoom', ur: 'کلثوم', sd: 'ڪلثوم' },
  'کلیم اللہ': { en: 'Kaleemullah', ur: 'کلیم اللہ', sd: 'ڪليم الله' },
  'گل خاتون': { en: 'Gul Khatoon', ur: 'گل خاتون', sd: 'گل خاتون' },
  'گلبانو': { en: 'Gul Bano', ur: 'گلبانو', sd: 'گلبانو' },
  'گلیستہ': { en: 'Gulista', ur: 'گلیستہ', sd: 'گليسته' },
  'گلیستہ خاتون': { en: 'Gulista Khatoon', ur: 'گلیستہ خاتون', sd: 'گليسته خاتون' },
  'ھاجرہ خاتون': { en: 'Hajra Khatoon', ur: 'ہاجرہ خاتون', sd: 'هاجره خاتون' },
  'ھاجل خاتون': { en: 'Hajal Khatoon', ur: 'ہاجل خاتون', sd: 'هاجل خاتون' },
  'ھدایت اللہ': { en: 'Hidayatullah', ur: 'ہدایت اللہ', sd: 'هدايت الله' },
  'ھنا': { en: 'Hina', ur: 'حنا', sd: 'حنا' },
  'ھنا خاتون': { en: 'Hina Khatoon', ur: 'حنا خاتون', sd: 'حنا خاتون' },
  'یاسمین': { en: 'Yasmeen', ur: 'یاسمین', sd: 'ياسمين' },
};

// Reverse lookup table so English/Sindhi values also map cleanly to all 3 languages
const REVERSE_DICT = new Map<string, TrilingualText>();
for (const [key, entry] of Object.entries(MEMBER_TEXT_DICT)) {
  if (!REVERSE_DICT.has(key.toLowerCase())) REVERSE_DICT.set(key.toLowerCase(), entry);
  if (!REVERSE_DICT.has(entry.en.toLowerCase())) REVERSE_DICT.set(entry.en.toLowerCase(), entry);
  if (!REVERSE_DICT.has(entry.ur.toLowerCase())) REVERSE_DICT.set(entry.ur.toLowerCase(), entry);
  if (!REVERSE_DICT.has(entry.sd.toLowerCase())) REVERSE_DICT.set(entry.sd.toLowerCase(), entry);
}

/**
 * Translate any member field value (name, parent, spouse, village, city,
 * occupation, death/burial place, marital status) into English, Urdu, or Sindhi.
 */
export function translateMemberText(value: string | undefined, lang: LanguageCode): string {
  const raw = (value ?? '').trim();
  if (!raw) return '';
  const direct = MEMBER_TEXT_DICT[raw] || REVERSE_DICT.get(raw.toLowerCase());
  if (direct) return direct[lang];
  return raw;
}

/** Return EN, UR, and SD variants for multilingual search matching. */
export function getMemberSearchVariants(value: string | undefined): string[] {
  const raw = (value ?? '').trim();
  if (!raw) return [];
  const entry = MEMBER_TEXT_DICT[raw] || REVERSE_DICT.get(raw.toLowerCase());
  if (!entry) return [raw];
  return [raw, entry.en, entry.ur, entry.sd];
}

export function translateMemberGender(gender: MemberGender | undefined, lang: LanguageCode): string {
  if (!gender) return '';
  if (gender === 'Male') return lang === 'ur' ? 'مرد' : lang === 'sd' ? 'مرد' : 'Male';
  if (gender === 'Female') return lang === 'ur' ? 'عورت' : lang === 'sd' ? 'عورت' : 'Female';
  return lang === 'ur' ? 'بچے' : lang === 'sd' ? 'ٻار' : 'Kids';
}

export function translateMemberStatus(status: MemberStatus | undefined, lang: LanguageCode): string {
  if (!status) return '';
  if (status === 'Live') return lang === 'ur' ? 'زندہ' : lang === 'sd' ? 'جيئرو' : 'Live';
  return lang === 'ur' ? 'وفات' : lang === 'sd' ? 'وفات' : 'Death';
}

export function translateMaritalStatus(status: MaritalStatus | undefined, lang: LanguageCode): string {
  if (!status) return '';
  if (status === 'Married') return lang === 'ur' ? 'شادی شدہ' : lang === 'sd' ? 'شادي شده' : 'Married';
  if (status === 'Single') return lang === 'ur' ? 'غیر شادی شدہ' : lang === 'sd' ? 'غير شادي شده' : 'Single';
  if (status === 'Widowed') return lang === 'ur' ? 'بیوہ' : lang === 'sd' ? 'بيوه' : 'Widowed';
  return lang === 'ur' ? 'دوسری شادی' : lang === 'sd' ? 'ٻي شادي' : 'Second Marriage';
}

export function formatMemberAge(age: number | null, lang: LanguageCode): string {
  if (age === null) return '';
  if (lang === 'ur') return `${age} سال`;
  if (lang === 'sd') return `${age} سال`;
  return `${age} yrs`;
}

export function getParentPrefix(gender: MemberGender | undefined, lang: LanguageCode): string {
  if (lang === 'ur') return gender === 'Female' ? 'دختر' : 'ولد';
  if (lang === 'sd') return gender === 'Female' ? 'ڌيءُ' : 'پٽ';
  return gender === 'Female' ? 'd/o' : 's/o';
}

export function translateCategoryLabel(categoryId: string, lang: LanguageCode): string {
  const labels: Record<string, TrilingualText> = {
    all: { en: 'All', ur: 'سب', sd: 'سڀ' },
    live: { en: 'Live', ur: 'زندہ', sd: 'جيئرو' },
    death: { en: 'Death', ur: 'وفات', sd: 'وفات' },
    male: { en: 'Male', ur: 'مرد', sd: 'مرد' },
    female: { en: 'Female', ur: 'عورت', sd: 'عورت' },
    married: { en: 'Married', ur: 'شادی شدہ', sd: 'شادي شده' },
    single: { en: 'Single', ur: 'غیر شادی شدہ', sd: 'غير شادي شده' },
    widow: { en: 'Widow', ur: 'بیوہ', sd: 'بيوه' },
    second_marriage: { en: 'Second Marriage', ur: 'دوسری شادی', sd: 'ٻي شادي' },
    red_line: { en: 'Red Line', ur: 'ریڈ لائن', sd: 'ريڊ لائين' },
    no_date: { en: 'No Date', ur: 'تاریخ نہیں', sd: 'تاريخ ناهي' },
    hafiz: { en: 'Hafiz', ur: 'حافظ قرآن', sd: 'حافظ قرآن' },
    alim: { en: 'Alim', ur: 'عالم دین', sd: 'عالم دين' },
    ali_nawaz: { en: 'Goth Ali Nawaz Mahesar', ur: 'گوٹھ علی نواز مھیسر', sd: 'ڳوٺ علي نواز مهيسر' },
    bachal_shah: { en: 'Bachal Shah Miani Sukkur', ur: 'بچل شاہ میانی سکھر', sd: 'بچل شاهه مياڻي سکر' },
    bus_stand: { en: 'Bus Stand Sukkur Mahesar Mohalla', ur: 'بس اسٹینڈ سکھر مہیسر محلہ', sd: 'بس اسٽينڊ سکر مهيسر محلو' },
  };
  return labels[categoryId]?.[lang] || categoryId.replace('_', ' ');
}

export function getMemberInitials(displayName: string): string {
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'M';
  if (parts.length === 1) return Array.from(parts[0]).slice(0, 2).join('').toUpperCase();
  return `${Array.from(parts[0])[0] || ''}${Array.from(parts[1])[0] || ''}`.toUpperCase();
}
