import type { EraInfo, HolidayType, Locale, Localized } from './types.js';

/** Solar year in days (exact rational). */
export const SY = 1577917828 / 4320000;

/** Lunar month in days (exact rational). */
export const LM = 1577917828 / 53433336;

/** Beginning of Myanmar year 0 in Myanmar time. */
export const MO = 1954168.050623;

/** Rotation numerator: SY / LM = 2226389 / 180000. */
export const ROT_A = 2226389;

/** Rotation denominator. */
export const ROT_B = 180000;

/** JDN of 1970-01-01. */
export const JDN_EPOCH = 2440588;

/** Supported Myanmar year range (inclusive). */
export const MIN_MYANMAR_YEAR = 0;
export const MAX_MYANMAR_YEAR = 3000;

/** Full-moon-day exceptions. */
export const FME: Readonly<Record<number, number>> = {
  205: 1,
  246: 1,
  471: 1,
  572: -1,
  651: 1,
  653: 2,
  656: 1,
  672: 1,
  729: 1,
  767: -1,
  813: -1,
  849: -1,
  851: -1,
  854: -1,
  927: -1,
  933: -1,
  936: -1,
  938: -1,
  949: -1,
  952: -1,
  963: -1,
  968: -1,
  1039: -1,
  1120: 1,
  1126: -1,
  1150: 1,
  1172: -1,
  1207: 1,
  1234: 1,
  1261: -1,
  1377: 1,
};

/** Watat-bit exceptions (the year flips). */
export const WTE: readonly number[] = [1201, 1202, 1263, 1264, 1344, 1345];

export const ERA3: EraInfo = { ei: 3, wo: -0.5, nm: 8, lo: 22129, hi: 135741 };
export const ERA2: EraInfo = { ei: 2, wo: -1, nm: 4, lo: 44259, hi: 157871 };
export const ERA13: EraInfo = { ei: 1.3, wo: -0.85, nm: -1, lo: 0, hi: 0 };
export const ERA12: EraInfo = { ei: 1.2, wo: -1.1, nm: -1, lo: 0, hi: 0 };
export const ERA11: EraInfo = { ei: 1.1, wo: -1.1, nm: -1, lo: 0, hi: 0 };

/** Convert a `[en, my]` tuple to an object. */
export function loc(pair: readonly [string, string]): Localized {
  return { en: pair[0], my: pair[1] };
}

/** Month names, indexed by the raw month number 0..14. */
export const MONTH_NAMES: readonly (readonly [string, string])[] = [
  ['First Waso', 'ပထမဝါဆို'],
  ['Tagu', 'တန်ခူး'],
  ['Kason', 'ကဆုန်'],
  ['Nayon', 'နယုန်'],
  ['Waso', 'ဝါဆို'],
  ['Wagaung', 'ဝါခေါင်'],
  ['Tawthalin', 'တော်သလင်း'],
  ['Thadingyut', 'သီတင်းကျွတ်'],
  ['Tazaungmon', 'တန်ဆောင်မုန်း'],
  ['Nadaw', 'နတ်တော်'],
  ['Pyatho', 'ပြာသို'],
  ['Tabodwe', 'တပို့တွဲ'],
  ['Tabaung', 'တပေါင်း'],
  ['Late Tagu', 'နှောင်းတန်ခူး'],
  ['Late Kason', 'နှောင်းကဆုန်'],
];

/** Weekday names, indexed 0 = Sunday. */
export const WEEKDAY_NAMES: readonly (readonly [string, string])[] = [
  ['Sunday', 'တနင်္ဂနွေ'],
  ['Monday', 'တနင်္လာ'],
  ['Tuesday', 'အင်္ဂါ'],
  ['Wednesday', 'ဗုဒ္ဓဟူး'],
  ['Thursday', 'ကြာသပတေး'],
  ['Friday', 'သောကြာ'],
  ['Saturday', 'စနေ'],
];

/** Moon-phase names. */
export const MOON_NAMES: Readonly<Record<string, readonly [string, string]>> = {
  waxing: ['Waxing', 'လဆန်း'],
  full: ['Full Moon', 'လပြည့်'],
  waning: ['Waning', 'လဆုတ်'],
  new: ['New Moon', 'လကွယ်'],
};

