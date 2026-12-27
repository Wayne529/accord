import type FunctionalAstrolabe from 'iztro/lib/astro/FunctionalAstrolabe';

type PalaceItem = FunctionalAstrolabe['palaces'][number];

export interface ZiweiProfile {
  id: string;
  name: string;
  calendarType: 'solar' | 'lunar';
  date: string; // YYYY-M-D
  timeIndex: number; // 0..12
  gender: '男' | '女';
  isLeapMonth?: boolean;
  /** 1小时颗粒度出生小时 (0..23) */
  birthHour?: number;
  /** 出生分钟 (0..59) */
  birthMinute?: number;
  /** 出生地点名称 */
  birthCity?: string;
  /** 出生地东经度数 */
  birthLongitude?: number;
  /** 是否启用真太阳时校正 */
  useTrueSolarTime?: boolean;
}

export const SHICHEN_OPTIONS: Array<{ index: number; label: string; range: string }> = [
  { index: 0, label: '早子时', range: '00:00-01:00' },
  { index: 1, label: '丑时', range: '01:00-03:00' },
  { index: 2, label: '寅时', range: '03:00-05:00' },
  { index: 3, label: '卯时', range: '05:00-07:00' },
  { index: 4, label: '辰时', range: '07:00-09:00' },
  { index: 5, label: '巳时', range: '09:00-11:00' },
  { index: 6, label: '午时', range: '11:00-13:00' },
  { index: 7, label: '未时', range: '13:00-15:00' },
  { index: 8, label: '申时', range: '15:00-17:00' },
  { index: 9, label: '酉时', range: '17:00-19:00' },
  { index: 10, label: '戌时', range: '19:00-21:00' },
  { index: 11, label: '亥时', range: '21:00-23:00' },
  { index: 12, label: '晚子时', range: '23:00-24:00' },
];

interface StarProfile {
  archetype: string;
  personality: string;
  strength: string;
  blindspot: string;
  career: string;
  wealth: string;
  love: string;
  advice: string;
}

