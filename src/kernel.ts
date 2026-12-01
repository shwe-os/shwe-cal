import {
  ERA11,
  ERA12,
  ERA13,
  ERA2,
  ERA3,
  FME,
  JDN_EPOCH,
  LM,
  MAX_MYANMAR_YEAR,
  MIN_MYANMAR_YEAR,
  MO,
  ROT_A,
  ROT_B,
  SY,
  WTE,
} from './constants.js';
import type {
  CivilDate,
  EraInfo,
  MoonPhase,
  MyanmarParts,
  ThingyanResult,
  WatatResult,
  Weekday,
  YearInfo,
  YearType,
} from './types.js';

function assertInteger(value: number, name: string): void {
  if (!Number.isInteger(value)) {
    throw new RangeError(`${name} must be an integer`);
  }
}

export function assertMyanmarYear(year: number): void {
  assertInteger(year, 'Myanmar year');
  if (year < MIN_MYANMAR_YEAR || year > MAX_MYANMAR_YEAR) {
    throw new RangeError(
      `Myanmar year must be between ${MIN_MYANMAR_YEAR} and ${MAX_MYANMAR_YEAR}`
    );
  }
}

/** Return the era constants for a Myanmar year. */
export function eraOf(year: number): EraInfo {
  if (year >= 1312) return ERA3;
  if (year >= 1217) return ERA2;
  if (year >= 1100) return ERA13;
  if (year >= 798) return ERA12;
  return ERA11;
}

/**
 * Check whether a Myanmar year has an intercalary month (watat).
 *
 * The modern eras reduce to a rotation on 180000 states:
 * `r = 2226389 * (year + 3739) mod 180000`.
 * A year is watat when `r` falls inside the era's interval.
 */
export function watat(year: number): WatatResult {
  const era = eraOf(year);
  const offset = era.wo + (FME[year] ?? 0);

  let r = (ROT_A * (year + 3739)) % ROT_B;
  if (r < 0) r += ROT_B;

  let excess = (LM * r) / ROT_B;
  const threshold = (SY / 12 - LM) * (12 - era.nm);
  if (excess < threshold) excess += LM;

  const fullMoon = Math.round(SY * year + MO - excess + 4.5 * LM + offset);

  let isWatat: 0 | 1;
  if (era.ei < 2) {
    let residue = (year * 7 + 2) % 19;
    if (residue < 0) residue += 19;
    isWatat = residue >= 12 ? 1 : 0;
  } else {
    isWatat = r <= era.lo || r >= era.hi ? 1 : 0;
  }

  if (WTE.includes(year)) {
    isWatat = (isWatat ^ 1) as 0 | 1;
  }

  return { watat: isWatat, fullMoon };
}

/** Length of a Myanmar year in days. */
export function yearLength(yearType: YearType): number {
  return 354 + (yearType ? 30 : 0) + (yearType === 2 ? 1 : 0);
}

/** Length of a Myanmar month in days. */
export function monthLength(month: number, yearType: YearType): number {
  const m = month >= 13 ? month - 12 : month;
  if (m === 0) {
    if (!yearType) {
      throw new RangeError('First Waso only exists in a watat year');
    }
    return 30;
  }
  if (m < 1 || m > 12) {
    throw new RangeError('Month must be between 0 and 14');
  }
  return 30 - (m % 2) + (m === 3 && yearType === 2 ? 1 : 0);
}

/** Return year type, first day of Tagu and Waso full moon. */
export function yearInfo(year: number): YearInfo {
  const current = watat(year);
  let back = 1;
  let previous = watat(year - back);
  while (previous.watat === 0 && back < 3) {
    back++;
    previous = watat(year - back);
  }

  let yearType = current.watat as YearType;
  let fullMoon = current.fullMoon;

  if (yearType) {
    let difference = (current.fullMoon - previous.fullMoon) % 354;
    if (difference < 0) difference += 354;
    yearType = Math.min(2, Math.floor(difference / 31) + 1) as YearType;
  } else {
    fullMoon = previous.fullMoon + 354 * back;
  }

  return {
    yearType,
    firstDayOfTagu: previous.fullMoon + 354 * back - 102,
    fullMoon,
  };
}

/** Convert a Myanmar date to a Julian Day Number. */
export function m2j(year: number, month: number, day: number): number {
  assertMyanmarYear(year);
  assertInteger(month, 'Month');
  assertInteger(day, 'Day');

  const info = yearInfo(year);
  const kind = info.yearType;
  const late = month >= 13 ? 1 : 0;
  const m = late ? month - 12 : month;

  if (m < 0 || m > 12) {
    throw new RangeError('Month must be between 0 and 14');
  }
  if (m === 0 && !kind) {
    throw new RangeError('First Waso only exists in a watat year');
  }

  const length = monthLength(month, kind);
  if (day < 1 || day > length) {
    throw new RangeError(`Day must be between 1 and ${length}`);
  }

  const k = m === 0 ? 3 : m - 1;
  let offset =
    29 * k +
    Math.floor(k / 2) +
    (k >= 3 && kind === 2 ? 1 : 0) +
    (kind > 0 && m > 3 ? 30 : 0);

  if (late) offset += yearLength(kind);

  return info.firstDayOfTagu + offset + day - 1;
}

