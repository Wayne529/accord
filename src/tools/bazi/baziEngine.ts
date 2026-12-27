import { Solar } from 'lunar-typescript';
import { computeTrueSolarTime, type TrueSolarResult } from '../ziwei/trueSolarTime';

export type WuXing = '木' | '火' | '土' | '金' | '水';

export interface BaziProfile {
  id: string;
  name: string;
  gender: '男' | '女';
  birthDate: string; // YYYY-MM-DD
  birthHour: number; // 0..23
  birthMinute: number; // 0..59
  birthPlace: string;
  longitude: number;
  useTrueSolar: boolean;
}

export interface PillarInfo {
  label: string; // 年柱 / 月柱 / 日柱 / 时柱 / 大运 / 流年
  gan: string;
  zhi: string;
  ganZhi: string;
  ganWuXing: WuXing;
  zhiWuXing: WuXing;
  shiShen: string; // 天干十神（日柱为 乾造/坤造 或 元男/元女）
  hideGan: { gan: string; wuXing: WuXing; shiShen: string }[];
  diShi: string; // 十二长生（星运）
  naYin: string;
  xunKong: string;
  shenSha: string[];
}

export interface LiuNianItem {
  year: number;
  age: number;
  gan: string;
  zhi: string;
  ganZhi: string;
  ganWuXing: WuXing;
  zhiWuXing: WuXing;
  ganShiShen: string;
  naYin: string;
}

export interface DaYunItem {
  index: number;
  startYear: number;
  endYear: number;
  startAge: number;
  endAge: number;
  gan: string;
  zhi: string;
  ganZhi: string;
  ganWuXing: WuXing;
  zhiWuXing: WuXing;
  ganShiShen: string;
  diShi: string;
  naYin: string;
  liuNian: LiuNianItem[];
}

export interface WuXingStat {
  element: WuXing;
  score: number;
  percent: number;
  count: number;
}

export interface BaziReport {
  patternName: string;
  strengthLabel: '身旺' | '偏旺' | '中和' | '偏弱' | '身弱';
  strengthScore: number; // 0..100
  dayMasterDesc: string;
  xiYong: WuXing[];
  jiShen: WuXing[];
  luckyColors: string;
  luckyDirections: string;
  luckyIndustries: string;
  personality: string;
  careerWealth: string;
  loveMarriage: string;
  healthTip: string;
}

export interface BaziChartData {
  profile: BaziProfile;
  trueSolar: TrueSolarResult;
  solarStr: string;
  lunarStr: string;
  zodiac: string;
  genderTitle: '乾造' | '坤造';
  dayMaster: string;
  dayMasterWuXing: WuXing;
  pillars: [PillarInfo, PillarInfo, PillarInfo, PillarInfo];
  extras: {
    taiYuan: string;
    taiXi: string;
    mingGong: string;
    shenGong: string;
  };
  startYunDesc: string;
  daYunList: DaYunItem[];
  wuXingStats: WuXingStat[];
  report: BaziReport;
}

export const GAN_WUXING: Record<string, WuXing> = {
  甲: '木',
  乙: '木',
  丙: '火',
  丁: '火',
  戊: '土',
  己: '土',
  庚: '金',
  辛: '金',
  壬: '水',
  癸: '水',
};

export const ZHI_WUXING: Record<string, WuXing> = {
  寅: '木',
  卯: '木',
  巳: '火',
  午: '火',
  辰: '土',
  戌: '土',
  丑: '土',
  未: '土',
  申: '金',
  酉: '金',
  亥: '水',
  子: '水',
};