const MAJOR_STAR_INFO: Record<string, StarProfile> = {
  紫微: {
    archetype: '帝王统筹星',
    personality: '自尊心强、有格局与主导欲，自带威仪与审美眼光，习惯掌控大局节奏。',
    strength: '善于全局统筹、凝聚资源与设定高标准，在复杂局面中自带定海神针气场。',
    blindspot: '偶有爱面子、凡事亲力亲为或耳根子略软的倾向，孤军奋战时容易疲惫。',
    career: '适合管理统筹、核心决策、高端品牌、独立创业或担任团队灵魂人物。',
    wealth: '重质不重量，消费偏体面与品质，财源多来自地位提升与资源整合。',
    love: '欣赏优秀有能力的伴侣，感情中注重尊重与势均力敌，忌被轻视。',
    advice: '多用「赋能与倾听」替代事必躬亲，得左辅右弼或好搭档加持时格局倍增。',
  },
  天机: {
    archetype: '智谋策士星',
    personality: '思维敏锐、反应极快、擅长洞察规律与多角度推演，适应力出众。',
    strength: '极擅拆解复杂问题、捕捉趋势先机与跨界连接，脑力变现能力强。',
    blindspot: '思虑过多、容易反复推演错失最佳出手窗口，精力分散时易内耗。',
    career: '适合产品策划、咨询顾问、研发架构、投资分析、教育与跨界整合。',
    wealth: '靠脑力、信息差与灵活应变生财，流动快，需防频繁折腾损耗本金。',
    love: '重精神交流与默契，喜欢聪明有趣的对象，沟通顺畅比形式更重要。',
    advice: '想清楚七分就先小步验证，用「行动反馈」治好过度思虑。',
  },
  太阳: {
    archetype: '光明博爱星',
    personality: '坦荡热情、乐于付出、责任感重，追求光明磊落与被认可的价值感。',
    strength: '感染力强、胸怀宽广、自带舞台感，极易建立公信力与个人影响力。',
    blindspot: '容易替他人操心劳碌、过度透支精力，对亲友大方有时忽略自身边界。',
    career: '适合公关传播、教育培训、法律政务、能源科技、大平台中高层与对外开拓。',
    wealth: '先名后利，名声与专业影响力越大，财源越稳；宜建立固定储蓄机制。',
    love: '付出型伴侣，重家庭责任与正向互动，适合彼此鼓励、阳光直率的相处。',
    advice: '把精力聚焦在真正值得托付的人和事上，先照亮自己再温暖他人。',
  },
  武曲: {
    archetype: '刚毅财星',
    personality: '务实果断、执行力强、重承诺与结果，做事利落干脆、不拖泥带水。',
    strength: '极强的商业落地力、财务纪律与抗压韧性，认准目标便能死磕出成果。',
    blindspot: '处事有时偏直偏硬、少几分委婉缓冲，高压下容易忽略情绪沟通。',
    career: '适合金融财经、工程技术、商业运营、硬核专业领域或独立实业。',
    wealth: '天生正财星，擅长脚踏实地积累与资产经营，重效率与确定性回报。',
    love: '表达含蓄但重行动与担当，宜多给伴侣言语肯定与情绪温度。',
    advice: '刚柔并济是进阶关键，遇事留三分转圜余地，人缘与财运会更顺。',
  },
  天同: {
    archetype: '福泽享乐星',
    personality: '性情温和、重生活美学与情绪体验，同理心强、人缘好，自带松弛福气。',
    strength: '极佳的亲和力与审美直觉，能把日子过出质感，逆境中反能激发惊人韧性。',
    blindspot: '顺境中易求安逸、拖延关键决断，需适度借助外部节点推自己一把。',
    career: '适合文化创意、设计美学、餐饮文旅、心理咨询、服务业或氛围融洽的团队。',
    wealth: '财气平和，不喜高压恶斗，往往在舒适、热爱的赛道上反而更容易细水长流。',
    love: '温柔体贴、重浪漫与陪伴感，追求轻松愉悦、少内耗的亲密关系。',
    advice: '给自己设定适度的外部节奏与里程碑，既享当下清欢又不失跃迁窗口。',
  },
  廉贞: {
    archetype: '次桃花与律令星',
    personality: '爱憎分明、品味独特、有魄力与个人魅力，兼具公关手腕与原则底线。',
    strength: '极高的审美锐度、社交洞察与专注执行力，在复杂博弈中游刃有余。',
    blindspot: '情绪张力较强、容易对自己或亲近之人要求偏苛，忌在情绪上头时做决定。',
    career: '适合商务谈判、创意设计、法务合规、精密技术、品牌营销与高门槛行业。',
    wealth: '敢于在高价值领域博取溢价，需注意合规边界与情绪化消费。',
    love: '感情浓烈深刻，注重心动与灵魂共鸣，占有欲略强，宜保持适度松弛。',
    advice: '把强烈的专注力投入专业与创作，稳住情绪波动便能成大器。',
  },
  天府: {
    archetype: '库藏稳健星',
    personality: '气度沉稳、包容大度、重安全感与秩序，擅长守成、统筹资源与控风险。',
    strength: '自带大局稳重感与财库守成力，遇大事不慌，极受上级与伙伴信赖。',
    blindspot: '有时过于求稳保守，面对全新蓝海机会可能因观望过久而错失先机。',
    career: '适合企业管理、资产配置、供应链运营、大机构核心岗与稳健型创业。',
    wealth: '天生财库星，擅长存钱、保值与长期复利，极少盲目孤注一掷。',
    love: '重视稳定、体面与长期规划，倾向选择踏实可靠、生活品味相近的伴侣。',
    advice: '守成能力极佳，每年给自己留 15% 精力做破圈试水，进退皆从容。',
  },
  太阴: {
    archetype: '阴柔富星',
    personality: '细腻敏锐、审美出众、内心丰富而重细节，外表温润克制，内在规划力强。',
    strength: '极强的洞察细微与长线积累能力，润物细无声地把事业与资产做厚。',
    blindspot: '心思较重，小事容易在心里反复发酵，不擅直接拒绝而暗自委屈。',
    career: '适合财务规划、视觉艺术、内容创作、房产置业、精细化运营与幕后操盘。',
    wealth: '细水长流的富星，利储蓄、不动产与长线稳健资产积累。',
    love: '重情绪价值与细微体贴，慢热但深情，需要安全感与高质量倾听。',
    advice: '学会坦然说出真实边界与需求，别让过度体谅变成自我内耗。',
  },
  贪狼: {
    archetype: '欲望与多才星',
    personality: '悟性高、多才多艺、极富社交魅力与探索欲，对趋势与玄学美学嗅觉敏锐。',
    strength: '极强的跨界学习力、人脉磁场与商业变现天赋，能迅速打通陌生局面。',
    blindspot: '兴趣太广容易分散火力，顺风时易贪多求快，需防半途而废。',
    career: '适合商业拓展、娱乐传媒、设计艺术、市场营销、消费品牌与跨界创业。',
    wealth: '偏财与机会财敏锐，人脉即是财脉，忌贪多嚼不烂。',
    love: '魅力出众、重激情与新鲜感，成熟后更看重价值观同频与共同成长。',
    advice: '「聚焦」是贪狼最强的护身符，把精力收束到一两个核心赛道就能大成。',
  },
  巨门: {
    archetype: '思辨口才星',
    personality: '洞察力极强、善于追根究底、逻辑犀利，不轻信表象，言语有穿透力。',
    strength: '极佳的研究深度、辨伪能力与专业表达力，越需要动脑与口才的领域越出彩。',
    blindspot: '看问题容易先盯隐患、偶有口直心快或过度防备，易惹无谓口舌。',
    career: '适合律师、咨询、媒体评论、学术研究、技术攻坚、培训演讲与深度销售。',
    wealth: '凭口才、专业判断与解决疑难杂症生财，越专精溢价越高。',
    love: '重坦诚与深度对话，忌隐瞒与敷衍，沟通时注意把犀利转化为建设性表达。',
    advice: '善用洞察力去解决问题而非制造焦虑，表达时先暖三分，贵人自来。',
  },
  天相: {
    archetype: '印绶协调星',
    personality: '公正儒雅、重形象与分寸感，极擅长协调各方利益，是天生的把关人。',
    strength: '高情商平衡力、审美品位与可靠履约力，在合作与大平台中极受欢迎。',
    blindspot: '容易受环境与身边人影响，关键时刻有时因顾全大局而犹豫不决。',
    career: '适合项目总监、运营管理、人力行政、公关合作、精品服务与高管副手。',
    wealth: '衣食无忧型，财源随平台与合作关系稳步增长，忌替人盲目作保。',
    love: '体贴周到、重仪式感与生活品质，容易吸引温和体面的伴侣。',
    advice: '选对平台和同行人对你至关重要，原则问题上要敢于亮出清晰底线。',
  },
  天梁: {
    archetype: '荫庇清贵星',
    personality: '成熟老练、富有侠气与长者风范，遇事冷静能逢凶化吉，重原则与清贵。',
    strength: '极强的风控直觉、危机化解力与专业威望，越历练越吃香。',
    blindspot: '原则性强时易显固执或好为人师，有时因过度谨慎而放慢脚步。',
    career: '适合医疗健康、教育公益、风控审计、传统国学、顾问督导与资深专家岗。',
    wealth: '重清誉胜过纯逐利，适合靠专业资历、顾问费与稳健长线收益立身。',
    love: '照顾欲强、偏成熟稳重，注意不要把伴侣当学生说教，多保留平等柔情。',
    advice: '天梁自带「化险为夷」体质，保持开放松弛，少些执念便处处顺遂。',
  },
  七杀: {
    archetype: '将星开创星',
    personality: '独立果敢、意志坚定、敢闯敢拼，不喜束缚与虚与委蛇，抗压能力极强。',
    strength: '极强的破冰开拓力与独立决断力，越是硬骨头越能打出漂亮胜仗。',
    blindspot: '锋芒太露容易孤军奋战，急躁时容易把话说绝，需防过劳透支。',
    career: '适合开疆拓土、业务攻坚、创业掌舵、硬核技术突破与高竞争赛道。',
    wealth: '大开大合型，凭魄力与专业壁垒赚取高回报，须做好风险隔离。',
    love: '爱恨干脆、宁缺毋滥，欣赏独立有骨气的人，切忌在冲动时说重话。',
    advice: '冲刺之后记得定期停下来复盘与结盟，让锋芒有厚盾托底。',
  },
  破军: {
    archetype: '先破后立星',
    personality: '极具革新精神与创造力，不甘平庸、敢于打破旧局，在主动蜕变中跃迁。',
    strength: '强大的从 0 到 1 开创力与敏锐革新眼光，擅长把陈旧格局彻底翻新。',
    blindspot: '容易因厌倦现状而过早推倒重来，财务与精力波动较大，需防消耗战。',
    career: '适合创新研发、产品从 0 到 1、转型操盘、创意艺术与新兴蓝海行业。',
    wealth: '先投入后丰收，流动性强，适合用强制储蓄或稳健资产托底。',
    love: '重真心与突破世俗的默契，相处中要学会珍惜当下，避免因挑剔而折腾。',
    advice: '每次「破局」前先画好「立新」的蓝图，把变革力转化为复利资产。',
  },
};