/** Astrology flag names in bit order. */
export const ASTRO_NAMES: readonly (readonly [string, string])[] = [
  ['Yatyaza', 'ရက်ရာဇာ'],
  ['Pyathada', 'ပြဿဒါး'],
  ['Afternoon Pyathada', 'နေ့လယ်လွန် ပြဿဒါး'],
  ['Sabbath', 'ဥပုသ်'],
  ['Sabbath Eve', 'အဖိတ်'],
  ['Thamanyo', 'သမားညို'],
  ['Ameyeittasote', 'အမြိတ္တစိုး'],
  ['Warameittugyi', 'ဝါရမိတ္တုကြီး'],
  ['Warameittunge', 'ဝါရမိတ္တုငယ်'],
  ['Yatpote', 'ရက်ပုပ်'],
  ['Thamaphyu', 'သမားဖြူ'],
  ['Nagapor', 'နဂါးပေါ်'],
  ['Yatyotema', 'ရက်ယုတ်မာ'],
  ['Mahayatkyan', 'မဟာရက်ကြမ်း'],
  ['Shanyat', 'ရှမ်းရက်'],
];

export const MAHABOTE_NAMES: readonly (readonly [string, string])[] = [
  ['Binga', 'ဘင်္ဂ'],
  ['Atun', 'အထွန်း'],
  ['Yaza', 'ရာဇ'],
  ['Adipati', 'အဓိပတိ'],
  ['Marana', 'မရဏ'],
  ['Thike', 'သိုက်'],
  ['Puti', 'ပုတိ'],
];

export const NAGAHLE_NAMES: readonly (readonly [string, string])[] = [
  ['West', 'အနောက်'],
  ['North', 'မြောက်'],
  ['East', 'အရှေ့'],
  ['South', 'တောင်'],
];

export const NAKHAT_NAMES: readonly (readonly [string, string])[] = [
  ['Ogre', 'ဘီလူး'],
  ['Elf', 'နတ်'],
  ['Human', 'လူ'],
];

/** Western zodiac signs in zodiac order: Aries .. Pisces. */
export const WESTERN_SIGNS: readonly (readonly [string, string])[] = [
  ['Aries', 'မိဿ'],
  ['Taurus', 'ပြိဿ'],
  ['Gemini', 'မေထုန်'],
  ['Cancer', 'ကရကဋ်'],
  ['Leo', 'သိဟ်'],
  ['Virgo', 'ကန်'],
  ['Libra', 'တူ'],
  ['Scorpio', 'ဗြိစ္ဆာ'],
  ['Sagittarius', 'ဓနု'],
  ['Capricorn', 'မကာရ'],
  ['Aquarius', 'ကုံ'],
  ['Pisces', 'မိန်'],
];

/** Per Gregorian month: [early sign index, last day of early sign]. */
export const WESTERN_CUTOFFS: readonly (readonly [number, number])[] = [
  [9, 19],
  [10, 18],
  [11, 20],
  [0, 19],
  [1, 20],
  [2, 20],
  [3, 22],
  [4, 22],
  [5, 22],
  [6, 22],
  [7, 21],
  [8, 21],
];

export const CHINESE_ZODIAC: readonly (readonly [string, string])[] = [
  ['Rat', 'ကြွက်'],
  ['Ox', 'နွား'],
  ['Tiger', 'ကျား'],
  ['Rabbit', 'ယုန်'],
  ['Dragon', 'နဂါး'],
  ['Snake', 'မြွေ'],
  ['Horse', 'မြင်း'],
  ['Goat', 'ဆိတ်'],
  ['Monkey', 'မျောက်'],
  ['Rooster', 'ကြက်'],
  ['Dog', 'ခွေး'],
  ['Pig', 'ဝက်'],
];

/** Eight-day Myanmar animal signs; Wednesday is split into AM and PM. */
export const MYANMAR_ZODIAC: readonly (readonly [string, string])[] = [
  ['Garuda', 'ဂဠုန်'],
  ['Tiger', 'ကျား'],
  ['Lion', 'ခြင်္သေ့'],
  ['Elephant', 'ဆင်'],
  ['Tuskless Elephant', 'ပြောင်'],
  ['Rat', 'ကြွက်'],
  ['Guinea Pig', 'ပူး'],
  ['Dragon', 'နဂါး'],
];

export interface GregorianHolidayRule {
  key: string;
  month: number;
  day: number;
  minYear: number;
}

export interface MyanmarHolidayRule {
  key: string;
  month: number;
  day: number;
  minMyanmarYear?: number;
}

