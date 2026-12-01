import {
  ASTRO_NAMES,
  MAHABOTE_NAMES,
  NAGAHLE_NAMES,
  NAKHAT_NAMES,
  loc,
} from './constants.js';
import { fortnightDay, j2m, monthLength, weekday } from './kernel.js';
import type { AstroInfo, Localized, Weekday } from './types.js';

/** Stable keys for the 15 boolean astrology flags, in bit order. */
export const ASTRO_KEYS = [
  'yatyaza',
  'pyathada',
  'afternoonPyathada',
  'sabbath',
  'sabbathEve',
  'thamanyo',
  'ameyeittasote',
  'warameittugyi',
  'warameittunge',
  'yatpote',
  'thamaphyu',
  'nagapor',
  'yatyotema',
  'mahayatkyan',
  'shanyat',
] as const;

export type AstroKey = (typeof ASTRO_KEYS)[number];

/** Normalize a raw month for astrology: First Waso -> Waso, late -> early. */
export function astroMonth(month: number): number {
  if (month >= 13) return month - 12;
  if (month <= 0) return 4;
  return month;
}

/** Mahabote index for a Myanmar year and weekday (0 = Sunday). */
export function mahaboteIndex(year: number, day: Weekday): number {
  const saturdayWeekday = (day + 1) % 7;
  return (((year - saturdayWeekday) % 7) + 7) % 7;
}

/** Nagahle direction index for a month. */
export function nagahleIndex(month: number): number {
  return Math.floor((astroMonth(month) % 12) / 3);
}

/** Nakhat index for a Myanmar year. */
export function nakhatIndex(year: number): number {
  return ((year % 3) + 3) % 3;
}

/**
 * Compute the 32-bit astrology word for a Julian Day Number.
 *
 * bits 0..14  boolean flags (see {@link ASTRO_KEYS})
 * bits 15..17 mahabote (0..6)
 * bits 18..19 nagahle (0..3)
 * bits 20..21 nakhat (0..2)
 * bits 22..31 reserved
 */