const MUTAGEN_META: Record<
  string,
  { label: string; short: string; baseEffect: string; yearlyAction: string }
> = {
  禄: {
    label: '化禄',
    short: '福禄顺遂',
    baseEffect: '代表缘分深厚、资源丰沛、顺心与财禄机会，是最容易出彩与收获之处。',
    yearlyAction: '今年核心机会与顺风红利所在，宜主动投入时间精力去放大成果。',
  },
  权: {
    label: '化权',
    short: '掌控突破',
    baseEffect: '代表主动权、执行力、竞争魄力与话语权，宜积极争取主导，凭实力破局。',
    yearlyAction: '今年宜主动争权、定标准、扛关键任务，靠硬实力拿结果。',
  },
  科: {
    label: '化科',
    short: '名声贵人',
    baseEffect: '代表口碑、智慧、文昌考运与解厄贵人，遇事常有体面化解之道。',
    yearlyAction: '今年利考证学习、建立专业口碑、公开表达与结识贵人，遇阻可借口碑化解。',
  },
  忌: {
    label: '化忌',
    short: '执念功课',
    baseEffect: '代表深层执念、在意之处与重点功课；修好边界，反而能化为极强专注力。',
    yearlyAction: '今年最容易焦虑、卡顿或反复折腾的领域，宜降预期、留退路、忌冲动硬扛。',
  },
};

const PALACE_DOMAIN: Record<string, string> = {
  命宫: '个人状态、核心心态与整体走向',
  兄弟: '同辈合作、亲近伙伴与现金流周转',
  夫妻: '亲密关系、伴侣互动与核心拍档',
  子女: '创意产出、下属合作、子女与休闲享乐',
  财帛: '赚钱模式、现金流入与理财消费',
  疾厄: '精力体能、睡眠作息与压力承载',
  迁移: '外出差旅、异地机遇、社会曝光与贵人',
  仆役: '人脉圈层、团队协作与外部助力',
  官禄: '事业推进、职场定位与核心产出',
  田宅: '居家环境、不动产与家庭资产蓄水池',
  福德: '精神松弛度、情绪价值与内在福气',
  父母: '长辈上司、制度考核与文书契约',
};

export interface PatternMatch {
  name: string;
  level: '上格' | '特色格' | '提示';
  desc: string;
}

export interface YearlyMutagenDetail {
  mutagen: string;
  starName: string;
  palaceName: string;
  advice: string;
}

