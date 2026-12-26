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
  career: string;
  wealth: string;
  love: string;
  advice: string;
}

const MAJOR_STAR_INFO: Record<string, StarProfile> = {
  紫微: {
    archetype: '帝王统筹星',
    personality: '自尊心强、有格局与主导欲，自带威仪与审美眼光，喜欢掌控节奏而非被动听命。',
    career: '适合管理统筹、核心决策、高端品牌、独立创业或担任团队灵魂人物。',
    wealth: '重质不重量，消费偏体面与品质，财源多来自地位提升与资源整合。',
    love: '欣赏优秀有能力的伴侣，感情中注重尊重与势均力敌，忌被轻视。',
    advice: '多用「赋能与倾听」替代事必躬亲，得左辅右弼或好搭档加持时格局倍增。',
  },
  天机: {
    archetype: '智谋策士星',
    personality: '思维敏锐、反应极快、擅长洞察规律与多角度推演，缺点是思虑过多、偶有犹豫。',
    career: '适合产品策划、咨询顾问、研发架构、投资分析、教育与跨界整合。',
    wealth: '靠脑力、信息差与灵活应变生财，流动快，需防频繁折腾损耗本金。',
    love: '重精神交流与默契，喜欢聪明有趣的对象，沟通顺畅比形式更重要。',
    advice: '想清楚七分就先行动，用小步验证治好「过度推演」。',
  },
  太阳: {
    archetype: '光明博爱星',
    personality: '坦荡热情、乐于付出、责任感重，喜欢光明磊落与被认可的价值感，易操心劳碌。',
    career: '适合公关传播、教育培训、法律政务、能源科技、大平台中高层与对外开拓。',
    wealth: '先名后利，名声与专业影响力越大，财源越稳；对亲友大方，需学会守财。',
    love: '付出型伴侣，重家庭责任与正向互动，适合彼此鼓励、阳光直率的相处。',
    advice: '把精力聚焦在真正值得托付的人和事上，避免过度消耗自己去照亮所有人。',
  },
  武曲: {
    archetype: '刚毅财星',
    personality: '务实果断、执行力强、重承诺与结果，做事利落不拖泥带水，有时显得偏硬或少柔情。',
    career: '适合金融财经、工程技术、商业运营、硬核专业领域或独立实业。',
    wealth: '天生正财星，擅长脚踏实地积累与资产经营，重效率与确定性回报。',
    love: '表达含蓄但重行动与担当，宜多给伴侣言语肯定与情绪温度。',
    advice: '刚柔并济是进阶关键，遇事留三分转圜余地，人缘与财运会更顺。',
  },
  天同: {
    archetype: '福泽享乐星',
    personality: '性情温和、重生活美学与情绪体验，同理心强、人缘好，逆境中反能激发出韧性。',
    career: '适合文化创意、设计美学、餐饮文旅、心理咨询、服务业或氛围融洽的团队。',
    wealth: '财气平和，不喜高压恶斗，往往在舒适、热爱的赛道上反而更容易细水长流。',
    love: '温柔体贴、重浪漫与陪伴感，追求轻松愉悦、少内耗的亲密关系。',
    advice: '给自己设定适度的外部节奏与目标，避免过于安逸而错失跃迁窗口。',
  },
  廉贞: {
    archetype: '次桃花与律令星',
    personality: '爱憎分明、品味独特、有魄力与个人魅力，兼具公关手腕与原则底线，情绪张力较强。',
    career: '适合商务谈判、创意设计、法务合规、精密技术、品牌营销与高门槛行业。',
    wealth: '敢于在高价值领域博取溢价，需注意合规边界与情绪化消费。',
    love: '感情浓烈深刻，注重心动与灵魂共鸣，占有欲略强，宜保持适度松弛。',
    advice: '把强烈的专注力投入专业与创作，稳住情绪波动便能成大器。',
  },
  天府: {
    archetype: '库藏稳健星',
    personality: '气度沉稳、包容大度、重安全感与秩序，擅长守成、统筹资源与把控风险。',
    career: '适合企业管理、资产配置、供应链运营、大机构核心岗与稳健型创业。',
    wealth: '天生财库星，擅长存钱、保值与长期复利，极少盲目孤注一掷。',
    love: '重视稳定、体面与长期规划，倾向选择踏实可靠、生活品味相近的伴侣。',
    advice: '守成能力极佳，适时给自己一点破圈尝试，避免因过度求稳错过新风口。',
  },
  太阴: {
    archetype: '阴柔富星',
    personality: '细腻敏锐、审美出众、内心丰富而重细节，外表温润克制，内在有很强的规划力。',
    career: '适合财务规划、视觉艺术、内容创作、房产置业、精细化运营与幕后操盘。',
    wealth: '细水长流的富星，利储蓄、不动产与长线稳健资产积累。',
    love: '重情绪价值与细微体贴，慢热但深情，需要安全感与高质量倾听。',
    advice: '别把小事放在心里反复发酵，学会坦然表达需求，身心会轻盈许多。',
  },
  贪狼: {
    archetype: '欲望与多才星',
    personality: '悟性高、多才多艺、极富社交魅力与探索欲，对玄学、艺术、商业趋势都有敏锐嗅觉。',
    career: '适合商业拓展、娱乐传媒、设计艺术、市场营销、消费品牌与跨界创业。',
    wealth: '偏财与机会财敏锐，人脉即是财脉，忌贪多嚼不烂。',
    love: '魅力出众、重激情与新鲜感，成熟后更看重价值观同频与共同成长。',
    advice: '「聚焦」是贪狼最强的护身符，把十个兴趣收束到一两个核心赛道就能大成。',
  },
  巨门: {
    archetype: '思辨口才星',
    personality: '洞察力极强、善于追根究底、逻辑犀利，不轻信表象，言语有穿透力，容易想得偏深。',
    career: '适合律师、咨询、媒体评论、学术研究、技术攻坚、培训演讲与深度销售。',
    wealth: '凭口才、专业判断与解决疑难杂症生财，越专精溢价越高。',
    love: '重坦诚与深度对话，忌隐瞒与敷衍，沟通时注意把犀利转化为建设性表达。',
    advice: '善用洞察力去解决问题而非制造焦虑，少一分质疑、多一分表达善意，贵人自来。',
  },
  天相: {
    archetype: '印绶协调星',
    personality: '公正儒雅、重形象与分寸感，极擅长协调各方利益，是天生的好搭档与把关人。',
    career: '适合项目总监、运营管理、人力行政、公关合作、精品服务与高管副手。',
    wealth: '衣食无忧型，财源随平台与合作关系稳步增长，忌替人盲目作保。',
    love: '体贴周到、重仪式感与生活品质，容易吸引温和体面的伴侣。',
    advice: '选对平台和同行人对你至关重要，关键时刻也要敢于坚持自己的主见。',
  },
  天梁: {
    archetype: '荫庇清贵星',
    personality: '成熟老练、富有侠气与长者风范，遇事冷静能逢凶化吉，重原则与精神清贵。',
    career: '适合医疗健康、教育公益、风控审计、传统国学、顾问督导与资深专家岗。',
    wealth: '重清誉胜过纯逐利，适合靠专业资历、顾问费与稳健长线收益立身。',
    love: '照顾欲强、偏成熟稳重，注意不要把伴侣当学生说教，多保留平等柔情。',
    advice: '天梁有极强的「化险为夷」体质，保持开放心态，少些固执便处处顺遂。',
  },
  七杀: {
    archetype: '将星开创星',
    personality: '独立果敢、意志坚定、敢闯敢拼，不喜束缚与虚与委蛇，在压力下反而越战越勇。',
    career: '适合开疆拓土、业务攻坚、创业掌舵、硬核技术突破与高竞争赛道。',
    wealth: '大开大合型，凭魄力与专业壁垒赚取高回报，须做好风险隔离。',
    love: '爱恨干脆、宁缺毋滥，欣赏独立有骨气的人，切忌在冲动时说重话。',
    advice: '锋芒极利，学会在冲刺后适度收力复盘，能走得更远更稳。',
  },
  破军: {
    archetype: '先破后立星',
    personality: '极具革新精神与创造力，不甘平庸、敢于打破旧局，一生往往在主动蜕变中跃迁。',
    career: '适合创新研发、产品从 0 到 1、转型操盘、创意艺术与新兴蓝海行业。',
    wealth: '先投入后丰收，流动性强，适合用强制储蓄或稳健资产托底。',
    love: '重真心与突破世俗的默契，相处中要学会珍惜当下，避免因挑剔而折腾。',
    advice: '每次「破局」前先想好「立什么」，把破坏力转化为创造力便是顶级格局。',
  },
};

