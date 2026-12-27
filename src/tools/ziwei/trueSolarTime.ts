export interface BirthCity {
  name: string;
  region: string;
  longitude: number; // 东经为正，西经为负
}

export const BIRTH_CITIES: BirthCity[] = [
  { name: '北京', region: '直辖市', longitude: 116.4 },
  { name: '上海', region: '直辖市', longitude: 121.47 },
  { name: '广州', region: '广东', longitude: 113.26 },
  { name: '深圳', region: '广东', longitude: 114.06 },
  { name: '杭州', region: '浙江', longitude: 120.15 },
  { name: '南京', region: '江苏', longitude: 118.8 },
  { name: '苏州', region: '江苏', longitude: 120.58 },
  { name: '成都', region: '四川', longitude: 104.07 },
  { name: '重庆', region: '直辖市', longitude: 106.55 },
  { name: '武汉', region: '湖北', longitude: 114.3 },
  { name: '西安', region: '陕西', longitude: 108.94 },
  { name: '天津', region: '直辖市', longitude: 117.2 },
  { name: '长沙', region: '湖南', longitude: 112.94 },
  { name: '郑州', region: '河南', longitude: 113.62 },
  { name: '青岛', region: '山东', longitude: 120.38 },
  { name: '济南', region: '山东', longitude: 117.0 },
  { name: '厦门', region: '福建', longitude: 118.09 },
  { name: '福州', region: '福建', longitude: 119.3 },
  { name: '合肥', region: '安徽', longitude: 117.23 },
  { name: '南昌', region: '江西', longitude: 115.86 },
  { name: '昆明', region: '云南', longitude: 102.83 },
  { name: '贵阳', region: '贵州', longitude: 106.63 },
  { name: '南宁', region: '广西', longitude: 108.37 },
  { name: '海口', region: '海南', longitude: 110.2 },
  { name: '太原', region: '山西', longitude: 112.55 },
  { name: '石家庄', region: '河北', longitude: 114.51 },
  { name: '沈阳', region: '辽宁', longitude: 123.43 },
  { name: '大连', region: '辽宁', longitude: 121.62 },
  { name: '长春', region: '吉林', longitude: 125.32 },
  { name: '哈尔滨', region: '黑龙江', longitude: 126.64 },
  { name: '呼和浩特', region: '内蒙古', longitude: 111.75 },
  { name: '兰州', region: '甘肃', longitude: 103.83 },
  { name: '银川', region: '宁夏', longitude: 106.23 },
  { name: '西宁', region: '青海', longitude: 101.78 },
  { name: '乌鲁木齐', region: '新疆', longitude: 87.62 },
  { name: '拉萨', region: '西藏', longitude: 91.13 },
  { name: '香港', region: '特别行政区', longitude: 114.17 },
  { name: '澳门', region: '特别行政区', longitude: 113.54 },
  { name: '台北', region: '台湾', longitude: 121.56 },
  { name: '新加坡', region: '海外', longitude: 103.82 },
  { name: '东京', region: '海外', longitude: 139.69 },
  { name: '伦敦', region: '海外', longitude: -0.13 },
  { name: '纽约', region: '海外', longitude: -74.0 },
  { name: '洛杉矶', region: '海外', longitude: -118.24 },
  { name: '悉尼', region: '海外', longitude: 151.21 },
];

export interface HourSlotOption {
  hour: number; // 0..23
  range: string;
  shichen: string;
  timeIndex: number; // 0..12
}

const SHICHEN_BY_HOUR: Array<{ label: string; timeIndex: number }> = [
  { label: '早子时', timeIndex: 0 },
  { label: '丑时初', timeIndex: 1 },
  { label: '丑时正', timeIndex: 1 },
  { label: '寅时初', timeIndex: 2 },
  { label: '寅时正', timeIndex: 2 },
  { label: '卯时初', timeIndex: 3 },
  { label: '卯时正', timeIndex: 3 },
  { label: '辰时初', timeIndex: 4 },
  { label: '辰时正', timeIndex: 4 },
  { label: '巳时初', timeIndex: 5 },
  { label: '巳时正', timeIndex: 5 },
  { label: '午时初', timeIndex: 6 },
  { label: '午时正', timeIndex: 6 },
  { label: '未时初', timeIndex: 7 },
  { label: '未时正', timeIndex: 7 },
  { label: '申时初', timeIndex: 8 },
  { label: '申时正', timeIndex: 8 },
  { label: '酉时初', timeIndex: 9 },
  { label: '酉时正', timeIndex: 9 },
  { label: '戌时初', timeIndex: 10 },
  { label: '戌时正', timeIndex: 10 },
  { label: '亥时初', timeIndex: 11 },
  { label: '亥时正', timeIndex: 11 },
  { label: '晚子时', timeIndex: 12 },
];

/**
 * 1 小时颗粒度出生时段选项（24 档：00:00-01:00 ~ 23:00-24:00）
 */
