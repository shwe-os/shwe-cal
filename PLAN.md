# @shwe-os/shwe-cal — Design Notes

This file records the design decisions behind the current implementation.
The shipped documentation is `README.md`.

## Scope

Included:

- Gregorian ↔ Myanmar calendar conversion
- watat / big watat
- Thingyan
- moon phase, fortnight day, weekdays
- Mahabote, Nagahle, Nakhat and 15 astrological day flags
- Western, Chinese and Myanmar eight-day zodiac
- rule-based traditional and fixed public holidays
- English and Burmese formatting

Explicitly excluded:

- yearly government office-closure announcements
- substitute-holiday data
- Eid, Diwali and Chinese New Year tables
- historical holiday databases
- chronicle data
- user-specific holiday data hooks

Those are data concerns for the consumer's application or database.

## Mathematical kernel

The modern watat rule is a rotation on 180,000 states:

```
SY / LM = 2226389 / 180000
r(year) = 2226389 * (year + 3739) mod 180000
```

Era 3 (year >= 1312):

```
watat  ⇔  r <= 22129  or  r >= 135741
```

Era 2 (1217 <= year < 1312):

```
watat  ⇔  r <= 44259  or  r >= 157871
```

Era 1 (year < 1217) uses the 19-year Metonic cycle:

```
watat  ⇔  ((7 * year + 2) mod 19) >= 12
```

Six historical exceptions flip the result: 1201, 1202, 1263, 1264,
1344, 1345.

Month lengths are exact:

```
L(month, type) = 29 + (month even) + (month == 3 and type == 2)
```

First Waso is inserted when the year is watat. The year length is
`354 + 30 * watat + 1 * bigWatat`.

The month offset is a closed form:

```
k = month == 0 ? 3 : month - 1
offset = 29k + floor(k/2)
       + (k >= 3 and type == 2 ? 1 : 0)
       + (type > 0 and month > 3 ? 30 : 0)
```

This makes `m2j` O(1) and keeps `j2m` and `m2j` exact inverses.

## Packed representations

Myanmar date word (32 bits):

```
year:12 | month:4 | day:5 | yearType:2 | weekday:3
```

Astrology word (32 bits):

```
15 flag bits | mahabote:3 | nagahle:2 | nakhat:2 | reserved
```

## Size

Measured from `dist`:

| Entry | Raw | Gzip |
| --- | ---: | ---: |
| full ESM | ~20 KB | ~6.8 KB |
| full CJS | ~20.5 KB | ~7.1 KB |
| core ESM | ~4.3 KB | ~2.0 KB |
| core CJS | ~4.8 KB | ~2.3 KB |

## Testing

- Gregorian ↔ JDN round-trip: 1900–2100
- Myanmar ↔ JDN round-trip: 1900–2100
- differential conversion against the mmcal reference: 1900–2100
- `m2j` against the reference: all valid dates in 1200–1500
- watat and year info against the reference: years 0–3000
- astrology against the reference: every day 1900–2100
- holiday snapshots for 2026 and start-year rules
- zodiac and formatting tests

## Publishing

The package name is `@shwe-os/shwe-cal` and it is published publicly to
npm at `https://registry.npmjs.org`. The repository is public, so consumers
can install without a token or `.npmrc` configuration.

Publishing a scoped package publicly requires a free npm organization named
`shwe-os` on npmjs.com, and the publishing account must be a member. Scope
`@shwe-os` is public, so installs still need no token and no registry config.

The publish workflow runs on `v*` tags and authenticates with the
repository secret `NPM_TOKEN` (a granular npm access token with read/write
permission for the `@shwe-os/shwe-cal` package).

## Known limitations

- Official office closures are not known to the library.
- Chinese zodiac `gregorian` mode is an approximation; `lichun` and
  `myanmar` bases are available.
- Astrology is traditional, not scientific.
- Supported Myanmar year range: 0–3000.
