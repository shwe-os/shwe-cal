import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  astroFlags,
  decodeAstro,
  jdn,
  mahabote,
  nagahle,
  nakhat,
  weekday,
} from '../src/index.js';
import { astroRef } from './reference.js';

describe('astrology', () => {
  it('matches the reference for 1900..2100', () => {
    const start = jdn(1900, 1, 1);
    const end = jdn(2100, 12, 31);

    for (let day = start; day <= end; day++) {
      const actual = decodeAstro(astroFlags(day));
      const expected = astroRef(day);

      assert.deepEqual(
        [...actual.flags].sort(),
        [...expected.flags].sort(),
        `flags ${day}`
      );
      assert.equal(actual.mahabote.index, expected.mahabote, `mahabote ${day}`);
      assert.equal(actual.nagahle.index, expected.nagahle, `nagahle ${day}`);
      assert.equal(actual.nakhat.index, expected.nakhat, `nakhat ${day}`);
    }
  });

  it('exposes decoded helpers', () => {
    const day = jdn(2026, 12, 1);
    const wd = weekday(day);
    assert.equal(mahabote(1388, wd).index, 6);
    assert.equal(nagahle(8).index, 2);
    assert.equal(nakhat(1388).index, 2);
  });
});
