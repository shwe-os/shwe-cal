import { decodeAstro, astroFlags } from './astro.js';
import {
  WEEKDAY_NAMES,
  MONTH_NAMES,
  MOON_NAMES,
  pickLocale,
} from './constants.js';
import { holidayInfo, holidayKeys } from './holidays.js';
import {
  buddhistEraYear,
  civil,
  fortnightDay,
  j2m,
  jdn,
  moonPhase,
  thingyanForDate,
  weekday,
} from './kernel.js';
import { chineseZodiacAt, myanmarZodiac, westernZodiac } from './zodiac.js';
import type {
  CivilDate,
  DateInput,
  Localized,
  MyanmarDate,
  MyanmarOptions,
} from './types.js';

function isCivilDate(value: unknown): value is CivilDate {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.year === 'number' &&
    typeof candidate.month === 'number' &&
    typeof candidate.day === 'number'
  );
}

/** Convert a supported input to a Julian Day Number. */
export function toJdn(input: DateInput): number {
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) throw new RangeError('JDN must be finite');
    return Math.round(input);
  }
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) throw new RangeError('Invalid Date');
    return jdn(input.getFullYear(), input.getMonth() + 1, input.getDate());
  }
  if (typeof input === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
    if (!match) throw new RangeError('Date string must be YYYY-MM-DD');
    return jdn(Number(match[1]), Number(match[2]), Number(match[3]));
  }
  if (isCivilDate(input)) {
    return jdn(input.year, input.month, input.day);
  }
  throw new TypeError('Unsupported date input');
}

function localized(
  names: readonly (readonly [string, string])[],
  index: number
): Localized {
  const entry = names[index] ?? names[0]!;
  return { en: entry[0], my: entry[1] };
}

/**
 * Decode a date into a fully populated Myanmar calendar object.
 *
 * Numbers are interpreted as Julian Day Numbers, strings as `YYYY-MM-DD`,
 * and `Date` objects by their local civil date.
 */
export function myanmar(
  input: DateInput,
  options: MyanmarOptions = {}
): MyanmarDate {
  const day = toJdn(input);
  const parts = j2m(day);
  const date = civil(day);
  const wd = weekday(day);
  const phase = moonPhase(parts.day, parts.month, parts.yearType);
  const astro = decodeAstro(astroFlags(day));
  const holidays = holidayKeys(day).map((key) => holidayInfo(key, day));

  return {
    jdn: day,
    gregorian: date,
    myanmar: parts,
    year: parts.year,
    month: parts.month,
    day: parts.day,
    yearType: parts.yearType,
    weekday: wd,
    weekdayName: localized(WEEKDAY_NAMES, wd),
    monthName: localized(MONTH_NAMES, parts.month),
    moonPhase: phase,
    moonPhaseName: localizedMaybe(MOON_NAMES, phase),
    fortnightDay: fortnightDay(parts.day),
    buddhistEraYear: buddhistEraYear(parts.year),
    watat: parts.yearType > 0,
    bigWatat: parts.yearType === 2,
    thingyan: thingyanForDate(parts),
    mahabote: astro.mahabote,
    nagahle: astro.nagahle,
    nakhat: astro.nakhat,
    astro: astro.flags,
    holidays,
    zodiac: {
      western: westernZodiac(date.month, date.day),
      chinese: chineseZodiacAt(date, options.chineseBasis ?? 'gregorian'),
      myanmarWeekday: myanmarZodiac(wd, options.wednesdayHalf ?? 'am'),
    },
  };
}

function localizedMaybe(
  names: Readonly<Record<string, readonly [string, string]>>,
  key: string
): Localized {
  const entry = names[key];
  if (!entry) return { en: key, my: key };
  return { en: entry[0], my: entry[1] };
}

export default myanmar;

// Kernel
export {
  assertMyanmarYear,
  buddhistEraYear,
  civil,
  eraOf,
  fortnightDay,
  j2m,
  jdn,
  m2j,
  monthLength,
  moonPhase,
  thingyan,
  thingyanForDate,
  toMmWord,
  unpackMmWord,
  watat,
  weekday,
  yearInfo,
  yearLength,
} from './kernel.js';

// Astrology
export {
  ASTRO_KEYS,
  astroFlags,
  astroMonth,
  astroNames,
  decodeAstro,
  mahabote,
  mahaboteIndex,
  nagahle,
  nagahleIndex,
  nakhat,
  nakhatIndex,
} from './astro.js';
export type { AstroKey } from './astro.js';

// Zodiac
export {
  chineseZodiac,
  chineseZodiacAt,
  myanmarZodiac,
  westernZodiac,
  zodiac,
} from './zodiac.js';
export type { ChineseZodiac, WesternZodiac } from './zodiac.js';

// Holidays
export {
  holidayInfo,
  holidayKeys,
  holidaysOf,
  isHoliday,
  isWeekend,
  isWorkingDay,
} from './holidays.js';

// Formatting
export { format, formatGregorian, formatMyanmar, toBurmeseDigits } from './format.js';

// Types
export type {
  AstroInfo,
  ChineseZodiacBasis,
  CivilDate,
  DateInput,
  Holiday,
  HolidayType,
  Locale,
  Localized,
  MoonPhase,
  MyanmarDate,
  MyanmarOptions,
  MyanmarParts,
  ThingyanResult,
  WatatResult,
  Weekday,
  YearInfo,
  YearType,
} from './types.js';

export { pickLocale };

// Re-export the raw data tables that are useful to consumers.
export {
  CHINESE_ZODIAC,
  MAHABOTE_NAMES,
  MONTH_NAMES,
  NAGAHLE_NAMES,
  NAKHAT_NAMES,
  WEEKDAY_NAMES,
  WESTERN_CUTOFFS,
  WESTERN_SIGNS,
} from './constants.js';