export const WUXING_COLOR: Record<WuXing, { text: string; bg: string; bar: string; border: string }> = {
  木: { text: '#6CC08C', bg: 'rgba(108,192,140,0.12)', bar: '#52A874', border: 'rgba(108,192,140,0.4)' },
  火: { text: '#E67B6B', bg: 'rgba(230,123,107,0.12)', bar: '#D4604F', border: 'rgba(230,123,107,0.4)' },
  土: { text: '#DFC186', bg: 'rgba(223,193,134,0.12)', bar: '#C8A96E', border: 'rgba(223,193,134,0.4)' },
  金: { text: '#ECE8DF', bg: 'rgba(236,232,223,0.10)', bar: '#C7C1B5', border: 'rgba(236,232,223,0.35)' },
  水: { text: '#73AEE3', bg: 'rgba(115,174,227,0.12)', bar: '#5690C7', border: 'rgba(115,174,227,0.4)' },
};

const GAN_LIST = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const ZHI_LIST = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

const SHISHEN_MAP: Record<string, string[]> = {
  // 按 (targetIdx - dayIdx) 结合阴阳关系推算十神
  same: ['比肩', '劫财'],
  output: ['食神', '伤官'],
  wealth: ['偏财', '正财'],
  officer: ['七杀', '正官'],
  seal: ['偏印', '正印'],
};

const WUXING_ORDER: WuXing[] = ['木', '火', '土', '金', '水'];

export function getShiShen(dayGan: string, targetGan: string): string {
  const dIdx = GAN_LIST.indexOf(dayGan);
  const tIdx = GAN_LIST.indexOf(targetGan);
  if (dIdx < 0 || tIdx < 0) return '—';

  const dWx = WUXING_ORDER.indexOf(GAN_WUXING[dayGan]);
  const tWx = WUXING_ORDER.indexOf(GAN_WUXING[targetGan]);
  const samePolarity = dIdx % 2 === tIdx % 2 ? 0 : 1;

  const diff = (tWx - dWx + 5) % 5;
  if (diff === 0) return SHISHEN_MAP.same[samePolarity];
  if (diff === 1) return SHISHEN_MAP.output[samePolarity];
  if (diff === 2) return SHISHEN_MAP.wealth[samePolarity];
  if (diff === 3) return SHISHEN_MAP.officer[samePolarity];
  return SHISHEN_MAP.seal[samePolarity];
}

// 十二长生简算（供大运等展示）
const CHANGSHENG_NAMES = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'];
const CHANGSHENG_START: Record<string, { zhi: string; forward: boolean }> = {
  甲: { zhi: '亥', forward: true },
  乙: { zhi: '午', forward: false },
  丙: { zhi: '寅', forward: true },
  丁: { zhi: '酉', forward: false },
  戊: { zhi: '寅', forward: true },
  己: { zhi: '酉', forward: false },
  庚: { zhi: '巳', forward: true },
  辛: { zhi: '子', forward: false },
  壬: { zhi: '申', forward: true },
  癸: { zhi: '卯', forward: false },
};

export function getChangSheng(dayGan: string, zhi: string): string {
  const cfg = CHANGSHENG_START[dayGan];
  const startIdx = cfg ? ZHI_LIST.indexOf(cfg.zhi) : -1;
  const targetIdx = ZHI_LIST.indexOf(zhi);
  if (!cfg || startIdx < 0 || targetIdx < 0) return '—';
  const offset = cfg.forward
    ? (targetIdx - startIdx + 12) % 12
    : (startIdx - targetIdx + 12) % 12;
  return CHANGSHENG_NAMES[offset];
}

