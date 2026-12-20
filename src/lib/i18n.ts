export type AppLanguage = 'en' | 'ur';

export const translations = {
  en: {
    discoverTitle: "Discover what's happening next.",
    discoverLead: "Find hackathons, meetups, workshops, design gatherings, competitions, events, and festivals across Pakistan - in one calm place.",
    searchPlaceholder: 'Search events, cities, or organizers',
    searchAria: 'Search events',
    filters: 'Filters',
    results: 'results',
    result: 'result',
    noMatchTitle: 'No events match your search',
    noMatchDesc: 'Try adjusting your search or filters.',
    noUpcomingTitle: 'No upcoming events',
    noUpcomingDesc: 'Check back soon for new events.',
    clearAll: 'Clear all',
    tryAgain: 'Try again',
    somethingWrong: 'Something went wrong',
    viewDetails: 'View details',
    backToEvents: 'Back to events',
    eventDetails: 'Event details',
    description: 'Description',
    venue: 'Venue',
    format: 'Format',
    organizer: 'Organizer',
    contact: 'Contact:',
    contactMissing: 'Contact info not provided.',
    register: 'Register',
    visitWebsite: 'Visit website',
    saveEvent: 'Save event',
    saved: 'Saved',
    submitEvent: 'Submit an Event',
    signIn: 'Sign in',
  },
  ur: {
    discoverTitle: 'اگلا کیا ہو رہا ہے، دریافت کریں۔',
    discoverLead: 'پاکستان بھر میں ہیکاتھن، میٹ اپس، ورکشاپس اور ڈیزائن اجتماعات ایک پرسکون جگہ پر تلاش کریں۔',
    searchPlaceholder: 'ایونٹس، شہروں یا منتظمین کو تلاش کریں',
    searchAria: 'ایونٹس تلاش کریں',
    filters: 'فلٹرز',
    results: 'نتائج',
    result: 'نتیجہ',
    noMatchTitle: 'آپ کی تلاش سے کوئی ایونٹ نہیں ملا',
    noMatchDesc: 'اپنی تلاش یا فلٹرز تبدیل کر کے دیکھیں۔',
    noUpcomingTitle: 'کوئی آنے والا ایونٹ نہیں',
    noUpcomingDesc: 'نئے ایونٹس کے لیے جلد دوبارہ دیکھیں۔',
    clearAll: 'سب صاف کریں',
    tryAgain: 'دوبارہ کوشش کریں',
    somethingWrong: 'کچھ غلط ہو گیا',
    viewDetails: 'تفصیلات دیکھیں',
    backToEvents: 'ایونٹس پر واپس',
    eventDetails: 'ایونٹ کی تفصیلات',
    description: 'تفصیل',
    venue: 'مقام',
    format: 'فارمیٹ',
    organizer: 'منتظم',
    contact: 'رابطہ:',
    contactMissing: 'رابطے کی معلومات فراہم نہیں کی گئیں۔',
    register: 'رجسٹر کریں',
    visitWebsite: 'ویب سائٹ دیکھیں',
    saveEvent: 'ایونٹ محفوظ کریں',
    saved: 'محفوظ',
    submitEvent: 'ایونٹ جمع کریں',
    signIn: 'سائن ان',
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

const STORAGE_KEY = 'raunaq.lang';

export function getAppLanguage(): AppLanguage {
  if (typeof localStorage === 'undefined') return 'en';
  const v = localStorage.getItem(STORAGE_KEY);
  return v === 'ur' ? 'ur' : 'en';
}

export function setAppLanguage(lang: AppLanguage) {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang === 'ur' ? 'ur' : 'en';
  document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
}

export function t(key: TranslationKey, lang: AppLanguage = getAppLanguage()): string {
  return translations[lang][key] ?? translations.en[key];
}

export function isUrduText(value: string | null | undefined): boolean {
  if (!value) return false;
  // Arabic script blocks (includes Urdu/Persian characters)
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(value);
}

export function getTextDirection(value: string | null | undefined, declared?: 'auto' | 'ltr' | 'rtl' | null): 'ltr' | 'rtl' {
  if (declared === 'rtl') return 'rtl';
  if (declared === 'ltr') return 'ltr';
  return isUrduText(value) ? 'rtl' : 'ltr';
}

export function getLangAttr(value: string | null | undefined, declared?: 'auto' | 'ltr' | 'rtl' | null): string | undefined {
  const dir = getTextDirection(value, declared);
  return dir === 'rtl' ? 'ur' : undefined;
}
