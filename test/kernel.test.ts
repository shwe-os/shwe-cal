import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  civil,
  j2m,
  jdn,
  m2j,
  monthLength,
  thingyan,
  watat,
  yearInfo,
  yearLength,
} from '../src/index.js';
import { calMyRef, j2mRef, m2jRef, watatRef } from './reference.js';

describe('gregorian <-> JDN', () => {
  it('handles the Unix epoch', () => {
    assert.equal(jdn(1970, 1, 1), 2440588);
    assert.deepEqual(civil(2440588), { year: 1970, month: 1, day: 1 });
  });

  it('handles a known JDN', () => {
    assert.equal(jdn(2000, 1, 1), 2451545);
    assert.deepEqual(civil(2451545), { year: 2000, month: 1, day: 1 });
  });

  it('round-trips every day from 1900 to 2100', () => {
    const start = jdn(1900, 1, 1);
    const end = jdn(2100, 12, 31);
    for (let day = start; day <= end; day++) {
      const date = civil(day);
      assert.equal(jdn(date.year, date.month, date.day), day);
    }
  });
});

describe('watat rotation', () => {
  it('matches the reference for years 0..3000', () => {
    for (let year = 0; year <= 3000; year++) {
      const actual = watat(year);
      const expected = watatRef(year);
      assert.equal(actual.watat, expected.watat, `watat ${year}`);
      assert.equal(actual.fullMoon, expected.fm, `full moon ${year}`);
    }
  });

  it('matches the reference year info for years 0..3000', () => {
    for (let year = 0; year <= 3000; year++) {
      const actual = yearInfo(year);
      const expected = calMyRef(year);
      assert.equal(actual.yearType, expected.myt, `year type ${year}`);
      assert.equal(actual.firstDayOfTagu, expected.tg1, `Tagu 1 ${year}`);
      assert.equal(actual.fullMoon, expected.fm, `full moon ${year}`);
    }
  });
});

describe('Myanmar dates', () => {
  it('round-trips every day from 1900 to 2100', () => {
    const start = jdn(1900, 1, 1);
    const end = jdn(2100, 12, 31);
    for (let day = start; day <= end; day++) {
      const parts = j2m(day);
      assert.equal(m2j(parts.year, parts.month, parts.day), day, `day ${day}`);
    }
  });

  it('matches the reference conversion for 1900..2100', () => {
    const start = jdn(1900, 1, 1);
    const end = jdn(2100, 12, 31);
    for (let day = start; day <= end; day++) {
      const actual = j2m(day);
      const expected = j2mRef(day);
      assert.deepEqual(
        {
          year: actual.year,
          month: actual.month,
          day: actual.day,
          yearType: actual.yearType,
        },
        {
          year: expected.my,
          month: expected.mm,
          day: expected.md,
          yearType: expected.myt,
        },
        `day ${day}`
      );
    }
  });

  it('matches m2j for 1200..1500 including late months', () => {
    for (let year = 1200; year <= 1500; year++) {
      const kind = yearInfo(year).yearType;
      const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
      if (kind) months.splice(3, 0, 0);
      for (const month of months) {
        const length = monthLength(month, kind);
        for (let day = 1; day <= length; day++) {
          assert.equal(
            m2j(year, month, day),
            m2jRef(year, month, day),
            `${year}-${month}-${day}`
          );
        }
      }
      for (const month of [13, 14]) {
        for (let day = 1; day <= monthLength(month, kind); day++) {
          assert.equal(m2j(year, month, day), m2jRef(year, month, day));
        }
      }
    }
  });

  it('keeps month lengths consistent', () => {
    for (let kind = 0 as 0 | 1 | 2; kind <= 2; kind++) {
      const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
      if (kind) months.splice(3, 0, 0);
      const total = months.reduce((sum, month) => sum + monthLength(month, kind), 0);
      assert.equal(total, yearLength(kind));
    }
  });
});

describe('Thingyan', () => {
  it('matches the known 2024 dates', () => {
    const result = thingyan(1386);
    assert.deepEqual(civil(result.akyo), { year: 2024, month: 4, day: 13 });
    assert.deepEqual(civil(result.akya), { year: 2024, month: 4, day: 14 });
    assert.deepEqual(result.akyat.map(civil), [{ year: 2024, month: 4, day: 15 }]);
    assert.deepEqual(civil(result.atat), { year: 2024, month: 4, day: 16 });
    assert.deepEqual(civil(result.newYear), { year: 2024, month: 4, day: 17 });
  });
});