// 常用神煞查表（按日干 / 年支 / 日支）
const TIANYI_MAP: Record<string, string[]> = {
  甲: ['丑', '未'], 戊: ['丑', '未'], 庚: ['丑', '未'],
  乙: ['子', '申'], 己: ['子', '申'],
  丙: ['亥', '酉'], 丁: ['亥', '酉'],
  壬: ['卯', '巳'], 癸: ['卯', '巳'],
  辛: ['午', '寅'],
};
const WENCHANG_MAP: Record<string, string> = {
  甲: '巳', 乙: '午', 丙: '申', 丁: '酉', 戊: '申',
  己: '酉', 庚: '亥', 辛: '子', 壬: '寅', 癸: '卯',
};
const LUSHEN_MAP: Record<string, string> = {
  甲: '寅', 乙: '卯', 丙: '巳', 丁: '午', 戊: '巳',
  己: '午', 庚: '申', 辛: '酉', 壬: '亥', 癸: '子',
};
const YANGREN_MAP: Record<string, string> = {
  甲: '卯', 丙: '午', 戊: '午', 庚: '酉', 壬: '子',
};
const TAOHUA_MAP: Record<string, string> = {
  申: '酉', 子: '酉', 辰: '酉',
  寅: '卯', 午: '卯', 戌: '卯',
  巳: '午', 酉: '午', 丑: '午',
  亥: '子', 卯: '子', 未: '子',
};
const YIMA_MAP: Record<string, string> = {
  申: '寅', 子: '寅', 辰: '寅',
  寅: '申', 午: '申', 戌: '申',
  巳: '亥', 酉: '亥', 丑: '亥',
  亥: '巳', 卯: '巳', 未: '巳',
};
const HUAGAI_MAP: Record<string, string> = {
  申: '辰', 子: '辰', 辰: '辰',
  寅: '戌', 午: '戌', 戌: '戌',
  巳: '丑', 酉: '丑', 丑: '丑',
  亥: '未', 卯: '未', 未: '未',
};
const JIANGXING_MAP: Record<string, string> = {
  申: '子', 子: '子', 辰: '子',
  寅: '午', 午: '午', 戌: '午',
  巳: '酉', 酉: '酉', 丑: '酉',
  亥: '卯', 卯: '卯', 未: '卯',
};

function calcShenSha(
  zhi: string,
  dayGan: string,
  yearGan: string,
  yearZhi: string,
  dayZhi: string
): string[] {
  const tags: string[] = [];
  if (TIANYI_MAP[dayGan]?.includes(zhi) || TIANYI_MAP[yearGan]?.includes(zhi)) {
    tags.push('天乙贵人');
  }
  if (WENCHANG_MAP[dayGan] === zhi) tags.push('文昌');
  if (LUSHEN_MAP[dayGan] === zhi) tags.push('禄神');
  if (YANGREN_MAP[dayGan] === zhi) tags.push('羊刃');
  if (TAOHUA_MAP[yearZhi] === zhi || TAOHUA_MAP[dayZhi] === zhi) tags.push('桃花');
  if (YIMA_MAP[yearZhi] === zhi || YIMA_MAP[dayZhi] === zhi) tags.push('驿马');
  if (HUAGAI_MAP[yearZhi] === zhi || HUAGAI_MAP[dayZhi] === zhi) tags.push('华盖');
  if (JIANGXING_MAP[yearZhi] === zhi || JIANGXING_MAP[dayZhi] === zhi) tags.push('将星');
  return tags.slice(0, 3);
}

// 纳音简易查表（用于流年/大运显示）
const NAYIN_60: Record<string, string> = {
  甲子: '海中金', 乙丑: '海中金', 丙寅: '炉中火', 丁卯: '炉中火', 戊辰: '大林木', 己巳: '大林木',
  庚午: '路旁土', 辛未: '路旁土', 壬申: '剑锋金', 癸酉: '剑锋金', 甲戌: '山头火', 乙亥: '山头火',
  丙子: '涧下水', 丁丑: '涧下水', 戊寅: '城头土', 己卯: '城头土', 庚辰: '白蜡金', 辛巳: '白蜡金',
  壬午: '杨柳木', 癸未: '杨柳木', 甲申: '泉中水', 乙酉: '泉中水', 丙戌: '屋上土', 丁亥: '屋上土',
  戊子: '霹雳火', 己丑: '霹雳火', 庚寅: '松柏木', 辛卯: '松柏木', 壬辰: '长流水', 癸巳: '长流水',
  甲午: '砂中金', 乙未: '砂中金', 丙申: '山下火', 丁酉: '山下火', 戊戌: '平地木', 己亥: '平地木',
  庚子: '壁上土', 辛丑: '壁上土', 壬寅: '金箔金', 癸卯: '金箔金', 甲辰: '覆灯火', 乙巳: '覆灯火',
  丙午: '天河水', 丁未: '天河水', 戊申: '大驿土', 己酉: '大驿土', 庚戌: '钗钏金', 辛亥: '钗钏金',
  壬子: '桑柘木', 癸丑: '桑柘木', 甲寅: '大溪水', 乙卯: '大溪水', 丙辰: '沙中土', 丁巳: '沙中土',
  戊午: '天上火', 己未: '天上火', 庚申: '石榴木', 辛酉: '石榴木', 壬戌: '大海水', 癸亥: '大海水',
};