export const HOUR_SLOTS: HourSlotOption[] = Array.from({ length: 24 }, (_, hour) => {
  const start = String(hour).padStart(2, '0');
  const end = String(hour + 1).padStart(2, '0');
  return {
    hour,
    range: `${start}:00-${end}:00`,
    shichen: SHICHEN_BY_HOUR[hour].label,
    timeIndex: SHICHEN_BY_HOUR[hour].timeIndex,
  };
});

export function hourToTimeIndex(hour: number): number {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  return SHICHEN_BY_HOUR[h].timeIndex;
}

export function timeIndexToDefaultHour(timeIndex: number): number {
  if (timeIndex <= 0) return 0;
  if (timeIndex >= 12) return 23;
  return timeIndex * 2 - 1;
}

/**
 * 天文均时差公式（Equation of Time，单位：分钟）
 */
function equationOfTimeMinutes(dayOfYear: number): number {
  const B = ((2 * Math.PI) / 365) * (dayOfYear - 81);
  return 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
}

function getDayOfYear(year: number, month: number, day: number): number {
  const start = Date.UTC(year, 0, 1);
  const curr = Date.UTC(year, month - 1, day);
  return Math.floor((curr - start) / 86400000) + 1;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export interface TrueSolarResult {
  clockDate: string;
  clockTime: string;
  trueSolarDate: string;
  trueSolarTime: string;
  offsetMinutes: number;
  timeIndex: number;
  shichenLabel: string;
  dayShifted: number; // -1, 0, +1
}

/**
 * 根据钟表日期、小时/分钟与出生地东经，计算天文真太阳时与对应紫微时辰索引
 * （默认以东八区北京时间标准经线 120°E 为基准）
 */
export function computeTrueSolarTime(
  dateStr: string,
  hour: number,
  minute: number,
  longitude: number,
  enabled: boolean
): TrueSolarResult {
  const parts = dateStr.split('-').map((n) => parseInt(n, 10));
  const y = parts[0] || 1995;
  const m = parts[1] || 6;
  const d = parts[2] || 15;

  const clockDate = `${y}-${pad2(m)}-${pad2(d)}`;
  const clockTime = `${pad2(hour)}:${pad2(minute)}`;

  if (!enabled) {
    const tIdx = hourToTimeIndex(hour);
    return {
      clockDate,
      clockTime,
      trueSolarDate: clockDate,
      trueSolarTime: clockTime,
      offsetMinutes: 0,
      timeIndex: tIdx,
      shichenLabel: SHICHEN_BY_HOUR[hour]?.label ?? '午时',
      dayShifted: 0,
    };
  }

  const doy = getDayOfYear(y, m, d);
  const eot = equationOfTimeMinutes(doy);
  // 中国大陆及港澳台默认东八区标准经线 120°E；海外按最接近的 15° 整时区经线推算本地钟表差
  const standardMeridian =
    longitude >= 70 && longitude <= 136 ? 120 : Math.round(longitude / 15) * 15;
  const lonOffset = (longitude - standardMeridian) * 4;
  const offsetMinutes = Math.round(lonOffset + eot);

  const baseUtc = Date.UTC(y, m - 1, d, hour, minute);
  const trueUtc = new Date(baseUtc + offsetMinutes * 60000);

  const ty = trueUtc.getUTCFullYear();
  const tm = trueUtc.getUTCMonth() + 1;
  const td = trueUtc.getUTCDate();
  const th = trueUtc.getUTCHours();
  const tmin = trueUtc.getUTCMinutes();

  const origDayNum = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const trueDayNum = Math.floor(Date.UTC(ty, tm - 1, td) / 86400000);

  return {
    clockDate,
    clockTime,
    trueSolarDate: `${ty}-${pad2(tm)}-${pad2(td)}`,
    trueSolarTime: `${pad2(th)}:${pad2(tmin)}`,
    offsetMinutes,
    timeIndex: hourToTimeIndex(th),
    shichenLabel: SHICHEN_BY_HOUR[th]?.label ?? '午时',
    dayShifted: trueDayNum - origDayNum,
  };
}

/**
 * 十天干四化飞星表（禄、权、科、忌）— 供「飞星」模式宫干飞化连线使用
 */
export const STEM_MUTAGENS: Record<string, [string, string, string, string]> = {
  甲: ['廉贞', '破军', '武曲', '太阳'],
  乙: ['天机', '天梁', '紫微', '太阴'],
  丙: ['天同', '天机', '文昌', '廉贞'],
  丁: ['太阴', '天同', '天机', '巨门'],
  戊: ['贪狼', '太阴', '右弼', '天机'],
  己: ['武曲', '贪狼', '天梁', '文曲'],
  庚: ['太阳', '武曲', '太阴', '天同'],
  辛: ['巨门', '太阳', '文曲', '文昌'],
  壬: ['天梁', '紫微', '左辅', '武曲'],
  癸: ['破军', '巨门', '太阴', '贪狼'],
};

const YANG_STEMS = new Set(['甲', '丙', '戊', '庚', '壬']);

export function getYinYangGender(yearStem: string, gender: string): string {
  const prefix = YANG_STEMS.has(yearStem) ? '阳' : '阴';
  return `${prefix}${gender}`;
}
