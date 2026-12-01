import {
  GREGORIAN_HOLIDAYS,
  HOLIDAY_META,
  MYANMAR_HOLIDAYS,
  loc,
} from './constants.js';
import { civil, j2m, jdn, thingyanForDate, weekday } from './kernel.js';
import type { Holiday } from './types.js';

function metaOf(key: string) {
  const meta = HOLIDAY_META[key];
  if (!meta) throw new Error(`Unknown holiday: ${key}`);
  return meta;
}

/**
 * Return the deterministic holiday keys for a Julian Day Number.
 *
 * This is rule-based only: official yearly announcements, substitute days,
 * Eid, Diwali and Chinese New Year are intentionally not included.
 */
export function holidayKeys(jdnValue: number): string[] {
  const parts = j2m(jdnValue);
  const date = civil(jdnValue);
  const keys: string[] = [];

  for (const rule of GREGORIAN_HOLIDAYS) {
    if (
      date.year >= rule.minYear &&
      date.month === rule.month &&
      date.day === rule.day
    ) {
      keys.push(rule.key);
    }
  }

  for (const rule of MYANMAR_HOLIDAYS) {
    if (
      parts.month === rule.month &&
      parts.day === rule.day &&
      (rule.minMyanmarYear === undefined || parts.year >= rule.minMyanmarYear)
    ) {
      keys.push(rule.key);
    }
  }

  const water = thingyanForDate(parts);
  if (jdnValue === water.akyo) keys.push('thingyanAkyo');
  if (jdnValue === water.akya) keys.push('thingyanAkya');
  if (water.akyat.includes(jdnValue)) keys.push('thingyanAkyat');
  if (jdnValue === water.atat) keys.push('thingyanAtat');
  if (jdnValue === water.newYear) keys.push('myanmarNewYear');

  return keys;
}

/** Build a holiday record for a key and a Julian Day Number. */
export function holidayInfo(key: string, jdnValue: number): Holiday {
  const meta = metaOf(key);
  const parts = j2m(jdnValue);
  return {
    jdn: jdnValue,
    key,
    names: loc(meta.names),
    type: meta.type,
    calendar: meta.calendar,
    myanmar: {
      year: parts.year,
      month: parts.month,
      day: parts.day,
      yearType: parts.yearType,
    },
  };
}

/** All deterministic holidays in a Gregorian year. */
export function holidaysOf(year: number): Holiday[] {
  const start = jdn(year, 1, 1);
  const end = jdn(year, 12, 31);
  const holidays: Holiday[] = [];

  for (let day = start; day <= end; day++) {
    for (const key of holidayKeys(day)) {
      holidays.push(holidayInfo(key, day));
    }
  }

  return holidays;
}

/** True when the day has at least one deterministic holiday. */
export function isHoliday(jdnValue: number): boolean {
  return holidayKeys(jdnValue).length > 0;
}

/** True for Saturday and Sunday. */
export function isWeekend(jdnValue: number): boolean {
  const day = weekday(jdnValue);
  return day === 0 || day === 6;
}

/**
 * True when the day is Monday-Friday and has no rule-based holiday.
 *
 * Official office closures are not known to the library, so this is a
 * calendar-level answer, not a government-payroll answer.
 */
export function isWorkingDay(jdnValue: number): boolean {
  return !isWeekend(jdnValue) && !isHoliday(jdnValue);
}
