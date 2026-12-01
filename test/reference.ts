// Test-only reference implementation derived from yan9a/mmcal (MIT).
// It is intentionally kept out of the published package.

const SY = 1577917828 / 4320000;
const LM = 1577917828 / 53433336;
const MO = 1954168.050623;

interface Const {
  EI: number;
  WO: number;
  NM: number;
  EW: number;
}

function getConst(my: number): Const {
  let EI: number;
  let WO: number;
  let NM: number;
  let EW = 0;
  let fme: [number, number][];
  let wte: number[];

  if (my >= 1312) {
    EI = 3;
    WO = -0.5;
    NM = 8;
    fme = [[1377, 1]];
    wte = [1344, 1345];
  } else if (my >= 1217) {
    EI = 2;
    WO = -1;
    NM = 4;
    fme = [
      [1234, 1],
      [1261, -1],
    ];
    wte = [1263, 1264];
  } else if (my >= 1100) {
    EI = 1.3;
    WO = -0.85;
    NM = -1;
    fme = [
      [1120, 1],
      [1126, -1],
      [1150, 1],
      [1172, -1],
      [1207, 1],
    ];
    wte = [1201, 1202];
  } else if (my >= 798) {
    EI = 1.2;
    WO = -1.1;
    NM = -1;
    fme = [
      [813, -1],
      [849, -1],
      [851, -1],
      [854, -1],
      [927, -1],
      [933, -1],
      [936, -1],
      [938, -1],
      [949, -1],
      [952, -1],
      [963, -1],
      [968, -1],
      [1039, -1],
    ];
    wte = [];
  } else {
    EI = 1.1;
    WO = -1.1;
    NM = -1;
    fme = [
      [205, 1],
      [246, 1],
      [471, 1],
      [572, -1],
      [651, 1],
      [653, 2],
      [656, 1],
      [672, 1],
      [729, 1],
      [767, -1],
    ];
    wte = [];
  }

  for (const [year, offset] of fme) {
    if (year === my) WO += offset;
  }
  if (wte.includes(my)) EW = 1;

  return { EI, WO, NM, EW };
}

export function watatRef(my: number): { watat: number; fm: number } {
  const c = getConst(my);
  const TA = (SY / 12 - LM) * (12 - c.NM);
  let ed = (SY * (my + 3739)) % LM;
  if (ed < TA) ed += LM;
  const fm = Math.round(SY * my + MO - ed + 4.5 * LM + c.WO);

  let watat = 0;
  if (c.EI >= 2) {
    const TW = LM - (SY / 12 - LM) * c.NM;
    if (ed >= TW) watat = 1;
  } else {
    let residue = (my * 7 + 2) % 19;
    if (residue < 0) residue += 19;
    watat = Math.floor(residue / 12);
  }

  watat ^= c.EW;
  return { watat, fm };
}

export function calMyRef(my: number): {
  myt: number;
  tg1: number;
  fm: number;
} {
  let yd = 0;
  let y1 = watatRef(my);
  let nd = 0;
  let fm = 0;
  const y2 = watatRef(my);
  let myt = y2.watat;

  do {
    yd++;
    y1 = watatRef(my - yd);
  } while (y1.watat === 0 && yd < 3);

  if (myt) {
    nd = (y2.fm - y1.fm) % 354;
    myt = Math.floor(nd / 31) + 1;
    fm = y2.fm;
  } else {
    fm = y1.fm + 354 * yd;
  }

  return { myt, tg1: y1.fm + 354 * yd - 102, fm };
}

export function j2mRef(jdn: number): {
  my: number;
  mm: number;
  md: number;
  myt: number;
} {
  const value = Math.round(jdn);
  const my = Math.floor((value - 0.5 - MO) / SY);
  const yo = calMyRef(my);
  let dd = value - yo.tg1 + 1;
  const b = Math.floor(yo.myt / 2);
  const c = Math.floor(1 / (yo.myt + 1));
  const myl = 354 + (1 - c) * 30 + b;
  const mmt = Math.floor((dd - 1) / myl);
  dd -= mmt * myl;
  const a = Math.floor((dd + 423) / 512);
  let mm = Math.floor((dd - b * a + c * a * 30 + 29.26) / 29.544);
  const e = Math.floor((mm + 12) / 16);
  const f = Math.floor((mm + 11) / 16);
  const md = dd - Math.floor(29.544 * mm - 29.26) - b * e + c * f * 30;
  mm += f * 3 - e * 4 + 12 * mmt;
  return { my, mm, md, myt: yo.myt };
}

