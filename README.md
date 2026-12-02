# @shwe-os/shwe-cal

A zero-dependency, TypeScript-first Myanmar calendar engine.

It converts between the Myanmar and Gregorian calendars, calculates
Thingyan, watat years, moon phases, astrology, zodiac signs, rule-based
holidays, and formats dates in English or Burmese.

The calendar kernel is pure integer arithmetic. It uses no `Date`, no
`Intl`, no caches and no runtime dependencies.

## Highlights

- **Zero runtime dependencies**
- **Full calendar math**: Gregorian ↔ Myanmar, watat, Thingyan, moon phases
- **Astrology**: Mahabote, Nagahle, Nakhat and 15 astrological day flags
- **Zodiac**: Western, Chinese (three year bases) and Myanmar eight-day animals
- **Rule-based holidays**: traditional Myanmar and fixed Gregorian holidays
- **Formatting**: English and Burmese Unicode
- **Tiny**: ~6.8 KB gzip for everything, ~2.0 KB gzip for the core-only entry
- **Portable**: browser, Node, Deno, Bun, edge workers, React Native
- **Tree-shakable** ESM, plus CommonJS

## Scope

This package is a calendar **engine**. It intentionally does **not** ship:

- yearly government office-closure announcements
- substitute-holiday data
- Eid, Diwali or Chinese New Year dates
- historical holiday databases
- chronicle data

Those are data problems that belong in your own application or database.
The rule-based holidays here are deterministic and can be calculated for
any supported year.

## Install

Published publicly on npm — no token or registry configuration needed.

```bash
npm install @shwe-os/shwe-cal
```

```bash
pnpm add @shwe-os/shwe-cal
yarn add @shwe-os/shwe-cal
bun add @shwe-os/shwe-cal
```

You can also install directly from GitHub (requires a build, which npm runs
automatically via the `prepare` script):

```bash
npm install github:shwe-os/shwe-cal
```

## Quick start

```ts
import { myanmar, formatMyanmar, jdn, holidaysOf } from '@shwe-os/shwe-cal';

const date = myanmar('2026-12-01');

date.year;             // 1388
date.month;            // 8
date.day;              // 22
date.yearType;         // 2 (big watat)
date.monthName;        // { en: 'Tazaungmon', my: 'တန်ဆောင်မုန်း' }
date.weekdayName;      // { en: 'Tuesday', my: 'အင်္ဂါ' }
date.moonPhase;        // 'waning'
date.fortnightDay;     // 7
date.buddhistEraYear;  // 2570

formatMyanmar(date.jdn);                 // '1388 Tazaungmon Waning 7'
formatMyanmar(date.jdn, 'yyyy M P f', 'my');
// '၁၃၈၈ တန်ဆောင်မုန်း လဆုတ် ၇'

holidaysOf(2026);      // deterministic holidays only
```

### Core-only entry

If you only need date conversion, import the kernel:

```ts
import { jdn, j2m, m2j, thingyan } from '@shwe-os/shwe-cal/core';

const day = jdn(2026, 12, 1);   // 2461376
const parts = j2m(day);         // { year: 1388, month: 8, day: 22, yearType: 2 }
m2j(parts.year, parts.month, parts.day); // 2461376

thingyan(1388);                 // { akyo, akya, akyat, atat, newYear, ... }
```

## API

### Calendar

| Function | Description |
| --- | --- |
| `jdn(year, month, day)` | Gregorian date → Julian Day Number |
| `civil(jdn)` | Julian Day Number → Gregorian date |
| `j2m(jdn)` | Julian Day Number → Myanmar date |
| `m2j(year, month, day)` | Myanmar date → Julian Day Number |
| `watat(year)` | Watat flag and Waso full moon |
| `yearInfo(year)` | Year type, Tagu 1 and Waso full moon |
| `monthLength(month, yearType)` | 29 or 30 days |
| `yearLength(yearType)` | 354, 384 or 385 days |
| `thingyan(year)` | Thingyan days and New Year |
| `moonPhase(day, month, yearType)` | `waxing`, `full`, `waning`, `new` |
| `fortnightDay(day)` | 1..15 |
| `weekday(jdn)` | 0 = Sunday .. 6 = Saturday |
| `toMmWord(jdn)` / `unpackMmWord(word)` | Packed 32-bit date word |

Myanmar month numbers:

```
0 First Waso   1 Tagu      2 Kason    3 Nayon
4 Waso         5 Wagaung   6 Tawthalin 7 Thadingyut
8 Tazaungmon   9 Nadaw     10 Pyatho  11 Tabodwe
12 Tabaung     13 Late Tagu 14 Late Kason
```

### Astrology

```ts
import { astroFlags, decodeAstro, mahabote } from '@shwe-os/shwe-cal';

const flags = astroFlags(day);
const info = decodeAstro(flags);

info.flags;       // ['pyathada', 'sabbathEve', ...]
info.mahabote;    // { index, en, my }
info.nagahle;     // { index, en, my }
info.nakhat;      // { index, en, my }
```

