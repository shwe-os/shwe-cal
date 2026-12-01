import {
  CHINESE_ZODIAC,
  MYANMAR_ZODIAC,
  WESTERN_CUTOFFS,
  WESTERN_SIGNS,
} from './constants.js';
import { j2m, jdn } from './kernel.js';
import type { ChineseZodiacBasis, CivilDate, Weekday } from './types.js';

export interface WesternZodiac {
  sign: string;
  signMy: string;
}

export interface ChineseZodiac extends WesternZodiac {
  index: number;
}

/** Western zodiac sign for a Gregorian month/day. */
export function westernZodiac(month: number, day: number): WesternZodiac {
  if (
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    throw new RangeError('Invalid month or day');
  }

  const entry = WESTERN_CUTOFFS[month - 1]!;
  const index = (entry[0] + (day <= entry[1] ? 0 : 1)) % 12;
  const sign = WESTERN_SIGNS[index]!;
  return { sign: sign[0], signMy: sign[1] };
}

/** Chinese zodiac animal for a Gregorian year. */
export function chineseZodiac(year: number): ChineseZodiac {
  if (!Number.isInteger(year) || year <= 0) {
    throw new RangeError('Year must be a positive integer');
  }
  const index = (((year - 4) % 12) + 12) % 12;
  const entry = CHINESE_ZODIAC[index]!;
  return { sign: entry[0], signMy: entry[1], index };
}

/**
 * Chinese zodiac for a date.
 *
 * `gregorian` changes on 1 January, `lichun` on 4 February,
 * and `myanmar` on Thingyan (Myanmar New Year).
 */
export function chineseZodiacAt(
  date: CivilDate,
  basis: ChineseZodiacBasis = 'gregorian'
): ChineseZodiac {
  let index: number;

  if (basis === 'myanmar') {
    const parts = j2m(jdn(date.year, date.month, date.day));
    index = (((parts.year - 2) % 12) + 12) % 12;
  } else {
    let year = date.year;
    if (basis === 'lichun' && (date.month < 2 || (date.month === 2 && date.day < 4))) {
      year--;
    }
    index = (((year - 4) % 12) + 12) % 12;
  }

  const entry = CHINESE_ZODIAC[index]!;
  return { sign: entry[0], signMy: entry[1], index };
}

/** Myanmar eight-day animal sign (Wednesday can be split into AM/PM). */
export function myanmarZodiac(
  day: Weekday,
  wednesdayHalf: 'am' | 'pm' = 'am'
): ChineseZodiac {
  const index =
    day === 0
      ? 0
      : day === 1
        ? 1
        : day === 2
          ? 2
          : day === 3
            ? wednesdayHalf === 'pm'
              ? 4
              : 3
            : day === 4
              ? 5
              : day === 5
                ? 6
                : 7;

  const entry = MYANMAR_ZODIAC[index]!;
  return { sign: entry[0], signMy: entry[1], index };
}

/** Alias kept for readability in user code. */
export const zodiac = westernZodiac;