/** Convert a Julian Day Number to a Myanmar date. */
export function j2m(jdn: number): MyanmarParts {
  const value = Math.round(jdn);
  const year = Math.floor((value - 0.5 - MO) / SY);
  assertMyanmarYear(year);

  const info = yearInfo(year);
  const kind = info.yearType;
  let dayOfYear = value - info.firstDayOfTagu + 1;

  if (dayOfYear <= 0) {
    throw new RangeError('Date falls outside the supported Myanmar year');
  }

  const length = yearLength(kind);
  const late = Math.floor((dayOfYear - 1) / length);
  dayOfYear -= late * length;

  let month = -1;
  let day = 0;
  let left = dayOfYear;

  for (let m = 1; m <= 12; m++) {
    if (m === 4 && kind) {
      if (left <= 30) {
        month = 0;
        day = left;
        break;
      }
      left -= 30;
    }
    const monthDays = 30 - (m % 2) + (m === 3 && kind === 2 ? 1 : 0);
    if (left <= monthDays) {
      month = m;
      day = left;
      break;
    }
    left -= monthDays;
  }

  if (month < 0) {
    throw new RangeError('Unable to resolve Myanmar month');
  }

  if (late) month += 12;

  return { year, month, day, yearType: kind, jdn: value };
}

/** Convert a proleptic Gregorian date to a Julian Day Number. */
export function jdn(year: number, month: number, day: number): number {
  assertInteger(year, 'Year');
  assertInteger(month, 'Month');
  assertInteger(day, 'Day');
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new RangeError('Invalid Gregorian date');
  }
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const maxDay =
    month === 2
      ? leap
        ? 29
        : 28
      : [4, 6, 9, 11].includes(month)
        ? 30
        : 31;
  if (day > maxDay) {
    throw new RangeError('Invalid Gregorian date');
  }

  const y = year - (month <= 2 ? 1 : 0);
  const era = Math.floor(y / 400);
  const yearOfEra = y - era * 400;
  const monthPrime = month + (month > 2 ? -3 : 9);
  const dayOfYear = Math.floor((153 * monthPrime + 2) / 5) + day - 1;
  const dayOfEra =
    yearOfEra * 365 +
    Math.floor(yearOfEra / 4) -
    Math.floor(yearOfEra / 100) +
    dayOfYear;

  return era * 146097 + dayOfEra - 719468 + JDN_EPOCH;
}

/** Convert a Julian Day Number to a proleptic Gregorian date. */
export function civil(jdnValue: number): CivilDate {
  const z = Math.round(jdnValue) - JDN_EPOCH + 719468;
  const era = Math.floor(z / 146097);
  const dayOfEra = z - era * 146097;
  const yearOfEra = Math.floor(
    (dayOfEra -
      Math.floor(dayOfEra / 1460) +
      Math.floor(dayOfEra / 36524) -
      Math.floor(dayOfEra / 146096)) /
      365
  );
  const year = yearOfEra + era * 400;
  const dayOfYear =
    dayOfEra -
    (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100));
  const monthPrime = Math.floor((5 * dayOfYear + 2) / 153);
  const day = dayOfYear - Math.floor((153 * monthPrime + 2) / 5) + 1;
  const month = monthPrime + (monthPrime < 10 ? 3 : -9);

  return { year: year + (month <= 2 ? 1 : 0), month, day };
}

/** Weekday index: 0 = Sunday ... 6 = Saturday. */
export function weekday(jdnValue: number): Weekday {
  return (((Math.round(jdnValue) + 1) % 7) + 7) % 7 as Weekday;
}

/** Thingyan (water festival) dates for a Myanmar year. */
export function thingyan(year: number): ThingyanResult {
  assertMyanmarYear(year);
  const atatInstant = SY * year + MO;
  const akyaInstant = atatInstant - (year >= 1312 ? 2.169918982 : 2.1675);
  const atat = Math.round(atatInstant);
  const akya = Math.round(akyaInstant);
  const akyat: number[] = [];
  for (let day = akya + 1; day < atat; day++) akyat.push(day);

  return {
    year,
    akyo: akya - 1,
    akya,
    akyat,
    atat,
    newYear: atat + 1,
    atatInstant,
  };
}

/**
 * Thingyan associated with a Myanmar date.
 *
 * Late Tagu/Late Kason belong to the end of the year, so their
 * water festival is the one that starts the following Myanmar year.
 */
export function thingyanForDate(parts: MyanmarParts): ThingyanResult {
  const year =
    parts.month >= 13 ? Math.min(parts.year + 1, MAX_MYANMAR_YEAR) : parts.year;
  return thingyan(year);
}

/** Moon phase for a Myanmar day. */
export function moonPhase(
  day: number,
  month: number,
  yearType: YearType
): MoonPhase {
  const length = monthLength(month, yearType);
  const phase =
    Math.floor((day + 1) / 16) +
    Math.floor(day / 16) +
    Math.floor(day / length);
  return (['waxing', 'full', 'waning', 'new'] as const)[phase & 3] ?? 'waxing';
}

/** Fortnight day (1..15). */
export function fortnightDay(day: number): number {
  return day - 15 * Math.floor(day / 16);
}

/** Buddhist Era year for a Myanmar year. */
export function buddhistEraYear(year: number): number {
  return year + 1182;
}

/**
 * Pack a Myanmar date into one 32-bit word:
 * year:12, month:4, day:5, yearType:2, weekday:3.
 */
export function toMmWord(jdnValue: number): number {
  const parts = j2m(jdnValue);
  const wd = weekday(jdnValue);
  return (
    (parts.year & 4095) |
    ((parts.month & 15) << 12) |
    ((parts.day & 31) << 16) |
    ((parts.yearType & 3) << 21) |
    ((wd & 7) << 23)
  );
}

/** Decode a packed Myanmar date word. */
export function unpackMmWord(word: number): {
  year: number;
  month: number;
  day: number;
  yearType: YearType;
  weekday: Weekday;
} {
  return {
    year: word & 4095,
    month: (word >>> 12) & 15,
    day: (word >>> 16) & 31,
    yearType: ((word >>> 21) & 3) as YearType,
    weekday: ((word >>> 23) & 7) as Weekday,
  };
}
