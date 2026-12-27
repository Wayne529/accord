export interface AstroCity {
  name: string;
  region: string;
  lat: number; // 北纬为正
  lon: number; // 东经为正
  tzOffset: number; // 相对 UTC 小时数（中国统一 +8）
}

export const ASTRO_CITIES: AstroCity[] = [
  { name: '北京', region: '直辖市', lat: 39.9, lon: 116.4, tzOffset: 8 },
  { name: '上海', region: '直辖市', lat: 31.23, lon: 121.47, tzOffset: 8 },
  { name: '广州', region: '广东', lat: 23.13, lon: 113.26, tzOffset: 8 },
  { name: '深圳', region: '广东', lat: 22.54, lon: 114.06, tzOffset: 8 },
  { name: '杭州', region: '浙江', lat: 30.27, lon: 120.15, tzOffset: 8 },
  { name: '南京', region: '江苏', lat: 32.06, lon: 118.8, tzOffset: 8 },
  { name: '苏州', region: '江苏', lat: 31.3, lon: 120.58, tzOffset: 8 },
  { name: '成都', region: '四川', lat: 30.57, lon: 104.07, tzOffset: 8 },
  { name: '重庆', region: '直辖市', lat: 29.56, lon: 106.55, tzOffset: 8 },
  { name: '武汉', region: '湖北', lat: 30.59, lon: 114.3, tzOffset: 8 },
  { name: '西安', region: '陕西', lat: 34.34, lon: 108.94, tzOffset: 8 },
  { name: '天津', region: '直辖市', lat: 39.13, lon: 117.2, tzOffset: 8 },
  { name: '长沙', region: '湖南', lat: 28.23, lon: 112.94, tzOffset: 8 },
  { name: '郑州', region: '河南', lat: 34.75, lon: 113.62, tzOffset: 8 },
  { name: '青岛', region: '山东', lat: 36.07, lon: 120.38, tzOffset: 8 },
  { name: '济南', region: '山东', lat: 36.65, lon: 117.0, tzOffset: 8 },
  { name: '厦门', region: '福建', lat: 24.48, lon: 118.09, tzOffset: 8 },
  { name: '福州', region: '福建', lat: 26.07, lon: 119.3, tzOffset: 8 },
  { name: '合肥', region: '安徽', lat: 31.82, lon: 117.23, tzOffset: 8 },
  { name: '南昌', region: '江西', lat: 28.68, lon: 115.86, tzOffset: 8 },
  { name: '昆明', region: '云南', lat: 25.04, lon: 102.83, tzOffset: 8 },
  { name: '贵阳', region: '贵州', lat: 26.65, lon: 106.63, tzOffset: 8 },
  { name: '南宁', region: '广西', lat: 22.82, lon: 108.37, tzOffset: 8 },
  { name: '海口', region: '海南', lat: 20.04, lon: 110.2, tzOffset: 8 },
  { name: '太原', region: '山西', lat: 37.87, lon: 112.55, tzOffset: 8 },
  { name: '石家庄', region: '河北', lat: 38.04, lon: 114.51, tzOffset: 8 },
  { name: '沈阳', region: '辽宁', lat: 41.8, lon: 123.43, tzOffset: 8 },
  { name: '大连', region: '辽宁', lat: 38.91, lon: 121.62, tzOffset: 8 },
  { name: '长春', region: '吉林', lat: 43.82, lon: 125.32, tzOffset: 8 },
  { name: '哈尔滨', region: '黑龙江', lat: 45.8, lon: 126.64, tzOffset: 8 },
  { name: '兰州', region: '甘肃', lat: 36.06, lon: 103.83, tzOffset: 8 },
  { name: '乌鲁木齐', region: '新疆', lat: 43.83, lon: 87.62, tzOffset: 8 },
  { name: '拉萨', region: '西藏', lat: 29.65, lon: 91.13, tzOffset: 8 },
  { name: '香港', region: '特别行政区', lat: 22.32, lon: 114.17, tzOffset: 8 },
  { name: '台北', region: '台湾', lat: 25.03, lon: 121.56, tzOffset: 8 },
  { name: '新加坡', region: '海外', lat: 1.35, lon: 103.82, tzOffset: 8 },
  { name: '东京', region: '海外', lat: 35.68, lon: 139.69, tzOffset: 9 },
  { name: '伦敦', region: '海外', lat: 51.51, lon: -0.13, tzOffset: 0 },
  { name: '纽约', region: '海外', lat: 40.71, lon: -74.0, tzOffset: -5 },
  { name: '洛杉矶', region: '海外', lat: 34.05, lon: -118.24, tzOffset: -8 },
  { name: '悉尼', region: '海外', lat: -33.87, lon: 151.21, tzOffset: 10 },
];