const DAY_MASTER_TRAITS: Record<string, { title: string; personality: string; career: string; love: string; health: string }> = {
  甲: {
    title: '甲木 · 参天栋梁',
    personality: '正直磊落、有责任感与开创意识，骨子里不甘居人之下，认定目标后有极强的向上生长力。',
    career: '适合统筹管理、品牌创建、教育咨询、建筑规划及需要长期壁垒的领域，忌短视投机。',
    love: '重承诺、护短且专一，但有时略显固执直率；学会在亲密关系里示弱，感情会更温润。',
    health: '注意肝胆代谢、肩颈紧绷与用眼疲劳，熬夜对甲木耗损最大。',
  },
  乙: {
    title: '乙木 · 灵秀藤萝',
    personality: '温和细腻、适应力与审美品味出众，看似柔顺实则内心极有韧性，擅长借势与迂回破局。',
    career: '适合美学设计、内容创意、公关协调、医疗疗愈、精品商业及跨界整合岗位。',
    love: '重视情绪共鸣与细水长流的陪伴，敏感体贴，宜选择情绪稳定、能给足安全感的伴侣。',
    health: '留意情绪积郁引发的肠胃或神经性失眠，多接触绿植与户外散步最养元气。',
  },
  丙: {
    title: '丙火 · 烈日明辉',
    personality: '热情坦荡、感染力强、乐于分享，自带舞台光环，做事讲求光明磊落与速度感。',
    career: '适合传播媒体、市场增长、互联网科技、演说培训、文化娱乐与前台核心业务。',
    love: '爱得热烈直接、浪漫大方，最怕冷暴力与猜忌；需要能欣赏你光芒、回应热烈的对象。',
    health: '注意心血管节律、上火口腔炎症与视力疲劳，情绪起伏大时宜静坐降燥。',
  },
  丁: {
    title: '丁火 · 烛照幽微',
    personality: '外柔内炽、洞察力极深、心思缜密且富有同理心，常能在细微处发现他人忽略的真相。',
    career: '适合策略研究、精密技术、金融分析、心理咨询、艺术创作与高客单专业服务。',
    love: '深情执着、重精神契合，内心有高标准；切忌过度内耗猜测，坦诚表达需求更易长久。',
    health: '留意心脏供血、末梢循环与思虑过重导致的浅眠，夜间宜减少蓝光刺激。',
  },
  戊: {
    title: '戊土 · 巍峨高山',
    personality: '沉稳厚重、言出必行、包容度高，是团队和家庭中令人安心的压舱石，遇大事不慌。',
    career: '适合资产配置、工程建设、供应链管理、平台运营、政务与稳健型企业核心管理。',
    love: '忠厚可靠、行动胜过甜言蜜语，但有时节奏偏慢；适当增加生活仪式感会让感情升温。',
    health: '重点养护脾胃消化系统，忌暴饮暴食与久坐不动，规律力量训练最契合戊土。',
  },
  己: {
    title: '己土 · 沃野田园',
    personality: '心思细致、务实低调、亲和力强且极懂人情世故，擅长把复杂凌乱的局面梳理得井井有条。',
    career: '适合精细化运营、财务审计、人力资源、教育服务、健康消费与长周期复利业务。',
    love: '温柔体贴、很会照顾伴侣起居与情绪，但容易委屈自己；保持独立边界反而更受珍惜。',
    health: '关注脾胃运化、湿气代谢与皮肤敏感，饮食宜温热清淡。',
  },
  庚: {
    title: '庚金 · 淬火刚锋',
    personality: '果断刚毅、讲义气、执行力极强，面对压力越挫越勇，讨厌拖泥带水与虚伪敷衍。',
    career: '适合硬核研发、法律风控、投行交易、军警安保、精密制造及需要铁腕破局的岗位。',
    love: '干脆坦荡、保护欲强，不擅迂回哄人；伴侣若能读懂你硬壳下的赤诚，关系会非常稳固。',
    health: '留意呼吸系统、筋骨关节与过度透支精力，适合有节奏的器械或搏击类运动。',
  },
  辛: {
    title: '辛金 · 珠玉清辉',
    personality: '精致敏感、审美独到、自尊心强且追求品质感，言语犀利有分寸，自带清贵气质。',
    career: '适合珠宝时尚、高端金融、精密算法、品牌美学、法律顾问及高附加值专业领域。',
    love: '重眼缘与格调，慢热却深情，在乎被尊重与被细心偏爱；忌在情绪上头时说伤人重话。',
    health: '注意肺部呼吸道、颈椎及换季过敏，保持空气湿润与规律作息。',
  },
  壬: {
    title: '壬水 · 江海奔流',
    personality: '视野开阔、思维敏捷、不拘小节且极具商业嗅觉，喜欢自由流动与探索未知疆域。',
    career: '适合跨境贸易、互联网平台、投资并购、航运物流、战略咨询及全球化流动性行业。',
    love: '风趣潇洒、魅力自然，渴望势均力敌且给足彼此空间的伴侣，忌被过度控制束缚。',
    health: '留意肾脏泌尿系统、腰背劳损与作息昼夜颠倒，多喝温水少冰饮。',
  },
  癸: {
    title: '癸水 · 润物甘露',
    personality: '聪慧灵动、直觉敏锐、共情力极强，外静内慧，擅长以柔克刚、洞悉人心与趋势。',
    career: '适合创意策划、数据分析、人工智能、教育心理、文化出版与轻资产知识变现。',
    love: '细腻浪漫、极具治愈力，但容易因多想而自我拉扯；选择坦率阳光的伴侣最能互补。',
    health: '关注肾气睡眠、内分泌平衡与手脚偏凉，睡前泡脚与冥想对癸水极佳。',
  },
};