`astroFlags` packs 15 boolean flags plus Mahabote, Nagahle and Nakhat
indices into one 32-bit word.

### Zodiac

```ts
import {
  westernZodiac,
  chineseZodiac,
  chineseZodiacAt,
  myanmarZodiac,
} from '@shwe-os/shwe-cal';

westernZodiac(12, 1);            // { sign: 'Sagittarius', signMy: 'ဓနု' }
chineseZodiac(2026);             // { sign: 'Horse', signMy: 'မြင်း', index: 6 }

chineseZodiacAt({ year: 2026, month: 1, day: 1 }, 'gregorian'); // Horse
chineseZodiacAt({ year: 2026, month: 1, day: 1 }, 'lichun');    // Snake
chineseZodiacAt({ year: 2026, month: 1, day: 1 }, 'myanmar');   // Snake

myanmarZodiac(3, 'pm');          // Tuskless Elephant
```

Chinese zodiac year bases:

- `gregorian` — changes on 1 January (simple, matches most software)
- `lichun` — changes on 4 February (Chinese solar astrology)
- `myanmar` — changes at Thingyan

### Holidays

```ts
import { holidaysOf, isHoliday, isWorkingDay } from '@shwe-os/shwe-cal';

holidaysOf(2026);
isHoliday(jdn(2026, 4, 16));
isWorkingDay(jdn(2026, 4, 20));
```

Holidays are rule-based. Thingyan days, full-moon days and fixed
Gregorian public holidays are included. Official yearly closures and
substitute days are not.

### Formatting

```ts
import { formatMyanmar, formatGregorian } from '@shwe-os/shwe-cal';

formatMyanmar(day, 'yyyy M P f');        // English
formatMyanmar(day, 'yyyy M P f', 'my');  // Burmese digits and names
formatGregorian(day, 'D MMMM YYYY');     // 1 December 2026
```

Myanmar tokens: `yyyy`, `yy`, `y`, `M`, `P`, `f`, `ff`, `d`, `dd`, `E`, `B`, `m`.

## Input types

The ergonomic `myanmar()` function accepts:

- `YYYY-MM-DD` string
- `{ year, month, day }`
- a JavaScript `Date` (its local civil date is used)
- a Julian Day Number

```ts
import { myanmar, toJdn } from '@shwe-os/shwe-cal';

myanmar('2026-12-01');
myanmar({ year: 2026, month: 12, day: 1 });
myanmar(new Date(2026, 11, 1));
myanmar(2461376);
myanmar('2026-01-01', { chineseBasis: 'lichun' });
toJdn('2026-12-01');
```

## Size

Measured from the published build:

| Entry | Raw | Gzip | Brotli |
| --- | ---: | ---: | ---: |
| `@shwe-os/shwe-cal` (ESM) | ~20 KB | ~6.8 KB | ~6.2 KB |
| `@shwe-os/shwe-cal` (CJS) | ~20.5 KB | ~7.1 KB | ~6.4 KB |
| `@shwe-os/shwe-cal/core` (ESM) | ~4.3 KB | ~2.0 KB | ~1.9 KB |

Bundlers can tree-shake the main ESM entry, so a core-only consumer pays
roughly the core size even when importing from the main entry.

## Performance

Indicative numbers from `npm run bench` on Node 24 (single core, no cache):

| Operation | Throughput |
| --- | ---: |
| `j2m` (day → Myanmar) | ~6.8M ops/sec |
| `m2j` (Myanmar → day) | ~7.8M ops/sec |
| `watat` | ~25M ops/sec |
| `astroFlags` | ~5.5M ops/sec |
| `holidaysOf(2026)` | ~11k years/sec |

The kernel is allocation-free and has no global cache.

## Accuracy

The engine is tested against the reference implementation of
[yan9a/mmcal](https://github.com/yan9a/mmcal):

- every day from 1900 to 2100: exact match
- `m2j` for all valid dates in 1200–1500, including late months: exact match
- watat and year info for Myanmar years 0–3000: exact match
- astrology flags for every day from 1900 to 2100: exact match

Historical dates before the modern era are calculated from the same
traditional rules, but historical official holidays are not included.

## Limitations

- The library does not know official government office closures.
- Gregorian conversion is proleptic; the 1752 British calendar switch is
  not modelled.
- Chinese zodiac in `gregorian` mode is a simplification; use `lichun` or
  `myanmar` if you need a boundary closer to tradition.
- Astrology is traditional, not scientific.
- Supported Myanmar year range is 0–3000.
- Subpath exports such as `@shwe-os/shwe-cal/core` need a modern Node or
  bundler. Node 10 only resolves the main entry.

## License

MIT. See [LICENSE](./LICENSE) and [NOTICE.md](./NOTICE.md).
