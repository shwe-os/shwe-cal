import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  format,
  formatGregorian,
  formatMyanmar,
  jdn,
  toBurmeseDigits,
} from '../src/index.js';

describe('formatting', () => {
  const day = jdn(2026, 12, 1);

  it('formats a Myanmar date in English', () => {
    assert.equal(formatMyanmar(day), '1388 Tazaungmon Waning 7');
    assert.equal(format(day, 'yyyy M P f'), '1388 Tazaungmon Waning 7');
    assert.equal(format(day, 'd E'), '22 Tuesday');
  });

  it('formats a Myanmar date in Burmese', () => {
    assert.equal(formatMyanmar(day, 'yyyy M P f', 'my'), '၁၃၈၈ တန်ဆောင်မုန်း လဆုတ် ၇');
    assert.equal(formatMyanmar(day, 'B', 'my'), '၂၅၇၀');
  });

  it('formats a Gregorian date', () => {
    assert.equal(formatGregorian(day), '2026-12-01');
    assert.equal(formatGregorian(day, 'D MMMM YYYY'), '1 December 2026');
    assert.equal(formatGregorian(day, 'YYYY/MM/DD'), '2026/12/01');
  });

  it('converts digits', () => {
    assert.equal(toBurmeseDigits('2026-12-01'), '၂၀၂၆-၁၂-၀၁');
  });
});