const MUTAGEN_MEANING: Record<string, { label: string; short: string; effect: string }> = {
  禄: {
    label: '化禄',
    short: '福禄顺遂',
    effect: '代表缘分深厚、资源丰沛、顺心与财禄机会，所落之宫往往是你最容易出彩与收获之处。',
  },
  权: {
    label: '化权',
    short: '掌控突破',
    effect: '代表主动权、执行力、竞争魄力与话语权，所落之宫宜积极争取主导，能凭实力破局。',
  },
  科: {
    label: '化科',
    short: '名声贵人',
    effect: '代表口碑、智慧、文昌考运与解厄贵人，所落之宫遇事常有体面化解之道。',
  },
  忌: {
    label: '化忌',
    short: '执念功课',
    effect: '代表深层执念、在意之处与人生重点功课，容易在此宫投入过多心神；看透并修好边界，反而能化为极强专注力。',
  },
};

const PALACE_DOMAIN: Record<string, string> = {
  命宫: '核心性格、先天格局与人生底色',
  兄弟: '手足同辈、亲密伙伴与现金流周转',
  夫妻: '亲密关系、婚恋模式与合作拍档',
  子女: '子女缘分、创意产出、下属与享乐方式',
  财帛: '赚钱模式、现金流入与理财消费习惯',
  疾厄: '体质精力、压力承压点与深层情绪状态',
  迁移: '外出发展、社会第一印象与贵人机遇',
  仆役: '朋友人脉、团队圈层与协作助力',
  官禄: '事业方向、职场定位与成就方式',
  田宅: '不动产缘分、家庭根基与资产蓄水池',
  福德: '精神世界、幸福感来源与深层福气',
  父母: '长辈缘分、上司关系、学业与文书契约',
};

