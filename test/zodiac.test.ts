import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  chineseZodiac,
  chineseZodiacAt,
  myanmarZodiac,
  westernZodiac,
} from '../src/index.js';

describe('zodiac', () => {
  it('resolves western signs around cutoffs', () => {
    assert.deepEqual(westernZodiac(1, 19), { sign: 'Capricorn', signMy: 'မကာရ' });
    assert.deepEqual(westernZodiac(1, 20), { sign: 'Aquarius', signMy: 'ကုံ' });
    assert.deepEqual(westernZodiac(2, 18), { sign: 'Aquarius', signMy: 'ကုံ' });
    assert.deepEqual(westernZodiac(2, 19), { sign: 'Pisces', signMy: 'မိန်' });
    assert.deepEqual(westernZodiac(12, 1), { sign: 'Sagittarius', signMy: 'ဓနု' });
    assert.deepEqual(westernZodiac(12, 22), { sign: 'Capricorn', signMy: 'မကာရ' });
  });

  it('resolves Chinese animals by year', () => {
    assert.deepEqual(chineseZodiac(2024), {
      sign: 'Dragon',
      signMy: 'နဂါး',
      index: 4,
    });
    assert.deepEqual(chineseZodiac(2025), {
      sign: 'Snake',
      signMy: 'မြွေ',
      index: 5,
    });
    assert.deepEqual(chineseZodiac(2026), {
      sign: 'Horse',
      signMy: 'မြင်း',
      index: 6,
    });
    assert.deepEqual(chineseZodiac(2027), {
      sign: 'Goat',
      signMy: 'ဆိတ်',
      index: 7,
    });
  });

  it('supports Chinese zodiac boundaries', () => {
    const newYear = { year: 2026, month: 1, day: 1 };
    assert.equal(chineseZodiacAt(newYear, 'gregorian').index, 6);
    assert.equal(chineseZodiacAt(newYear, 'lichun').index, 5);
    assert.equal(chineseZodiacAt(newYear, 'myanmar').index, 5);
    assert.equal(
      chineseZodiacAt({ year: 2026, month: 2, day: 4 }, 'lichun').index,
      6
    );
  });

  it('resolves the eight-day Myanmar animals', () => {
    assert.equal(myanmarZodiac(0).sign, 'Garuda');
    assert.equal(myanmarZodiac(1).sign, 'Tiger');
    assert.equal(myanmarZodiac(2).sign, 'Lion');
    assert.equal(myanmarZodiac(3, 'am').sign, 'Elephant');
    assert.equal(myanmarZodiac(3, 'pm').sign, 'Tuskless Elephant');
    assert.equal(myanmarZodiac(4).sign, 'Rat');
    assert.equal(myanmarZodiac(5).sign, 'Guinea Pig');
    assert.equal(myanmarZodiac(6).sign, 'Dragon');
  });
});
