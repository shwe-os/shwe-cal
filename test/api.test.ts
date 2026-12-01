import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { myanmar, toJdn } from '../src/index.js';

describe('ergonomic API', () => {
  it('accepts ISO strings, civil objects, JDN and Date', () => {
    const fromString = myanmar('2026-12-01');
    const fromObject = myanmar({ year: 2026, month: 12, day: 1 });
    const fromJdn = myanmar(fromString.jdn);
    const fromDate = myanmar(new Date(2026, 11, 1));

    assert.equal(fromString.jdn, fromObject.jdn);
    assert.equal(fromString.jdn, fromJdn.jdn);
    assert.equal(fromString.jdn, fromDate.jdn);
    assert.equal(toJdn(new Date(2026, 11, 1)), fromString.jdn);
  });

  it('exposes calendar, astrology, zodiac and holidays', () => {
    const date = myanmar('2026-12-01');
    assert.equal(date.year, 1388);
    assert.equal(date.month, 8);
    assert.equal(date.day, 22);
    assert.equal(date.yearType, 2);
    assert.equal(date.monthName.en, 'Tazaungmon');
    assert.equal(date.weekdayName.en, 'Tuesday');
    assert.equal(date.moonPhase, 'waning');
    assert.equal(date.fortnightDay, 7);
    assert.equal(date.buddhistEraYear, 2570);
    assert.equal(date.watat, true);
    assert.equal(date.bigWatat, true);
    assert.equal(date.mahabote.en, 'Puti');
    assert.equal(date.nagahle.en, 'East');
    assert.equal(date.nakhat.en, 'Human');
    assert.equal(date.zodiac.western.sign, 'Sagittarius');
    assert.equal(date.zodiac.chinese.sign, 'Horse');
    assert.equal(date.zodiac.myanmarWeekday.sign, 'Lion');
    assert.deepEqual(date.holidays, []);
  });

  it('supports zodiac options', () => {
    assert.equal(
      myanmar('2026-01-01', { chineseBasis: 'lichun' }).zodiac.chinese.sign,
      'Snake'
    );
    assert.equal(
      myanmar('2026-12-02', { wednesdayHalf: 'pm' }).zodiac.myanmarWeekday.sign,
      'Tuskless Elephant'
    );
    assert.equal(
      myanmar('2026-12-02').zodiac.myanmarWeekday.sign,
      'Elephant'
    );
  });

  it('reports Thingyan for April dates', () => {
    const date = myanmar('2026-04-16');
    assert.equal(date.holidays[0]?.key, 'thingyanAtat');
    assert.equal(date.thingyan.atat, date.jdn);
  });

  it('rejects unsupported input', () => {
    assert.throws(() => myanmar('01/02/2026'), RangeError);
    assert.throws(() => myanmar('2026-02-31'), RangeError);
    assert.throws(() => myanmar({ year: 2026, month: 13, day: 1 }), RangeError);
  });
});
