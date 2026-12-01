/** Myanmar year type: 0 = common, 1 = little watat, 2 = big watat. */
export type YearType = 0 | 1 | 2;

/** Era constants used by the watat engine. */
export interface EraInfo {
  /** Era identifier. */
  ei: number;
  /** Watat offset. */
  wo: number;
  /** Number of months used by the era's excess-day rule. */
  nm: number;
  /** Low interval bound: watat when r <= lo. */
  lo: number;
  /** High interval bound: watat when r >= hi. */
  hi: number;
}

/** Weekday index: 0 = Sunday ... 6 = Saturday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Moon phase. */
export type MoonPhase = 'waxing' | 'full' | 'waning' | 'new';

/** Language for display names. */
export type Locale = 'en' | 'my';

/** Chinese zodiac year boundary. */
export type ChineseZodiacBasis = 'gregorian' | 'lichun' | 'myanmar';

/** A name in both supported languages. */
export interface Localized {
  en: string;
  my: string;
}

/** Proleptic Gregorian civil date. */
export interface CivilDate {
  year: number;
  month: number;
  day: number;
}

/**
 * Raw Myanmar calendar parts.
 *
 * `month` is 0..14:
 * 0 = First Waso, 1 = Tagu, 2 = Kason, 3 = Nayon, 4 = Waso,
 * 5 = Wagaung, 6 = Tawthalin, 7 = Thadingyut, 8 = Tazaunghmon,
 * 9 = Nadaw, 10 = Pyatho, 11 = Tabodwe, 12 = Tabaung,
 * 13 = Late Tagu, 14 = Late Kason.
 */
export interface MyanmarParts {
  /** Myanmar year. */
  year: number;
  /** Month 0..14 (see above). */
  month: number;
  /** Day of month, 1..30. */
  day: number;
  /** 0 = common, 1 = little watat, 2 = big watat. */
  yearType: YearType;
  /** Julian Day Number (integer). */
  jdn: number;
}

/** Result of {@link watat}. */
export interface WatatResult {
  /** 1 when the year has an intercalary month. */
  watat: 0 | 1;
  /** Full moon day of (second) Waso as a Julian Day Number. */
  fullMoon: number;
}

/** Year information used by the conversion engine. */
export interface YearInfo {
  /** 0 = common, 1 = little watat, 2 = big watat. */
  yearType: YearType;
  /** First day of Tagu as a Julian Day Number. */
  firstDayOfTagu: number;
  /** Full moon day of (second) Waso as a Julian Day Number. */
  fullMoon: number;
}

/** Thingyan (water festival) information. */
export interface ThingyanResult {
  /** Myanmar year. */
  year: number;
  /** Akyo day (day before Akya). */
  akyo: number;
  /** Akya day. */
  akya: number;
  /** Akyat days between Akya and Atat. */
  akyat: number[];
  /** Atat day. */
  atat: number;
  /** Myanmar New Year day. */
  newYear: number;
  /** Unrounded Atat instant as a Julian Day Number in Myanmar time. */
  atatInstant: number;
}

/** Astrology information for one day. */
export interface AstroInfo {
  /** Boolean astrology flags that are active. */
  flags: string[];
  mahabote: { index: number } & Localized;
  nagahle: { index: number } & Localized;
  nakhat: { index: number } & Localized;
}

/** Holiday category. */
export type HolidayType = 'public' | 'traditional' | 'religious';

/** A deterministic (rule-based) holiday. */
export interface Holiday {
  /** Julian Day Number. */
  jdn: number;
  /** Stable machine key, e.g. `independence`. */
  key: string;
  /** Display names. */
  names: Localized;
  /** Category. */
  type: HolidayType;
  /** Which calendar the rule belongs to. */
  calendar: 'gregorian' | 'myanmar';
  /** Myanmar date of the holiday, when it is a Myanmar-calendar rule. */
  myanmar?: { year: number; month: number; day: number; yearType: YearType };
}

/** Options for the ergonomic `myanmar()` helper. */
export interface MyanmarOptions {
  /** Chinese zodiac year boundary. Defaults to `gregorian`. */
  chineseBasis?: ChineseZodiacBasis;
  /** Wednesday animal: morning elephant or afternoon tuskless elephant. */
  wednesdayHalf?: 'am' | 'pm';
}

/** Input accepted by the ergonomic API. */
export type DateInput =
  | number
  | Date
  | string
  | CivilDate
  | { year: number; month: number; day: number };

/** Fully decoded Myanmar date. */
export interface MyanmarDate {
  jdn: number;
  gregorian: CivilDate;
  myanmar: MyanmarParts;
  year: number;
  month: number;
  day: number;
  yearType: YearType;
  weekday: Weekday;
  weekdayName: Localized;
  monthName: Localized;
  moonPhase: MoonPhase;
  moonPhaseName: Localized;
  fortnightDay: number;
  buddhistEraYear: number;
  watat: boolean;
  bigWatat: boolean;
  thingyan: ThingyanResult;
  mahabote: { index: number } & Localized;
  nagahle: { index: number } & Localized;
  nakhat: { index: number } & Localized;
  astro: string[];
  holidays: Holiday[];
  zodiac: {
    western: { sign: string; signMy: string };
    chinese: { sign: string; signMy: string; index: number };
    myanmarWeekday: { sign: string; signMy: string; index: number };
  };
}