export interface YearlyForecast {
  year: number;
  ganZhi: string;
  yearlySoulPalace: string;
  decadalPalace: string;
  decadalRange: [number, number];
  themeTag: string;
  overview: string;
  decadalSummary: string;
  yearlyMutagens: YearlyMutagenDetail[];
  decadalMutagens: YearlyMutagenDetail[];
  actionPlan: {
    career: string;
    wealth: string;
    love: string;
    caution: string;
  };
  dosAndDonts: {
    dos: string[];
    donts: string[];
  };
  decadalTimeline: Array<{
    range: [number, number];
    palaceName: string;
    ganZhi: string;
    stars: string;
    isCurrent: boolean;
  }>;
}

export interface AnalysisSection {
  key: string;
  title: string;
  palaceRef: string;
  summary: string;
  points: string[];
}

export interface FullZiweiAnalysis {
  patterns: PatternMatch[];
  mutagenHighlights: Array<{
    mutagen: string;
    starName: string;
    palaceName: string;
    desc: string;
  }>;
  yearlyForecast: YearlyForecast;
  sections: AnalysisSection[];
}

/** 获取某宫有效主星（若为空宫，专业借用对宫主星） */
export function getEffectiveMajorStars(
  astrolabe: FunctionalAstrolabe,
  palaceIndex: number
): { stars: PalaceItem['majorStars']; borrowed: boolean; fromPalace?: string } {
  const palace = astrolabe.palaces[palaceIndex];
  if (palace.majorStars.length > 0) {
    return { stars: palace.majorStars, borrowed: false };
  }
  const oppIndex = (palaceIndex + 6) % 12;
  const oppPalace = astrolabe.palaces[oppIndex];
  return {
    stars: oppPalace.majorStars,
    borrowed: true,
    fromPalace: oppPalace.name,
  };
}

/** 获取三方四正宫位索引 */
export function getSanfangIndices(index: number): {
  self: number;
  opposite: number;
  triA: number;
  triB: number;
} {
  return {
    self: index,
    opposite: (index + 6) % 12,
    triA: (index + 4) % 12,
    triB: (index + 8) % 12,
  };
}

function findPalaceByName(astrolabe: FunctionalAstrolabe, name: string): PalaceItem {
  return astrolabe.palaces.find((p) => p.name === name) ?? astrolabe.palaces[0];
}

/** 在全盘中反查某颗星落入原局哪一宫 */
function locateStarPalace(astrolabe: FunctionalAstrolabe, starName: string): PalaceItem | null {
  for (const p of astrolabe.palaces) {
    if (
      p.majorStars.some((s) => s.name === starName) ||
      p.minorStars.some((s) => s.name === starName)
    ) {
      return p;
    }
  }
  return null;
}

/** 按运限宫名数组反查流年/大限某功能宫对应的原局宫位 */
function findHoroscopePalace(
  astrolabe: FunctionalAstrolabe,
  palaceNames: string[],
  targetName: string
): PalaceItem {
  const idx = palaceNames.indexOf(targetName);
  return astrolabe.palaces[idx >= 0 ? idx : 0];
}