const WUXING_GUIDE: Record<WuXing, { colors: string; dir: string; industries: string }> = {
  木: { colors: '青绿、墨绿、翠绿', dir: '正东、东南', industries: '文化教育、设计创意、医疗康养、环保绿能' },
  火: { colors: '朱红、暖橙、绛紫', dir: '正南', industries: '互联网科技、新能源、传媒营销、餐饮美学' },
  土: { colors: '琥珀黄、大地棕、米金', dir: '本地居中、西南、东北', industries: '不动产、资产管理、基建农业、平台运营' },
  金: { colors: '皓白、鎏金、银灰', dir: '正西、西北', industries: '金融证券、精密制造、法律风控、人工智能硬件' },
  水: { colors: '玄黑、藏蓝、深灰', dir: '正北', industries: '跨境贸易、物流航运、数据算法、咨询传播' },
};

export function buildBaziChart(profile: BaziProfile): BaziChartData {
  const trueSolar = computeTrueSolarTime(
    profile.birthDate,
    profile.birthHour,
    profile.birthMinute,
    profile.longitude,
    profile.useTrueSolar
  );

  const [ty, tm, td] = trueSolar.trueSolarDate.split('-').map((n) => parseInt(n, 10));
  const [th, tmin] = trueSolar.trueSolarTime.split(':').map((n) => parseInt(n, 10));

  const solar = Solar.fromYmdHms(ty, tm, td, th, tmin, 0);
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();
  ec.setSect(2); // 问真主流晚子时日柱不提前换日，按 00:00 换日

  const dayGan = ec.getDayGan();
  const dayZhi = ec.getDayZhi();
  const yearGan = ec.getYearGan();
  const yearZhi = ec.getYearZhi();
  const genderTitle: '乾造' | '坤造' = profile.gender === '男' ? '乾造' : '坤造';

  const makePillar = (
    label: string,
    gan: string,
    zhi: string,
    shiShen: string,
    hideGans: string[],
    hideShiShens: string[],
    diShi: string,
    naYin: string,
    xunKong: string
  ): PillarInfo => ({
    label,
    gan,
    zhi,
    ganZhi: `${gan}${zhi}`,
    ganWuXing: GAN_WUXING[gan] ?? '土',
    zhiWuXing: ZHI_WUXING[zhi] ?? '土',
    shiShen,
    hideGan: hideGans.map((g, i) => ({
      gan: g,
      wuXing: GAN_WUXING[g] ?? '土',
      shiShen: hideShiShens[i] ?? getShiShen(dayGan, g),
    })),
    diShi,
    naYin,
    xunKong,
    shenSha: calcShenSha(zhi, dayGan, yearGan, yearZhi, dayZhi),
  });

  const pillars: [PillarInfo, PillarInfo, PillarInfo, PillarInfo] = [
    makePillar(
      '年柱',
      ec.getYearGan(),
      ec.getYearZhi(),
      ec.getYearShiShenGan(),
      ec.getYearHideGan(),
      ec.getYearShiShenZhi(),
      ec.getYearDiShi(),
      ec.getYearNaYin(),
      ec.getYearXunKong()
    ),
    makePillar(
      '月柱',
      ec.getMonthGan(),
      ec.getMonthZhi(),
      ec.getMonthShiShenGan(),
      ec.getMonthHideGan(),
      ec.getMonthShiShenZhi(),
      ec.getMonthDiShi(),
      ec.getMonthNaYin(),
      ec.getMonthXunKong()
    ),
    makePillar(
      '日柱',
      ec.getDayGan(),
      ec.getDayZhi(),
      profile.gender === '男' ? '元男' : '元女',
      ec.getDayHideGan(),
      ec.getDayShiShenZhi(),
      ec.getDayDiShi(),
      ec.getDayNaYin(),
      ec.getDayXunKong()
    ),
    makePillar(
      '时柱',
      ec.getTimeGan(),
      ec.getTimeZhi(),
      ec.getTimeShiShenGan(),
      ec.getTimeHideGan(),
      ec.getTimeShiShenZhi(),
      ec.getTimeDiShi(),
      ec.getTimeNaYin(),
      ec.getTimeXunKong()
    ),
  ];

  // 五行加权打分（月支权重最高，天干次之，其余地支含藏干权重）
  const rawScores: Record<WuXing, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  const rawCounts: Record<WuXing, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };

  pillars.forEach((p, idx) => {
    rawScores[p.ganWuXing] += idx === 2 ? 12 : 10;
    rawCounts[p.ganWuXing] += 1;

    const zhiWeight = idx === 1 ? 30 : 14;
    rawCounts[p.zhiWuXing] += 1;
    if (p.hideGan.length === 1) {
      rawScores[p.hideGan[0].wuXing] += zhiWeight;
    } else if (p.hideGan.length === 2) {
      rawScores[p.hideGan[0].wuXing] += zhiWeight * 0.7;
      rawScores[p.hideGan[1].wuXing] += zhiWeight * 0.3;
    } else if (p.hideGan.length >= 3) {
      rawScores[p.hideGan[0].wuXing] += zhiWeight * 0.6;
      rawScores[p.hideGan[1].wuXing] += zhiWeight * 0.25;
      rawScores[p.hideGan[2].wuXing] += zhiWeight * 0.15;
    } else {
      rawScores[p.zhiWuXing] += zhiWeight;
    }
  });

  const totalScore = Object.values(rawScores).reduce((a, b) => a + b, 0) || 1;
  const wuXingStats: WuXingStat[] = WUXING_ORDER.map((el) => ({
    element: el,
    score: Math.round(rawScores[el]),
    percent: Math.round((rawScores[el] / totalScore) * 100),
    count: rawCounts[el],
  }));

  // 日主旺衰与喜用神推算
  const dmWx = GAN_WUXING[dayGan] ?? '木';
  const dmIdx = WUXING_ORDER.indexOf(dmWx);
  const sealWx = WUXING_ORDER[(dmIdx + 4) % 5]; // 生我（印枭）
  const outputWx = WUXING_ORDER[(dmIdx + 1) % 5]; // 我生（食伤）
  const wealthWx = WUXING_ORDER[(dmIdx + 2) % 5]; // 我克（财星）
  const officerWx = WUXING_ORDER[(dmIdx + 3) % 5]; // 克我（官杀）

  const supportPct = Math.round(((rawScores[dmWx] + rawScores[sealWx]) / totalScore) * 100);
  let strengthLabel: BaziReport['strengthLabel'] = '中和';
  if (supportPct >= 62) strengthLabel = '身旺';
  else if (supportPct >= 53) strengthLabel = '偏旺';
  else if (supportPct <= 34) strengthLabel = '身弱';
  else if (supportPct <= 44) strengthLabel = '偏弱';

  const isStrong = strengthLabel === '身旺' || strengthLabel === '偏旺';
  const isWeak = strengthLabel === '身弱' || strengthLabel === '偏弱';

  let xiYong: WuXing[];
  let jiShen: WuXing[];
  if (isStrong) {
    // 身旺喜克泄耗（官杀、财星、食伤中取最弱互补项）
    const candidates: WuXing[] = [wealthWx, officerWx, outputWx].sort(
      (a, b) => rawScores[a] - rawScores[b]
    );
    xiYong = candidates.slice(0, 2);
    jiShen = [sealWx, dmWx];
  } else if (isWeak) {
    // 身弱喜生扶（印枭、比劫）
    xiYong = [sealWx, dmWx];
    const drainCandidates: WuXing[] = [officerWx, wealthWx, outputWx].sort(
      (a, b) => rawScores[b] - rawScores[a]
    );
    jiShen = drainCandidates.slice(0, 2);
  } else {
    // 中和取五行最弱项调候平衡
    const sorted = [...WUXING_ORDER].sort((a, b) => rawScores[a] - rawScores[b]);
    xiYong = sorted.slice(0, 2);
    jiShen = [sorted[4]];
  }

  // 月令格局简断
  const monthMainShiShen = pillars[1].hideGan[0]?.shiShen || pillars[1].shiShen;
  const patternName =
    monthMainShiShen === '比肩'
      ? '建禄格'
      : monthMainShiShen === '劫财'
        ? '月刃格'
        : `${monthMainShiShen}格`;

  const trait = DAY_MASTER_TRAITS[dayGan] ?? DAY_MASTER_TRAITS['甲'];
  const primaryGuide = WUXING_GUIDE[xiYong[0]];
  const secondGuide = WUXING_GUIDE[xiYong[1] ?? xiYong[0]];

  const report: BaziReport = {
    patternName,
    strengthLabel,
    strengthScore: supportPct,
    dayMasterDesc: trait.title,
    xiYong,
    jiShen,
    luckyColors: `${primaryGuide.colors}（次选：${secondGuide.colors}）`,
    luckyDirections: `${primaryGuide.dir}、${secondGuide.dir}`,
    luckyIndustries: primaryGuide.industries,
    personality: `${trait.personality} 命局月令成「${patternName}」，整体日主${strengthLabel}（生扶占比 ${supportPct}%）。`,
    careerWealth: `${trait.career} 喜用五行为「${xiYong.join('、')}」，职场与投资宜优先向${primaryGuide.dir}方位及「${primaryGuide.industries}」靠拢，顺势而为更易聚财。`,
    loveMarriage: trait.love,
    healthTip: trait.health,
  };

  // 起运与大运流年
  const yun = ec.getYun(profile.gender === '男' ? 1 : 0);
  const startYunDesc = `出生后 ${yun.getStartYear()}年${yun.getStartMonth()}个月${yun.getStartDay()}天 起运`;
  const rawDaYuns = yun.getDaYun();

  const daYunList: DaYunItem[] = rawDaYuns
    .filter((dy) => dy.getGanZhi() && dy.getGanZhi().length === 2)
    .slice(0, 9)
    .map((dy) => {
      const gz = dy.getGanZhi();
      const g = gz[0];
      const z = gz[1];
      const liuNian: LiuNianItem[] = dy.getLiuNian().map((ln) => {
        const lngz = ln.getGanZhi();
        const lg = lngz[0];
        const lz = lngz[1];
        return {
          year: ln.getYear(),
          age: ln.getAge(),
          gan: lg,
          zhi: lz,
          ganZhi: lngz,
          ganWuXing: GAN_WUXING[lg] ?? '土',
          zhiWuXing: ZHI_WUXING[lz] ?? '土',
          ganShiShen: getShiShen(dayGan, lg),
          naYin: NAYIN_60[lngz] ?? '',
        };
      });

      return {
        index: dy.getIndex(),
        startYear: dy.getStartYear(),
        endYear: dy.getEndYear(),
        startAge: dy.getStartAge(),
        endAge: dy.getEndAge(),
        gan: g,
        zhi: z,
        ganZhi: gz,
        ganWuXing: GAN_WUXING[g] ?? '土',
        zhiWuXing: ZHI_WUXING[z] ?? '土',
        ganShiShen: getShiShen(dayGan, g),
        diShi: getChangSheng(dayGan, z),
        naYin: NAYIN_60[gz] ?? '',
        liuNian,
      };
    });

  return {
    profile,
    trueSolar,
    solarStr: `${solar.getYear()}-${String(solar.getMonth()).padStart(2, '0')}-${String(solar.getDay()).padStart(2, '0')} ${String(solar.getHour()).padStart(2, '0')}:${String(solar.getMinute()).padStart(2, '0')}`,
    lunarStr: `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()} ${lunar.getTimeZhi()}时`,
    zodiac: lunar.getYearShengXiao(),
    genderTitle,
    dayMaster: dayGan,
    dayMasterWuXing: dmWx,
    pillars,
    extras: {
      taiYuan: ec.getTaiYuan(),
      taiXi: ec.getTaiXi(),
      mingGong: ec.getMingGong(),
      shenGong: ec.getShenGong(),
    },
    startYunDesc,
    daYunList,
    wuXingStats,
    report,
  };
}

