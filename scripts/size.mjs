import { readFileSync, statSync } from 'node:fs';
import { brotliCompressSync, gzipSync } from 'node:zlib';

const budgets = {
  'dist/index.js': { gzip: 8000, raw: 25000 },
  'dist/index.cjs': { gzip: 8000, raw: 25000 },
  'dist/core.js': { gzip: 2500, raw: 6000 },
  'dist/core.cjs': { gzip: 2500, raw: 6000 },
};

let failed = false;

for (const [file, budget] of Object.entries(budgets)) {
  const buffer = readFileSync(file);
  const gzip = gzipSync(buffer, { level: 9 }).length;
  const brotli = brotliCompressSync(buffer).length;
  const raw = statSync(file).size;
  console.log(
    `${file.padEnd(16)} raw ${String(raw).padStart(6)} B  ` +
      `gzip ${String(gzip).padStart(5)} B  brotli ${String(brotli).padStart(5)} B`
  );
  if (gzip > budget.gzip || raw > budget.raw) failed = true;
}

if (failed) {
  console.error('Size budget exceeded');
  process.exit(1);
}