export interface PatternMatch {
  name: string;
  level: '上格' | '特色格' | '提示';
  desc: string;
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

/** 获取三方四正宫位索引（本宫、对宫、财帛位+4、官禄位+8） */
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
  return (
    astrolabe.palaces.find((p) => p.name === name) ??
    astrolabe.palaces[0]
  );
}

/** 生成完整离线深度命盘分析报告 */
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
      if (st.mutagen && MUTAGEN_MEANING[st.mutagen]) {
        const m = MUTAGEN_MEANING[st.mutagen];
        mutagenHighlights.push({
          mutagen: st.mutagen,
          starName: st.name,
          palaceName: p.name,
          desc: `${st.name}${m.label}落「${p.name}宫」（${PALACE_DOMAIN[p.name] ?? p.name}）：${m.effect}`,
        });
      }
    }
  }
  const order = ['禄', '权', '科', '忌'];
  mutagenHighlights.sort((a, b) => order.indexOf(a.mutagen) - order.indexOf(b.mutagen));

  // 3. 六大维度专项解读
  const buildPalaceReading = (palace: PalaceItem, aspect: keyof StarProfile) => {
    const eff = getEffectiveMajorStars(astrolabe, palace.index);
    const starNames = eff.stars
      .map((s) => `${s.name}${s.brightness ? `(${s.brightness})` : ''}${s.mutagen ? `[化${s.mutagen}]` : ''}`)
      .join('、');

    const lines: string[] = [];
    if (eff.borrowed) {
      lines.push(`本宫无主星，借对宫「${eff.fromPalace}宫」主星：${starNames}。`);
    } else {
      lines.push(`坐守主星：${starNames}。`);
    }

    eff.stars.forEach((s) => {
      const info = MAJOR_STAR_INFO[s.name];
      if (info) {
        lines.push(`${s.name}（${info.archetype}）：${info[aspect]}`);
      }
    });

    const goodMinors = palace.minorStars
      .filter((s) => ['左辅', '右弼', '文昌', '文曲', '天魁', '天钺', '禄存', '天马'].includes(s.name))
      .map((s) => s.name);
    const toughMinors = palace.minorStars
      .filter((s) => ['擎羊', '陀罗', '火星', '铃星', '地空', '地劫'].includes(s.name))
      .map((s) => s.name);

    if (goodMinors.length > 0) {
      lines.push(`吉星加持（${goodMinors.join('、')}）：自带顺缘、才气或贵人助力。`);
    }
    if (toughMinors.length > 0) {
      lines.push(`煞星砥砺（${toughMinors.join('、')}）：多些磨砺与变数，宜提前做好预案、稳住心态。`);
    }

    return lines;
  };

  // 当前大限与所选流年运势
  const horoscopeDate = new Date(targetYear, 5, 15);
  const horo = astrolabe.horoscope(horoscopeDate);
  const decadalPalace = astrolabe.palaces[horo.decadal.index];
  const yearlyPalace = astrolabe.palaces[horo.yearly.index];
  const [dLu, dQuan, dKe, dJi] = horo.decadal.mutagen;
  const [yLu, yQuan, yKe, yJi] = horo.yearly.mutagen;

  const sections: AnalysisSection[] = [
    {
      key: 'personality',
      title: '本命性格与天赋底色',
      palaceRef: `命宫(${soulPalace.earthlyBranch}) · 身宫(${bodyPalace.name})`,
      summary: `五行局为「${astrolabe.fiveElementsClass}」，命主${astrolabe.soul}、身主${astrolabe.body}；后天身宫落「${bodyPalace.name}宫」，中晚年重心与成就感将愈发向${PALACE_DOMAIN[bodyPalace.name] ?? bodyPalace.name}聚拢。`,
      points: [
        ...buildPalaceReading(soulPalace, 'personality'),
        ...soulEff.stars
          .map((s) => MAJOR_STAR_INFO[s.name]?.advice)
          .filter(Boolean)
          .map((a) => `进阶心法：${a}`),
      ],
    },
    {
      key: 'career',
      title: '事业发展与官禄格局',
      palaceRef: `官禄宫(${careerPalace.earthlyBranch})`,
      summary: '官禄宫反映你的职场定位、天赋赛道与最容易建立壁垒的工作模式。',
      points: buildPalaceReading(careerPalace, 'career'),
    },
    {
      key: 'wealth',
      title: '财富格局与理财策略',
      palaceRef: `财帛宫(${wealthPalace.earthlyBranch})`,
      summary: '财帛宫看现金流与赚钱方式，结合生年化禄与化忌落点可精准把握进退。',
      points: buildPalaceReading(wealthPalace, 'wealth'),
    },
    {
      key: 'love',
      title: '感情观与亲密关系',
      palaceRef: `夫妻宫(${lovePalace.earthlyBranch}) · 福德宫(${fortunePalace.earthlyBranch})`,
      summary: '夫妻宫看伴侣特质与相处模式，福德宫则决定你内在的情绪松弛度与幸福感。',
      points: buildPalaceReading(lovePalace, 'love'),
    },
    {
      key: 'social',
      title: '外出发展与贵人运',
      palaceRef: `迁移宫(${travelPalace.earthlyBranch})`,
      summary: '迁移宫代表你在外界展现的气场、异地发展运及出门遇贵人的机缘。',
      points: buildPalaceReading(travelPalace, 'advice'),
    },
    {
      key: 'horoscope',
      title: `${targetYear} 流年与当前大限运势`,
      palaceRef: `大限(${decadalPalace.name}·${decadalPalace.decadal.range[0]}-${decadalPalace.decadal.range[1]}岁) · 流年(${yearlyPalace.heavenlyStem}${yearlyPalace.earthlyBranch})`,
      summary: `当前行至「${decadalPalace.name}宫」大限（${decadalPalace.decadal.range[0]}–${decadalPalace.decadal.range[1]} 虚岁），${targetYear} 年流年命宫叠入原局「${yearlyPalace.name}宫」。`,
      points: [
        `当前大限四化：${dLu}化禄、${dQuan}化权、${dKe}化科、${dJi}化忌 —— 这十年核心主轴围绕「${decadalPalace.name}宫」展开。`,
        `${targetYear} 流年四化：${yLu}化禄（今年顺遂机会点）、${yQuan}化权（宜主动发力突破）、${yKe}化科（利名声与贵人化解）、${yJi}化忌（今年最需稳住节奏与防消耗之处）。`,
        `流年落点提示：今年焦点落在原局「${yearlyPalace.name}宫」（${PALACE_DOMAIN[yearlyPalace.name] ?? yearlyPalace.name}），相关议题将成为年度主旋律。`,
      ],
    },
  ];

  return { patterns, mutagenHighlights, sections };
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

  // 本宫生年四化
  [...palace.majorStars, ...palace.minorStars].forEach((s) => {
    if (s.mutagen && MUTAGEN_MEANING[s.mutagen]) {
      const m = MUTAGEN_MEANING[s.mutagen];
      details.push(`生年${s.name}${m.label}：${m.effect}`);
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