export function astroFlags(jdnValue: number): number {
  const parts = j2m(jdnValue);
  const wd = weekday(jdnValue);
  const saturdayWeekday = (wd + 1) % 7;
  const month = astroMonth(parts.month);
  const mf = fortnightDay(parts.day);
  const length = monthLength(parts.month, parts.yearType);
  const m1 = month % 4;

  let flags = 0;

  const wd1 = Math.floor(m1 / 2) + 4;
  const wd2 = (1 - Math.floor(m1 / 2) + (m1 % 2)) * (1 + 2 * (m1 % 2));
  if (saturdayWeekday === wd1 || saturdayWeekday === wd2) flags |= 1 << 0;

  const pyathada = [1, 3, 3, 0, 2, 1, 2] as const;
  if (m1 === pyathada[saturdayWeekday]) {
    flags |= 1 << 1;
  } else if (m1 === 0 && saturdayWeekday === 4) {
    flags |= 1 << 2;
  }

  const sabbath =
    parts.day === 8 || parts.day === 15 || parts.day === 23 || parts.day === length
      ? 1
      : parts.day === 7 ||
          parts.day === 14 ||
          parts.day === 22 ||
          parts.day === length - 1
        ? 2
        : 0;
  if (sabbath === 1) flags |= 1 << 3;
  else if (sabbath === 2) flags |= 1 << 4;

  const m1t = month - 1 - Math.floor(month / 9);
  const wd1t = (m1t * 2 - Math.floor(m1t / 8)) % 7;
  const wd2t = (saturdayWeekday + 7 - wd1t) % 7;
  if (wd2t <= 1) flags |= 1 << 5;

  const amyeitta = [5, 8, 3, 7, 2, 4, 1] as const;
  if (mf === amyeitta[saturdayWeekday]) flags |= 1 << 6;

  const warameittugyi = [7, 1, 4, 8, 9, 6, 3] as const;
  if (mf === warameittugyi[saturdayWeekday]) flags |= 1 << 7;

  const wn = (saturdayWeekday + 6) % 7;
  if (12 - mf === wn) flags |= 1 << 8;

  const yatpote = [8, 1, 4, 6, 9, 8, 7] as const;
  if (mf === yatpote[saturdayWeekday]) flags |= 1 << 9;

  const thamaphyuA = [1, 2, 6, 6, 5, 6, 7] as const;
  const thamaphyuB = [0, 1, 0, 0, 0, 3, 3] as const;
  if (
    mf === thamaphyuA[saturdayWeekday] ||
    mf === thamaphyuB[saturdayWeekday] ||
    (mf === 4 && saturdayWeekday === 5)
  ) {
    flags |= 1 << 10;
  }

  const nagaporA = [26, 21, 2, 10, 18, 2, 21] as const;
  const nagaporB = [17, 19, 1, 0, 9, 0, 0] as const;
  if (
    parts.day === nagaporA[saturdayWeekday] ||
    parts.day === nagaporB[saturdayWeekday] ||
    (parts.day === 2 && saturdayWeekday === 1) ||
    ((parts.day === 12 || parts.day === 4 || parts.day === 18) &&
      saturdayWeekday === 2)
  ) {
    flags |= 1 << 11;
  }

  const yatyotemaMonth = month % 2 ? month : (month + 9) % 12;
  const yatyotemaDay = ((yatyotemaMonth + 4) % 12) + 1;
  if (mf === yatyotemaDay) flags |= 1 << 12;

  const mahayatkyanDay = ((Math.floor((month % 12) / 2) + 4) % 6) + 1;
  if (mf === mahayatkyanDay) flags |= 1 << 13;

  const shanyat = [8, 8, 2, 2, 9, 3, 3, 5, 1, 4, 7, 4] as const;
  if (mf === shanyat[month - 1]) flags |= 1 << 14;

  flags |= (mahaboteIndex(parts.year, wd) & 7) << 15;
  flags |= (nagahleIndex(parts.month) & 3) << 18;
  flags |= (nakhatIndex(parts.year) & 3) << 20;

  return flags;
}

/** Decode an astrology word into names and active flags. */
export function decodeAstro(flags: number): AstroInfo {
  const active: string[] = [];
  for (let i = 0; i < ASTRO_KEYS.length; i++) {
    if (flags & (1 << i)) active.push(ASTRO_KEYS[i] as string);
  }

  const mahabote = (flags >>> 15) & 7;
  const nagahle = (flags >>> 18) & 3;
  const nakhat = (flags >>> 20) & 3;

  return {
    flags: active,
    mahabote: { index: mahabote, ...loc(MAHABOTE_NAMES[mahabote] ?? MAHABOTE_NAMES[0]!) },
    nagahle: { index: nagahle, ...loc(NAGAHLE_NAMES[nagahle] ?? NAGAHLE_NAMES[0]!) },
    nakhat: { index: nakhat, ...loc(NAKHAT_NAMES[nakhat] ?? NAKHAT_NAMES[0]!) },
  };
}

/** Human-readable Mahabote sign. */
export function mahabote(year: number, day: Weekday): { index: number } & Localized {
  const index = mahaboteIndex(year, day);
  return { index, ...loc(MAHABOTE_NAMES[index]!) };
}

/** Human-readable Nagahle direction. */
export function nagahle(month: number): { index: number } & Localized {
  const index = nagahleIndex(month);
  return { index, ...loc(NAGAHLE_NAMES[index]!) };
}

/** Human-readable Nakhat. */
export function nakhat(year: number): { index: number } & Localized {
  const index = nakhatIndex(year);
  return { index, ...loc(NAKHAT_NAMES[index]!) };
}

/** Names for all astrology flags, in bit order. */
export function astroNames(): readonly (readonly [string, string])[] {
  return ASTRO_NAMES;
}