/** 生成完整离线深度命盘与流年运势分析报告 */
export function analyzeAstrolabe(
  astrolabe: FunctionalAstrolabe,
  targetYear: number
): FullZiweiAnalysis {
  const soulPalace = findPalaceByName(astrolabe, '命宫');
  const bodyPalace = astrolabe.palaces.find((p) => p.isBodyPalace) ?? soulPalace;
  const careerPalace = findPalaceByName(astrolabe, '官禄');
  const wealthPalace = findPalaceByName(astrolabe, '财帛');
  const lovePalace = findPalaceByName(astrolabe, '夫妻');
  const travelPalace = findPalaceByName(astrolabe, '迁移');
  const fortunePalace = findPalaceByName(astrolabe, '福德');

  const soulEff = getEffectiveMajorStars(astrolabe, soulPalace.index);
  const sf = getSanfangIndices(soulPalace.index);
  const sanfangPalaces = [sf.self, sf.opposite, sf.triA, sf.triB].map(
    (i) => astrolabe.palaces[i]
  );
  const sanfangMajorNames = new Set<string>(
    sanfangPalaces.flatMap((p) => p.majorStars.map((s) => s.name))
  );
  const sanfangMinorNames = new Set<string>(
    sanfangPalaces.flatMap((p) => p.minorStars.map((s) => s.name))
  );
  const sanfangMutagens = new Set<string>(
    sanfangPalaces.flatMap((p) =>
      [...p.majorStars, ...p.minorStars]
        .map((s) => s.mutagen)
        .filter((m): m is NonNullable<typeof m> => Boolean(m))
    )
  );

  // 1. 经典格局识别
  const patterns: PatternMatch[] = [];

  if (soulEff.borrowed) {
    patterns.push({
      name: '命无正曜 · 借星安宫',
      level: '特色格',
      desc: `命宫为空宫，借对宫（${soulEff.fromPalace}宫）的「${soulEff.stars
        .map((s) => s.name)
        .join('、')}」为用。此类命格适应力与可塑性极强，极受环境、圈层与大限影响，宜借势高能平台发展。`,
    });
  }

  if (
    sanfangMajorNames.has('七杀') &&
    sanfangMajorNames.has('破军') &&
    sanfangMajorNames.has('贪狼')
  ) {
    patterns.push({
      name: '杀破狼格',
      level: '特色格',
      desc: '命宫三方四正会齐七杀、破军、贪狼，天生具备开创力与破局胆识，人生动中求变、敢闯敢拼，在变化与挑战中反易成就非凡。',
    });
  }

  if (
    ['天机', '太阴', '天同', '天梁'].filter((n) => sanfangMajorNames.has(n)).length >= 3
  ) {
    patterns.push({
      name: '机月同梁格',
      level: '上格',
      desc: '三方会聚机、月、同、梁等文智稳健之星，擅长策划、专业深耕与制度化运作，在大平台、专业机构或长期主义赛道中极易步步高升。',
    });
  }

  if (sanfangMajorNames.has('紫微') && sanfangMajorNames.has('天府')) {
    const samePalace =
      soulPalace.majorStars.some((s) => s.name === '紫微') &&
      soulPalace.majorStars.some((s) => s.name === '天府');
    patterns.push({
      name: samePalace ? '紫府同宫格' : '紫府朝垣格',
      level: '上格',
      desc: '帝星紫微与库星天府相会，兼具统筹魄力与守成底蕴，气度宽厚、食禄丰盈，一生贵人缘与事业根基扎实。',
    });
  }

  if (sanfangMajorNames.has('天府') && sanfangMajorNames.has('天相')) {
    patterns.push({
      name: '府相朝垣格',
      level: '上格',
      desc: '天府与天相在三方会照，为人重情义、稳重得体，极擅资源协调与长期经营，衣禄安稳且易得长辈上司赏识。',
    });
  }

  if (sanfangMajorNames.has('太阳') && sanfangMajorNames.has('太阴')) {
    patterns.push({
      name: '日月交辉格',
      level: '上格',
      desc: '太阳主外显才华、太阴主内敛积累，日月同会三方，兼具视野格局与细腻审美，名利兼修。',
    });
  }

  if (
    sanfangMutagens.has('禄') &&
    sanfangMutagens.has('权') &&
    sanfangMutagens.has('科')
  ) {
    patterns.push({
      name: '三奇嘉会格',
      level: '上格',
      desc: '化禄、化权、化科齐会命宫三方，名声、实力与财禄相互成就，是紫微斗数中极为难得的贵显格局。',
    });
  }

  if (
    sanfangMajorNames.has('紫微') &&
    (sanfangMinorNames.has('左辅') ||
      sanfangMinorNames.has('右弼') ||
      sanfangMinorNames.has('天魁') ||
      sanfangMinorNames.has('天钺'))
  ) {
    patterns.push({
      name: '君臣庆会 · 贵人护持',
      level: '上格',
      desc: '命局主星得辅弼魁钺等吉星相助，关键节点常遇提拔与得力搭档，适合带团队与整合外部资源。',
    });
  }

  if (
    soulPalace.majorStars.some((s) => s.name === '贪狼') &&
    (soulPalace.minorStars.some((s) => s.name === '火星') ||
      soulPalace.minorStars.some((s) => s.name === '铃星'))
  ) {
    patterns.push({
      name: '火贪 / 铃贪格',
      level: '特色格',
      desc: '贪狼遇火铃激发爆发力，具备敏锐商机嗅觉与横发机遇，抓准风口时容易实现跨越式跃升，同时须注意见好就收。',
    });
  }

  if (patterns.length === 0) {
    const names = soulEff.stars.map((s) => s.name).join('、') || '群星';
    patterns.push({
      name: `${names}坐命格`,
      level: '特色格',
      desc: `以「${names}」为核心主导命局，气场纯粹清晰，顺应主星天赋发力即可走出极具辨识度的个人路径。`,
    });
  }

  // 2. 生年四化全盘扫描
  const mutagenHighlights: FullZiweiAnalysis['mutagenHighlights'] = [];
  for (const p of astrolabe.palaces) {
    for (const st of [...p.majorStars, ...p.minorStars]) {
      if (st.mutagen && MUTAGEN_META[st.mutagen]) {
        const m = MUTAGEN_META[st.mutagen];
        mutagenHighlights.push({
          mutagen: st.mutagen,
          starName: st.name,
          palaceName: p.name,
          desc: `${st.name}${m.label}落「${p.name}宫」（${PALACE_DOMAIN[p.name] ?? p.name}）：${m.baseEffect}`,
        });
      }
    }
  }
  const order = ['禄', '权', '科', '忌'];
  mutagenHighlights.sort((a, b) => order.indexOf(a.mutagen) - order.indexOf(b.mutagen));

  // 3. 深度流年与大限运势推演
  const horo = astrolabe.horoscope(new Date(targetYear, 5, 15));
  const decadalPalace = astrolabe.palaces[horo.decadal.index];
  const yearlyPalace = astrolabe.palaces[horo.yearly.index];
  const mutagenKeys = ['禄', '权', '科', '忌'] as const;

  const mapMutagens = (starList: string[], isYearly: boolean): YearlyMutagenDetail[] =>
    starList.map((starName, idx) => {
      const mKey = mutagenKeys[idx];
      const meta = MUTAGEN_META[mKey];
      const located = locateStarPalace(astrolabe, starName);
      const pName = located ? located.name : '原局';
      const domain = located ? PALACE_DOMAIN[located.name] ?? located.name : '';
      return {
        mutagen: mKey,
        starName,
        palaceName: pName,
        advice: isYearly
          ? `${starName}化${mKey}落原局「${pName}宫」（${domain}）：${meta.yearlyAction}`
          : `十年${starName}化${mKey}落「${pName}宫」（${domain}）：${meta.baseEffect}`,
      };
    });

  const yearlyMutagens = mapMutagens(horo.yearly.mutagen, true);
  const decadalMutagens = mapMutagens(horo.decadal.mutagen, false);

  const ySoulEff = getEffectiveMajorStars(astrolabe, yearlyPalace.index);
  const yCareerPalace = findHoroscopePalace(astrolabe, horo.yearly.palaceNames, '官禄');
  const yWealthPalace = findHoroscopePalace(astrolabe, horo.yearly.palaceNames, '财帛');
  const yLovePalace = findHoroscopePalace(astrolabe, horo.yearly.palaceNames, '夫妻');

  const yCareerEff = getEffectiveMajorStars(astrolabe, yCareerPalace.index);
  const yWealthEff = getEffectiveMajorStars(astrolabe, yWealthPalace.index);
  const yLoveEff = getEffectiveMajorStars(astrolabe, yLovePalace.index);

  const yLuPalace = yearlyMutagens[0]?.palaceName ?? '原局';
  const yQuanPalace = yearlyMutagens[1]?.palaceName ?? '原局';
  const yKePalace = yearlyMutagens[2]?.palaceName ?? '原局';
  const yJiPalace = yearlyMutagens[3]?.palaceName ?? '原局';

  // 年度基调定性
  const ySoulNames = ySoulEff.stars.map((s) => s.name);
  let themeTag = '稳中求进年';
  if (ySoulNames.some((n) => ['七杀', '破军', '贪狼'].includes(n))) {
    themeTag = '破局跃迁年';
  } else if (ySoulNames.some((n) => ['紫微', '太阳', '天府', '武曲'].includes(n))) {
    themeTag = '顺势掌局年';
  } else if (ySoulNames.some((n) => ['天机', '太阴', '天同', '天梁'].includes(n))) {
    themeTag = '蓄力深耕年';
  }

  const decadalEff = getEffectiveMajorStars(astrolabe, decadalPalace.index);
  const decadalTimeline = [...astrolabe.palaces]
    .sort((a, b) => a.decadal.range[0] - b.decadal.range[0])
    .slice(0, 8)
    .map((p) => ({
      range: p.decadal.range as [number, number],
      palaceName: p.name,
      ganZhi: `${p.heavenlyStem}${p.earthlyBranch}`,
      stars: p.majorStars.map((s) => s.name).join('·') || '空宫',
      isCurrent: p.index === decadalPalace.index,
    }));

  const yearlyForecast: YearlyForecast = {
    year: targetYear,
    ganZhi: `${horo.yearly.heavenlyStem}${horo.yearly.earthlyBranch}年`,
    yearlySoulPalace: yearlyPalace.name,
    decadalPalace: decadalPalace.name,
    decadalRange: decadalPalace.decadal.range as [number, number],
    themeTag,
    overview: `${targetYear}（${horo.yearly.heavenlyStem}${horo.yearly.earthlyBranch}年）流年命宫叠入原局「${yearlyPalace.name}宫」，由「${ySoulNames.join('、') || '借星'}」主导年度气场。今年核心顺风口在「${yLuPalace}宫」（化禄）与「${yQuanPalace}宫」（化权），而「${yJiPalace}宫」（化忌）则是需要重点稳住节奏与防消耗的功课位。`,
    decadalSummary: `你当前正处于「${decadalPalace.name}宫」十年大限（${decadalPalace.decadal.range[0]}–${decadalPalace.decadal.range[1]} 虚岁），大限主星为「${decadalEff.stars
      .map((s) => s.name)
      .join('、')}」。这十年的底层主题围绕「${PALACE_DOMAIN[decadalPalace.name] ?? decadalPalace.name}」展开，流年所有的起伏都是在这十年大背景下的阶段性演进。`,
    yearlyMutagens,
    decadalMutagens,
    actionPlan: {
      career: `流年官禄叠入原局「${yCareerPalace.name}宫」（${yCareerEff.stars
        .map((s) => s.name)
        .join('、')}）。${
        yCareerEff.stars[0] && MAJOR_STAR_INFO[yCareerEff.stars[0].name]
          ? MAJOR_STAR_INFO[yCareerEff.stars[0].name].career
          : '宜稳扎稳打推进核心目标。'
      } 结合流年${horo.yearly.mutagen[1]}化权落「${yQuanPalace}宫」，今年在相关事务上可更果断争取主导权。`,
      wealth: `流年财帛叠入原局「${yWealthPalace.name}宫」（${yWealthEff.stars
        .map((s) => s.name)
        .join('、')}）。${
        yWealthEff.stars[0] && MAJOR_STAR_INFO[yWealthEff.stars[0].name]
          ? MAJOR_STAR_INFO[yWealthEff.stars[0].name].wealth
          : '宜注重现金流平衡。'
      } 顺风财缘偏向「${yLuPalace}宫」方向，但涉及「${yJiPalace}宫」相关支出或承诺时务必留足安全垫。`,
      love: `流年夫妻叠入原局「${yLovePalace.name}宫」（${yLoveEff.stars
        .map((s) => s.name)
        .join('、')}）。${
        yLoveEff.stars[0] && MAJOR_STAR_INFO[yLoveEff.stars[0].name]
          ? MAJOR_STAR_INFO[yLoveEff.stars[0].name].love
          : '重坦诚沟通与松弛相处。'
      }`,
      caution: `年度重点防雷：流年${horo.yearly.mutagen[3]}化忌引动「${yJiPalace}宫」（${PALACE_DOMAIN[yJiPalace] ?? yJiPalace}），此领域最忌急躁拍板、情绪化硬扛或过度透支；遇卡点时善用「${yKePalace}宫」（化科）的理性沟通、专业背书与贵人协调来化解。`,
    },
    dosAndDonts: {
      dos: [
        `顺势深耕「${yLuPalace}宫」与「${yQuanPalace}宫」对应的机会，把精力投在有正反馈的方向。`,
        `借助「${yKePalace}宫」化科能量，多做专业输出、复盘总结与高质量社交，口碑会带来实质贵人。`,
        `对照「${decadalPalace.name}宫」十年大限目标做年度拆解，确保今年动作服务于中长期积累。`,
      ],
      donts: [
        `忌在「${yJiPalace}宫」相关议题上强求完美或赌气决策，给关键决定留出 48 小时冷静期。`,
        `忌同时开启过多支线消耗精力，流年气场越聚焦越容易出实质结果。`,
      ],
    },
    decadalTimeline,
  };

  // 4. 六大维度详细解读（含优势、盲区、吉煞组合）
  const buildDetailedReading = (palace: PalaceItem, aspect: keyof StarProfile) => {
    const eff = getEffectiveMajorStars(astrolabe, palace.index);
    const starNames = eff.stars
      .map(
        (s) =>
          `${s.name}${s.brightness ? `(${s.brightness})` : ''}${s.mutagen ? `[化${s.mutagen}]` : ''}`
      )
      .join('、');

    const lines: string[] = [];
    if (eff.borrowed) {
      lines.push(`本宫空宫，借对宫「${eff.fromPalace}宫」主星：${starNames}。`);
    } else {
      lines.push(`坐守主星：${starNames}。`);
    }

    eff.stars.forEach((s) => {
      const info = MAJOR_STAR_INFO[s.name];
      if (!info) return;
      lines.push(`${s.name}（${info.archetype}）：${info[aspect]}`);
      if (aspect === 'personality') {
        lines.push(`核心优势：${info.strength}`);
        lines.push(`潜在盲区：${info.blindspot}`);
      }
    });

    const goodMinors = palace.minorStars
      .filter((s) =>
        ['左辅', '右弼', '文昌', '文曲', '天魁', '天钺', '禄存', '天马'].includes(s.name)
      )
      .map((s) => s.name);
    const toughMinors = palace.minorStars
      .filter((s) => ['擎羊', '陀罗', '火星', '铃星', '地空', '地劫'].includes(s.name))
      .map((s) => s.name);

    if (goodMinors.length > 0) {
      lines.push(`吉星加持（${goodMinors.join('、')}）：自带顺缘、才气或贵人助力，关键时刻易逢托举。`);
    }
    if (toughMinors.length > 0) {
      lines.push(`煞星砥砺（${toughMinors.join('、')}）：易有波折、节奏突变或心理拉扯，宜提前留好缓冲预案。`);
    }

    return lines;
  };

  const sections: AnalysisSection[] = [
    {
      key: 'personality',
      title: '本命性格与天赋底色',
      palaceRef: `命宫(${soulPalace.earthlyBranch}) · 身宫(${bodyPalace.name})`,
      summary: `五行局为「${astrolabe.fiveElementsClass}」，命主${astrolabe.soul}、身主${astrolabe.body}；后天身宫落「${bodyPalace.name}宫」，中晚年重心与成就感将愈发向「${PALACE_DOMAIN[bodyPalace.name] ?? bodyPalace.name}」聚拢。`,
      points: [
        ...buildDetailedReading(soulPalace, 'personality'),
        ...soulEff.stars
          .map((s) => MAJOR_STAR_INFO[s.name]?.advice)
          .filter(Boolean)
          .map((a) => `修行心法：${a}`),
      ],
    },
    {
      key: 'career',
      title: '事业发展与官禄格局',
      palaceRef: `官禄宫(${careerPalace.earthlyBranch})`,
      summary: '官禄宫揭示你最顺手的职场生态、核心竞争力壁垒与升迁突破路径。',
      points: buildDetailedReading(careerPalace, 'career'),
    },
    {
      key: 'wealth',
      title: '财富格局与理财策略',
      palaceRef: `财帛宫(${wealthPalace.earthlyBranch})`,
      summary: '财帛宫看生财方式与现金流特征，结合生年化禄/化忌可看清聚财与漏财关键。',
      points: buildDetailedReading(wealthPalace, 'wealth'),
    },
    {
      key: 'love',
      title: '感情观与亲密关系',
      palaceRef: `夫妻宫(${lovePalace.earthlyBranch}) · 福德宫(${fortunePalace.earthlyBranch})`,
      summary: '夫妻宫看理想伴侣画像与亲密互动模式，福德宫决定内在安全感与幸福底色。',
      points: buildDetailedReading(lovePalace, 'love'),
    },
    {
      key: 'social',
      title: '外出发展与贵人运',
      palaceRef: `迁移宫(${travelPalace.earthlyBranch})`,
      summary: '迁移宫反映你在外的社交气场、异地/跨界机遇以及出门遇贵人的机缘。',
      points: buildDetailedReading(travelPalace, 'advice'),
    },
  ];

  return { patterns, mutagenHighlights, yearlyForecast, sections };
}