export type ZodiacId =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces';

export const ZODIAC_ORDER: ZodiacId[] = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
];

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function norm360(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

/**
 * 计算儒略日 JD（输入为 UTC 年月日时分）
 */
function toJulianDay(year: number, month: number, day: number, utcHour: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    utcHour / 24 +
    B -
    1524.5
  );
}

/**
 * 太阳黄经（Meeus 算法，精度 < 0.01°）
 */
function calcSunLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const Mrad = M * DEG2RAD;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad) +
    0.000289 * Math.sin(3 * Mrad);
  return norm360(L0 + C);
}

/**
 * 月亮黄经（Meeus 主摄动项算法，精度约 0.1°）
 */
function calcMoonLongitude(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const L1 = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * DEG2RAD;
  const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * DEG2RAD;
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * DEG2RAD;
  const F = norm360(93.272095 + 483202.0175233 * T - 0.0036539 * T * T) * DEG2RAD;

  const sigmaL =
    6.288774 * Math.sin(Mp) +
    1.274027 * Math.sin(2 * D - Mp) +
    0.658314 * Math.sin(2 * D) +
    0.213618 * Math.sin(2 * Mp) -
    0.185116 * Math.sin(M) -
    0.114332 * Math.sin(2 * F) +
    0.058793 * Math.sin(2 * D - 2 * Mp) +
    0.057066 * Math.sin(2 * D - M - Mp) +
    0.053322 * Math.sin(2 * D + Mp) +
    0.045758 * Math.sin(2 * D - M) -
    0.040923 * Math.sin(M - Mp) -
    0.03472 * Math.sin(D) -
    0.030383 * Math.sin(M + Mp) +
    0.015327 * Math.sin(2 * D - 2 * F);

  return norm360(L1 + sigmaL);
}

/**
 * 上升点黄经 Ascendant（基于格林尼治恒星时 GMST + 出生地经纬度）
 */
function calcAscendantLongitude(jd: number, latDeg: number, lonDeg: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  // 格林尼治平恒星时（度）
  const gmst = norm360(
    280.46061837 +
      360.98564736629 * (jd - 2451545.0) +
      0.000387933 * T * T -
      (T * T * T) / 38710000
  );
  // 地方恒星时 LST（度）
  const lst = norm360(gmst + lonDeg) * DEG2RAD;
  // 黄赤交角 ε
  const eps = (23.4392911 - 0.0130042 * T) * DEG2RAD;
  const phi = latDeg * DEG2RAD;

  const y = Math.cos(lst);
  const x = -(Math.sin(lst) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps));
  return norm360(Math.atan2(y, x) * RAD2DEG);
}

export interface CelestialPlacement {
  signId: ZodiacId;
  longitude: number; // 0..360
  degreeInSign: number; // 0..29
  minuteInSign: number; // 0..59
  degreeText: string; // e.g. "23°18'"
}

function longitudeToPlacement(lon: number): CelestialPlacement {
  const normalized = norm360(lon);
  const idx = Math.floor(normalized / 30) % 12;
  const rem = normalized - idx * 30;
  const deg = Math.floor(rem);
  const min = Math.floor((rem - deg) * 60);
  return {
    signId: ZODIAC_ORDER[idx],
    longitude: normalized,
    degreeInSign: deg,
    minuteInSign: min,
    degreeText: `${deg}°${String(min).padStart(2, '0')}'`,
  };
}

export interface NatalBigThree {
  sun: CelestialPlacement;
  moon: CelestialPlacement;
  rising: CelestialPlacement;
}

export function calculateBigThree(
  dateStr: string,
  hour: number,
  minute: number,
  lat: number,
  lon: number,
  tzOffset = 8
): NatalBigThree {
  const [yStr, mStr, dStr] = dateStr.split('-');
  const y = parseInt(yStr || '1995', 10);
  const m = parseInt(mStr || '6', 10);
  const d = parseInt(dStr || '15', 10);

  // 转换为 UTC 时间戳，避免本地时区干扰
  const utcMs = Date.UTC(y, m - 1, d, hour, minute) - tzOffset * 3600000;
  const utcDate = new Date(utcMs);
  const utcHour =
    utcDate.getUTCHours() + utcDate.getUTCMinutes() / 60 + utcDate.getUTCSeconds() / 3600;

  const jd = toJulianDay(
    utcDate.getUTCFullYear(),
    utcDate.getUTCMonth() + 1,
    utcDate.getUTCDate(),
    utcHour
  );

  return {
    sun: longitudeToPlacement(calcSunLongitude(jd)),
    moon: longitudeToPlacement(calcMoonLongitude(jd)),
    rising: longitudeToPlacement(calcAscendantLongitude(jd, lat, lon)),
  };
}
