import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  civil,
  holidaysOf,
  isHoliday,
  isWeekend,
  isWorkingDay,
  jdn,
} from '../src/index.js';

function keysOf(year: number): Map<string, string> {
  const map = new Map<string, string>();
  for (const holiday of holidaysOf(year)) {
    const date = civil(holiday.jdn);
    map.set(
      holiday.key,
      `${date.year}-${String(date.month).padStart(2, '0')}-${String(
        date.day
      ).padStart(2, '0')}`
    );
  }
  return map;
}

describe('deterministic holidays', () => {
  it('contains the expected 2026 holidays', () => {
    const keys = keysOf(2026);
    assert.equal(keys.get('newYear'), '2026-01-01');
    assert.equal(keys.get('independence'), '2026-01-04');
    assert.equal(keys.get('union'), '2026-02-12');
    assert.equal(keys.get('peasants'), '2026-03-02');
    assert.equal(keys.get('resistance'), '2026-03-27');
    assert.equal(keys.get('thingyanAkyo'), '2026-04-13');
    assert.equal(keys.get('thingyanAkya'), '2026-04-14');
    assert.equal(keys.get('thingyanAkyat'), '2026-04-15');
    assert.equal(keys.get('thingyanAtat'), '2026-04-16');
    assert.equal(keys.get('myanmarNewYear'), '2026-04-17');
    assert.equal(keys.get('buddha'), '2026-04-30');
    assert.equal(keys.get('labour'), '2026-05-01');
    assert.equal(keys.get('martyrs'), '2026-07-19');
    assert.equal(keys.get('lentStart'), '2026-07-29');
    assert.equal(keys.get('lentEnd'), '2026-10-26');
    assert.equal(keys.get('tazaungdaing'), '2026-11-24');
    assert.equal(keys.get('national'), '2026-12-04');
    assert.equal(keys.get('christmas'), '2026-12-25');
  });

  it('does not invent data-driven holidays', () => {
    const keys = keysOf(2026);
    for (const key of keys.keys()) {
      assert.ok(!/eid|diwali|deepavali|chinese/i.test(key), key);
    }
  });

  it('honours start years for fixed holidays', () => {
    assert.equal(keysOf(2017).get('newYear'), undefined);
    assert.equal(keysOf(2018).get('newYear'), '2018-01-01');
    assert.equal(keysOf(1948).get('independence'), '1948-01-04');
    assert.equal(keysOf(1947).get('independence'), undefined);
  });

  it('answers single-day queries', () => {
    assert.equal(isHoliday(jdn(2026, 4, 16)), true);
    assert.equal(isHoliday(jdn(2026, 4, 20)), false);
    assert.equal(isWeekend(jdn(2026, 4, 18)), true);
    assert.equal(isWorkingDay(jdn(2026, 4, 16)), false);
    assert.equal(isWorkingDay(jdn(2026, 4, 20)), true);
  });

  it('does not duplicate a key on the same day', () => {
    for (const holiday of holidaysOf(2026)) {
      const list = holidaysOf(2026).filter(
        (item) => item.jdn === holiday.jdn && item.key === holiday.key
      );
      assert.equal(list.length, 1, `${holiday.key} ${holiday.jdn}`);
    }
  });
});