export const GREGORIAN_HOLIDAYS: readonly GregorianHolidayRule[] = [
  { key: 'newYear', month: 1, day: 1, minYear: 2018 },
  { key: 'independence', month: 1, day: 4, minYear: 1948 },
  { key: 'union', month: 2, day: 12, minYear: 1947 },
  { key: 'peasants', month: 3, day: 2, minYear: 1958 },
  { key: 'resistance', month: 3, day: 27, minYear: 1945 },
  { key: 'labour', month: 5, day: 1, minYear: 1923 },
  { key: 'martyrs', month: 7, day: 19, minYear: 1947 },
  { key: 'christmas', month: 12, day: 25, minYear: 1752 },
];

export const MYANMAR_HOLIDAYS: readonly MyanmarHolidayRule[] = [
  { key: 'buddha', month: 2, day: 15 },
  { key: 'lentStart', month: 4, day: 15 },
  { key: 'lentEnd', month: 7, day: 15 },
  { key: 'tazaungdaing', month: 8, day: 15 },
  { key: 'national', month: 8, day: 25, minMyanmarYear: 1282 },
  { key: 'karenNewYear', month: 10, day: 1 },
  { key: 'tabaung', month: 12, day: 15 },
];

export interface HolidayMeta {
  names: readonly [string, string];
  type: HolidayType;
  calendar: 'gregorian' | 'myanmar';
}

export const HOLIDAY_META: Readonly<Record<string, HolidayMeta>> = {
  newYear: { names: ["New Year's Day", 'နှစ်သစ်ကူးနေ့'], type: 'public', calendar: 'gregorian' },
  independence: { names: ['Independence Day', 'လွတ်လပ်ရေးနေ့'], type: 'public', calendar: 'gregorian' },
  union: { names: ['Union Day', 'ပြည်ထောင်စုနေ့'], type: 'public', calendar: 'gregorian' },
  peasants: { names: ["Peasants' Day", 'တောင်သူလယ်သမားနေ့'], type: 'public', calendar: 'gregorian' },
  resistance: { names: ['Resistance Day', 'တော်လှန်ရေးနေ့'], type: 'public', calendar: 'gregorian' },
  labour: { names: ['Labour Day', 'အလုပ်သမားနေ့'], type: 'public', calendar: 'gregorian' },
  martyrs: { names: ["Martyrs' Day", 'အာဇာနည်နေ့'], type: 'public', calendar: 'gregorian' },
  christmas: { names: ['Christmas Day', 'ခရစ္စမတ်နေ့'], type: 'public', calendar: 'gregorian' },
  buddha: { names: ['Buddha Day', 'ကဆုန်လပြည့်ဗုဒ္ဓနေ့'], type: 'religious', calendar: 'myanmar' },
  lentStart: { names: ['Start of Buddhist Lent', 'ဝါဆိုလပြည့်နေ့'], type: 'religious', calendar: 'myanmar' },
  lentEnd: { names: ['End of Buddhist Lent', 'သီတင်းကျွတ်လပြည့်နေ့'], type: 'religious', calendar: 'myanmar' },
  tazaungdaing: { names: ['Tazaungdaing', 'တန်ဆောင်တိုင်ပွဲတော်'], type: 'traditional', calendar: 'myanmar' },
  national: { names: ['National Day', 'အမျိုးသားနေ့'], type: 'public', calendar: 'myanmar' },
  karenNewYear: { names: ["Karen New Year's Day", 'ကရင်နှစ်သစ်ကူးနေ့'], type: 'public', calendar: 'myanmar' },
  tabaung: { names: ['Tabaung Pwe', 'တပေါင်းလပြည့်ပွဲတော်'], type: 'traditional', calendar: 'myanmar' },
  thingyanAkyo: { names: ['Thingyan Akyo', 'သင်္ကြန် အကျော်'], type: 'traditional', calendar: 'myanmar' },
  thingyanAkya: { names: ['Thingyan Akya', 'သင်္ကြန် အကျ'], type: 'traditional', calendar: 'myanmar' },
  thingyanAkyat: { names: ['Thingyan Akyat', 'သင်္ကြန် အကြတ်'], type: 'traditional', calendar: 'myanmar' },
  thingyanAtat: { names: ['Thingyan Atat', 'သင်္ကြန် အတက်'], type: 'public', calendar: 'myanmar' },
  myanmarNewYear: { names: ["Myanmar New Year's Day", 'မြန်မာနှစ်ဆန်းတစ်ရက်'], type: 'public', calendar: 'myanmar' },
};

/** Buddhist Era offset used for the display year. */
export const BUDDHIST_ERA_OFFSET = 1182;

/** Return a localized display name from a tuple. */
export function pickLocale(pair: readonly [string, string], locale: Locale): string {
  return locale === 'my' ? pair[1] : pair[0];
}
