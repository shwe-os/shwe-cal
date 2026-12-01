import { performance } from 'node:perf_hooks';
import {
  astroFlags,
  holidaysOf,
  j2m,
  jdn,
  m2j,
  watat,
} from '../dist/index.js';

const start = jdn(1900, 1, 1);
const end = jdn(2100, 12, 31);
const days = [];
for (let day = start; day <= end; day++) days.push(day);
const parts = days.map((day) => j2m(day));

function bench(name, count, fn) {
  // Warm up.
  for (let i = 0; i < Math.min(count, 1000); i++) fn(i);
  const begin = performance.now();
  for (let i = 0; i < count; i++) fn(i);
  const elapsed = performance.now() - begin;
  const ops = (count / elapsed) * 1000;
  console.log(
    `${name.padEnd(22)} ${Math.round(ops).toLocaleString().padStart(12)} ops/sec`
  );
}

bench('j2m (day -> Myanmar)', 500_000, (i) => j2m(days[i % days.length]));
bench('m2j (Myanmar -> day)', 500_000, (i) => {
  const p = parts[i % parts.length];
  return m2j(p.year, p.month, p.day);
});
bench('watat', 2_000_000, (i) => watat(1312 + (i % 1500)));
bench('astroFlags', 300_000, (i) => astroFlags(days[i % days.length]));
bench('holidaysOf(2026)', 500, () => holidaysOf(2026));