/** 单宫点击即时解析 */
export function analyzeSinglePalace(
  astrolabe: FunctionalAstrolabe,
  palaceIndex: number
): {
  title: string;
  domain: string;
  starsLine: string;
  details: string[];
} {
  const palace = astrolabe.palaces[palaceIndex];
  const eff = getEffectiveMajorStars(astrolabe, palaceIndex);
  const sf = getSanfangIndices(palaceIndex);

  const starsLine = eff.stars
    .map(
      (s) =>
        `${s.name}${s.brightness ? `(${s.brightness})` : ''}${s.mutagen ? `·化${s.mutagen}` : ''}`
    )
    .join('、');

  const details: string[] = [];
  if (eff.borrowed) {
    details.push(`此宫无主星，借对宫「${eff.fromPalace}宫」主星（${starsLine}）同参。`);
  }

  eff.stars.forEach((s) => {
    const info = MAJOR_STAR_INFO[s.name];
    if (!info) return;
    if (palace.name === '官禄') details.push(`${s.name}：${info.career}`);
    else if (palace.name === '财帛' || palace.name === '田宅')
      details.push(`${s.name}：${info.wealth}`);
    else if (palace.name === '夫妻') details.push(`${s.name}：${info.love}`);
    else details.push(`${s.name}（${info.archetype}）：${info.personality}`);
  });

  [...palace.majorStars, ...palace.minorStars].forEach((s) => {
    if (s.mutagen && MUTAGEN_META[s.mutagen]) {
      const m = MUTAGEN_META[s.mutagen];
      details.push(`生年${s.name}${m.label}：${m.baseEffect}`);
    }
  });

  const sfNames = [sf.opposite, sf.triA, sf.triB]
    .map((idx) => {
      const p = astrolabe.palaces[idx];
      const ms = p.majorStars.map((s) => s.name).join('/') || '空宫';
      return `${p.name}(${ms})`;
    })
    .join(' · ');
  details.push(`三方四正会照：${sfNames}。`);

  return {
    title: `${palace.name}宫 · ${palace.heavenlyStem}${palace.earthlyBranch}`,
    domain: PALACE_DOMAIN[palace.name] ?? '',
    starsLine: starsLine || '空宫',
    details,
  };
}