/** 针对选中的大运 + 流年生成岁运简批 */
export function buildLiuNianComment(
  chart: BaziChartData,
  daYun: DaYunItem | null,
  liuNian: LiuNianItem | null
): string {
  if (!liuNian) return '轻点下方任意流年，查看当年大运流年与原局的生克批断。';

  const xiSet = new Set(chart.report.xiYong);
  const jiSet = new Set(chart.report.jiShen);

  const lnGanGood = xiSet.has(liuNian.ganWuXing);
  const lnZhiGood = xiSet.has(liuNian.zhiWuXing);
  const lnBad = jiSet.has(liuNian.ganWuXing) && jiSet.has(liuNian.zhiWuXing);

  let trend = '平顺蓄力之年，宜稳扎稳打、梳理节奏。';
  if (lnGanGood && lnZhiGood) {
    trend = '干支皆入喜用，属于贵人提拔、顺势突破的上佳年份，宜主动争取关键机会。';
  } else if (lnGanGood || lnZhiGood) {
    trend = '岁运喜忌参半，机遇与考验并存；借喜用之势推进主线，同时留意细节风控。';
  } else if (lnBad) {
    trend = '流年五行偏忌，易感压力或计划反复；此年最宜守成蛰伏、沉淀内功，忌盲目加杠杆。';
  }

  const dyPart = daYun
    ? `当前行「${daYun.ganZhi}」大运（${daYun.ganShiShen}主事，${daYun.startAge}~${daYun.endAge}岁），`
    : '';

  return `${dyPart}${liuNian.year} 丙/流年「${liuNian.ganZhi}」（${liuNian.ganShiShen}，${liuNian.age}岁）：${trend}`.replace('丙/流年', '流年');
}