export function m2jRef(my: number, mm: number, md: number): number {
  let b: number;
  let c: number;
  let dd: number;
  let myl: number;
  const yo = calMyRef(my);
  const mmt = Math.floor(mm / 13);
  mm = (mm % 13) + mmt;
  b = Math.floor(yo.myt / 2);
  c = 1 - Math.floor((yo.myt + 1) / 2);
  mm += 4 - Math.floor((mm + 15) / 16) * 4 + Math.floor((mm + 12) / 16);
  dd =
    md +
    Math.floor(29.544 * mm - 29.26) -
    c * Math.floor((mm + 11) / 16) * 30 +
    b * Math.floor((mm + 12) / 16);
  myl = 354 + (1 - c) * 30 + b;
  dd += mmt * myl;
  return dd + yo.tg1 - 1;
}

function mmlRef(mm: number, myt: number): number {
  let mml = 30 - (mm % 2);
  if (mm == 3) mml += Math.floor(myt / 2);
  return mml;
}

export function astroRef(jdn: number): {
  flags: string[];
  mahabote: number;
  nagahle: number;
  nakhat: number;
} {
  const parts = j2mRef(jdn);
  const my = parts.my;
  const mm0 = parts.mm;
  const md = parts.md;
  const myt = parts.myt;
  const wd = (((Math.round(jdn) + 2) % 7) + 7) % 7;
  const mf = md - 15 * Math.floor(md / 16);
  const flags: string[] = [];

  const mml = mmlRef(mm0, myt);
  let sabbath = 0;
  if (md == 8 || md == 15 || md == 23 || md == mml) sabbath = 1;
  if (md == 7 || md == 14 || md == 22 || md == mml - 1) sabbath = 2;
  if (sabbath === 1) flags.push('sabbath');
  if (sabbath === 2) flags.push('sabbathEve');

  const m1 = mm0 % 4;
  const wd1 = Math.floor(m1 / 2) + 4;
  const wd2 = (1 - Math.floor(m1 / 2) + (m1 % 2)) * (1 + 2 * (m1 % 2));
  if (wd === wd1 || wd === wd2) flags.push('yatyaza');

  let pyathada = 0;
  const pya = [1, 3, 3, 0, 2, 1, 2];
  if (m1 == 0 && wd == 4) pyathada = 2;
  if (m1 == pya[wd]) pyathada = 1;
  if (pyathada === 1) flags.push('pyathada');
  if (pyathada === 2) flags.push('afternoonPyathada');

  let mm = mm0;
  const mmt = Math.floor(mm / 13);
  mm = (mm % 13) + mmt;
  if (mm <= 0) mm = 4;

  const m1t = mm - 1 - Math.floor(mm / 9);
  const wd1t = (m1t * 2 - Math.floor(m1t / 8)) % 7;
  const wd2t = (wd + 7 - wd1t) % 7;
  if (wd2t <= 1) flags.push('thamanyo');

  const amyeitta = [5, 8, 3, 7, 2, 4, 1];
  if (mf == amyeitta[wd]) flags.push('ameyeittasote');

  const warameittugyi = [7, 1, 4, 8, 9, 6, 3];
  if (mf == warameittugyi[wd]) flags.push('warameittugyi');

  const wn = (wd + 6) % 7;
  if (12 - mf == wn) flags.push('warameittunge');

  const yatpote = [8, 1, 4, 6, 9, 8, 7];
  if (mf == yatpote[wd]) flags.push('yatpote');

  const thamaphyuA = [1, 2, 6, 6, 5, 6, 7];
  const thamaphyuB = [0, 1, 0, 0, 0, 3, 3];
  if (
    mf == thamaphyuA[wd] ||
    mf == thamaphyuB[wd] ||
    (mf == 4 && wd == 5)
  ) {
    flags.push('thamaphyu');
  }

  const nagaporA = [26, 21, 2, 10, 18, 2, 21];
  const nagaporB = [17, 19, 1, 0, 9, 0, 0];
  if (
    md == nagaporA[wd] ||
    md == nagaporB[wd] ||
    (md == 2 && wd == 1) ||
    ((md == 12 || md == 4 || md == 18) && wd == 2)
  ) {
    flags.push('nagapor');
  }

  let m1y = mm % 2 ? mm : (mm + 9) % 12;
  m1y = ((m1y + 4) % 12) + 1;
  if (mf == m1y) flags.push('yatyotema');

  const mahayatkyan = ((Math.floor((mm % 12) / 2) + 4) % 6) + 1;
  if (mf == mahayatkyan) flags.push('mahayatkyan');

  const shanyat = [8, 8, 2, 2, 9, 3, 3, 5, 1, 4, 7, 4];
  if (mf == shanyat[mm - 1]) flags.push('shanyat');

  let nagahle = mm0;
  if (nagahle <= 0) nagahle = 4;
  const nagahleIndex = Math.floor((nagahle % 12) / 3);
  const mahabote = (((my - wd) % 7) + 7) % 7;
  const nakhat = ((my % 3) + 3) % 3;

  return { flags, mahabote, nagahle: nagahleIndex, nakhat };
}