/** 导出专业结构化命盘文本（一键复制给 AI 深度追问） */
export function exportAstrolabeText(
  astrolabe: FunctionalAstrolabe,
  profileName: string,
  targetYear: number
): string {
  const horo = astrolabe.horoscope(new Date(targetYear, 5, 15));
  const lines: string[] = [
    `【顺意 · 紫微斗数命盘】`,
    `命主：${profileName || '未命名'}（${astrolabe.gender}）`,
    `阳历：${astrolabe.solarDate} ${astrolabe.time}（${astrolabe.timeRange}）`,
    `农历：${astrolabe.lunarDate}`,
    `四柱：${astrolabe.chineseDate}`,
    `五行局：${astrolabe.fiveElementsClass} | 命主：${astrolabe.soul} | 身主：${astrolabe.body}`,
    `当前大限：${astrolabe.palaces[horo.decadal.index].name}宫（四化：禄-${horo.decadal.mutagen[0]} 权-${horo.decadal.mutagen[1]} 科-${horo.decadal.mutagen[2]} 忌-${horo.decadal.mutagen[3]}）`,
    `${targetYear}流年：${horo.yearly.heavenlyStem}${horo.yearly.earthlyBranch}年，流命在原局${astrolabe.palaces[horo.yearly.index].name}宫（四化：禄-${horo.yearly.mutagen[0]} 权-${horo.yearly.mutagen[1]} 科-${horo.yearly.mutagen[2]} 忌-${horo.yearly.mutagen[3]}）`,
    ``,
    `【十二宫星曜分布】`,
  ];

  astrolabe.palaces.forEach((p) => {
    const majors =
      p.majorStars
        .map((s) => `${s.name}${s.brightness || ''}${s.mutagen ? `[化${s.mutagen}]` : ''}`)
        .join('、') || '空宫';
    const minors = p.minorStars
      .map((s) => `${s.name}${s.mutagen ? `[化${s.mutagen}]` : ''}`)
      .join('、');
    lines.push(
      `- ${p.name}宫${p.isBodyPalace ? '[身宫]' : ''}（${p.heavenlyStem}${p.earthlyBranch}，大限${p.decadal.range[0]}-${p.decadal.range[1]}）：主星[${majors}]${minors ? ` | 辅煞[${minors}]` : ''}`
    );
  });

  return lines.join('\n');
}
