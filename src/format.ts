import {
  MONTH_NAMES,
  MOON_NAMES,
  WEEKDAY_NAMES,
  pickLocale,
} from './constants.js';
import {
  buddhistEraYear,
  civil,
  fortnightDay,
  j2m,
  moonPhase,
  weekday,
} from './kernel.js';
import type { Locale } from './types.js';

const GREGORIAN_MONTHS: readonly (readonly [string, string])[] = [
  ['January', 'ဇန်နဝါရီ'],
  ['February', 'ဖေဖော်ဝါရီ'],
  ['March', 'မတ်'],
  ['April', 'ဧပြီ'],
  ['May', 'မေ'],
  ['June', 'ဇွန်'],
  ['July', 'ဇူလိုင်'],
  ['August', 'ဩဂုတ်'],
  ['September', 'စက်တင်ဘာ'],
  ['October', 'အောက်တိုဘာ'],
  ['November', 'နိုဝင်ဘာ'],
  ['December', 'ဒီဇင်ဘာ'],
];

const BURMESE_DIGITS = ['၀', '၁', '၂', '၃', '၄', '၅', '၆', '၇', '၈', '၉'] as const;

/** Convert ASCII digits in a string to Burmese digits. */
export function toBurmeseDigits(value: string): string {
  return value.replace(/[0-9]/g, (digit) => BURMESE_DIGITS[Number(digit)] ?? digit);
}

function pad(value: number, width: number): string {
  return String(value).padStart(width, '0');
}

/** Format a Myanmar date from a Julian Day Number. */
export function formatMyanmar(
  jdnValue: number,
  pattern = 'yyyy M P f',
  locale: Locale = 'en'
): string {
  const parts = j2m(jdnValue);
  const phase = moonPhase(parts.day, parts.month, parts.yearType);
  const weekdayName = WEEKDAY_NAMES[weekday(jdnValue)]!;
  const monthName = MONTH_NAMES[parts.month]!;
  const phaseName = MOON_NAMES[phase]!;
  const fortnight = fortnightDay(parts.day);

  const tokens: Record<string, string> = {
    yyyy: pad(parts.year, 4),
    yy: pad(parts.year % 100, 2),
    y: String(parts.year),
    M: pickLocale(monthName, locale),
    P: pickLocale(phaseName, locale),
    ff: pad(fortnight, 2),
    f: String(fortnight),
    dd: pad(parts.day, 2),
    d: String(parts.day),
    E: pickLocale(weekdayName, locale),
    B: String(buddhistEraYear(parts.year)),
    m: String(parts.month),
  };

  const result = pattern.replace(
    /yyyy|yy|ff|dd|M|P|f|d|E|B|y/g,
    (token) => tokens[token] ?? token
  );
  return locale === 'my' ? toBurmeseDigits(result) : result;
}

/** Format a Gregorian date from a Julian Day Number. */
export function formatGregorian(
  jdnValue: number,
  pattern = 'YYYY-MM-DD',
  locale: Locale = 'en'
): string {
  const date = civil(jdnValue);
  const weekdayName = WEEKDAY_NAMES[weekday(jdnValue)]!;
  const monthName = GREGORIAN_MONTHS[date.month - 1]!;

  const tokens: Record<string, string> = {
    YYYY: pad(date.year, 4),
    YY: pad(date.year % 100, 2),
    MMMM: pickLocale(monthName, locale),
    MMM: pickLocale(monthName, locale).slice(0, 3),
    MM: pad(date.month, 2),
    M: String(date.month),
    DD: pad(date.day, 2),
    D: String(date.day),
    E: pickLocale(weekdayName, locale),
  };

  const result = pattern.replace(
    /YYYY|YY|MMMM|MMM|MM|M|DD|D|E/g,
    (token) => tokens[token] ?? token
  );
  return locale === 'my' ? toBurmeseDigits(result) : result;
}

/** Format a Myanmar date (default entry point). */
export function format(
  jdnValue: number,
  pattern = 'yyyy M P f',
  locale: Locale = 'en'
): string {
  return formatMyanmar(jdnValue, pattern, locale);
}
