import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { build } from 'esbuild';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });

const shared = {
  entryPoints: ['src/index.ts'],
  bundle: true,
  target: 'es2020',
  platform: 'neutral',
  minify: true,
  sourcemap: false,
  legalComments: 'none',
  treeShaking: true,
};

await build({
  ...shared,
  format: 'esm',
  outfile: 'dist/index.js',
});

await build({
  ...shared,
  format: 'cjs',
  outfile: 'dist/index.cjs',
});

await build({
  ...shared,
  entryPoints: ['src/core.ts'],
  format: 'esm',
  outfile: 'dist/core.js',
});

await build({
  ...shared,
  entryPoints: ['src/core.ts'],
  format: 'cjs',
  outfile: 'dist/core.cjs',
});

execFileSync('npx', ['tsc', '-p', 'tsconfig.build.json'], { stdio: 'inherit' });

// Emit CommonJS-friendly declarations. TypeScript wants .d.cts files for
// a require() entry, and their internal imports must point at .cjs.
rmSync('dist-cjs', { recursive: true, force: true });
execFileSync('npx', ['tsc', '-p', 'tsconfig.cjs.json'], { stdio: 'inherit' });

for (const file of readdirSync('dist-cjs')) {
  if (!file.endsWith('.d.ts')) continue;
  const source = readFileSync(`dist-cjs/${file}`, 'utf8');
  const output = source.replace(/(from\s+['"]\.[^'"]+)\.js(['"])/g, '$1.cjs$2');
  writeFileSync(`dist/${file.replace(/\.d\.ts$/, '.d.cts')}`, output);
}

rmSync('dist-cjs', { recursive: true, force: true });
