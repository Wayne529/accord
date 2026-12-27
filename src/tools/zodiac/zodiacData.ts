import type { ZodiacId, NatalBigThree } from './astroEngine';

export type ZodiacElement = '火象' | '土象' | '风象' | '水象';
export type ZodiacModality = '基本宫' | '固定宫' | '变动宫';

export interface ZodiacSignInfo {
  id: ZodiacId;
  name: string;
  enName: string;
  symbol: string;
  dateRange: string;
  element: ZodiacElement;
  modality: ZodiacModality;
  ruler: string;
  accent: string;
  keywords: string[];
  sunTrait: string;
  sunCareer: string;
  moonTrait: string;
  moonNeed: string;
  risingTrait: string;
  risingAura: string;
  loveStyle: string;
  bestMatches: string[];
  growthAdvice: string;
}

export const ZODIAC_SIGNS: Record<ZodiacId, ZodiacSignInfo> = {
  aries: {
    id: 'aries',
    name: '白羊座',
    enName: 'ARIES',
    symbol: '♈',
    dateRange: '3.21 - 4.19',
    element: '火象',
    modality: '基本宫',
    ruler: '火星',
    accent: '#D95B43',
    keywords: ['赤诚先锋', '破局执行', '直率热烈'],
    sunTrait: '生命力炽热而坦荡，天生带着开疆拓土的先锋勇气。你讨厌弯弯绕绕的内耗，认准方向便敢于第一时间冲锋破冰。',
    sunCareer: '适合从 0 到 1 开拓新业务、创业、产品主导、竞技与高节奏前线实战。',
    moonTrait: '情绪来得快去得也快，内心像少年般直白纯粹；受委屈时容易瞬间上头，但只要被真诚接住很快就能翻篇。',
    moonNeed: '需要直接坦荡的回应、足够自主空间，以及可以尽情释放精力的行动出口。',
    risingTrait: '给人的第一印象干脆利落、精力充沛且自带气场，眼神里写着「不服输」与爽快果决。',
    risingAura: '命主星火星加持，人生越主动出击、越敢于亮明立场，运势打开越快。',
    loveStyle: '爱得热烈主动、不爱猜心游戏；欣赏同样自信独立、能陪你并肩闯世界的伴侣。',
    bestMatches: ['狮子座', '射手座', '水瓶座'],
    growthAdvice: '保留一往无前的锐气，同时在重大决断前多给自己留十秒冷静窗口，锋芒会更有章法。',
  },
  taurus: {
    id: 'taurus',
    name: '金牛座',
    enName: 'TAURUS',
    symbol: '♉',
    dateRange: '4.20 - 5.20',
    element: '土象',
    modality: '固定宫',
    ruler: '金星',
    accent: '#B9985A',
    keywords: ['静水流深', '审美质感', '稳健丰盛'],
    sunTrait: '沉稳笃定、重质感与长期价值，天生拥有极佳的感官审美与商业务实直觉。你不爱浮躁跟风，习惯用时间沉淀出真正属于自己的丰盛。',
    sunCareer: '适合资产配置、金融商业、设计美学、精品品牌、建筑空间与长线复利事业。',
    moonTrait: '月亮落入旺位，情绪底色温和厚实，极其看重安稳的日常节奏、熟悉的环境与看得见摸得着的踏实感。',
    moonNeed: '需要稳定的生活秩序、优质美食与质感环境，以及言出必行的长久陪伴。',
    risingTrait: '第一印象温润从容、审美品位在线，自带不紧不慢的松弛贵气与可靠感。',
    risingAura: '命主星金星加持，越懂得经营审美、人脉与长期资产，越容易在中后期迎来厚积薄发。',
    loveStyle: '慢热但极度专一长情，习惯用实打实的偏爱、美食与生活细节守护另一半。',
    bestMatches: ['处女座', '摩羯座', '巨蟹座'],
    growthAdvice: '稳健是你的底牌，偶尔主动拥抱一次良性变化，你会发现自己比想象中更有弹性。',
  },
  gemini: {
    id: 'gemini',
    name: '双子座',
    enName: 'GEMINI',
    symbol: '♊',
    dateRange: '5.21 - 6.21',
    element: '风象',
    modality: '变动宫',
    ruler: '水星',
    accent: '#6BA7D6',
    keywords: ['灵动巧思', '跨界连接', '风趣通透'],
    sunTrait: '思维敏捷如风、好奇心永不枯竭，极擅快速吸收新知、切换视角并把复杂概念讲得妙趣横生。',
    sunCareer: '适合内容媒体、品牌策划、公关沟通、产品创新、教育咨询与跨界整合。',
    moonTrait: '习惯用思考和倾诉来消化情绪，内心像一座随时更新的资讯馆，最怕陷入沉闷单调与无话可说。',
    moonNeed: '需要高质量的思想交流、新鲜刺激的阅读/探索体验，以及轻松不压抑的关系氛围。',
    risingTrait: '第一印象机智幽默、反应极快、亲和力强，自带少年感与极佳的破冰谈吐。',
    risingAura: '命主星水星加持，你的表达力、信息差与人脉链接力就是最强人生杠杆。',
    loveStyle: '始于有趣的灵魂与高频聊天，需要一个既能接住你脑洞、又给彼此呼吸感的伴侣。',
    bestMatches: ['天秤座', '水瓶座', '白羊座'],
    growthAdvice: '在保持多维好奇心的同时，挑 1~2 个核心领域做深做透，灵气与厚度兼具将所向披靡。',
  },
  cancer: {
    id: 'cancer',
    name: '巨蟹座',
    enName: 'CANCER',
    symbol: '♋',
    dateRange: '6.22 - 7.22',
    element: '水象',
    modality: '基本宫',
    ruler: '月亮',
    accent: '#7A9EC2',
    keywords: ['细腻护短', '直觉敏锐', '深情港湾'],
    sunTrait: '外柔内刚、共情力极强，对人心冷暖与情绪暗流有着惊人直觉。你珍视归属感，对自己人有着极强的保护欲与担当。',
    sunCareer: '适合心理疗愈、品牌叙事、文旅餐饮、家居美学、用户运营、教育与内容创作。',
    moonTrait: '月亮回归入庙本位，情感丰沛细腻、记忆力极佳，安全感高度取决于亲密关系与居家氛围的温度。',
    moonNeed: '需要被坚定偏爱、被真诚听见，以及一个可以彻底卸下防备的私密精神角落。',
    risingTrait: '第一印象温和亲切、眼神柔和且极有分寸感，让人下意识愿意向你倾诉心事。',
    risingAura: '命主星月亮加持，越懂得顺应直觉、建立稳固的情感与事业根据地，越能积聚深厚福泽。',
    loveStyle: '细腻深情、重细节与双向奔赴，一旦交付信任便会把对方纳入自己的人生版图。',
    bestMatches: ['天蝎座', '双鱼座', '金牛座'],
    growthAdvice: '温和地设立情绪边界，不必替所有人的不开心买单，先让自己安稳丰盈。',
  },
  leo: {
    id: 'leo',
    name: '狮子座',
    enName: 'LEO',
    symbol: '♌',
    dateRange: '7.23 - 8.22',
    element: '火象',
    modality: '固定宫',
    ruler: '太阳',
    accent: '#DFB054',
    keywords: ['耀眼光芒', '慷慨担当', '王者格局'],
    sunTrait: '太阳入庙本位，天生自带舞台感、尊严感与炽热创造力。你重情重义、大方磊落，渴望活出掷地有声的作品与人生分量。',
    sunCareer: '适合品牌主理人、创意总监、演艺表达、团队领袖、奢侈美学与独立创业。',
    moonTrait: '内心骄傲而滚烫，极度渴望被真心欣赏与肯定；外表再强悍，在亲近之人面前也藏着渴望被宠爱的大猫心性。',
    moonNeed: '需要真诚的赞美、光明磊落的尊重，以及能尽情挥洒才华与热情的舞台。',
    risingTrait: '第一印象大气舒展、自信明朗，举手投足自带压场气度与温暖感染力。',
    risingAura: '命主星太阳加持，越敢于站上主舞台、打造鲜明个人品牌，贵人与机遇越会自动聚拢。',
    loveStyle: '爱得坦荡热烈、极其护短，喜欢给伴侣满满的仪式感与偏爱，忌讳冷暴力与敷衍。',
    bestMatches: ['白羊座', '射手座', '天秤座'],
    growthAdvice: '真正的强大无需时刻证明自己，偶尔在信任的人面前卸下盔甲，反而更有魅力。',
  },
  virgo: {
    id: 'virgo',
    name: '处女座',
    enName: 'VIRGO',
    symbol: '♍',
    dateRange: '8.23 - 9.22',
    element: '土象',
    modality: '变动宫',
    ruler: '水星',
    accent: '#91A886',
    keywords: ['精密洞察', '极致打磨', '清醒务实'],
    sunTrait: '头脑清醒、审美克制、极擅在混沌中抽丝剥茧建立秩序。你对品质有天然高标准，总能把细节打磨到令人惊叹的完成度。',
    sunCareer: '适合产品打磨、数据分析、医疗健康、法务审计、精密研发、编辑策划与高端顾问。',
    moonTrait: '内心敏感细密，习惯通过把事情整理妥当来安抚焦虑；嘴上克制挑剔，实则对在意的人操心极深。',
    moonNeed: '需要清晰可控的节奏、洁净有序的空间，以及懂你「刀子嘴豆腐心」的默契伴侣。',
    risingTrait: '第一印象干净利落、气质儒雅克制，细节控与专业感瞬间就能赢得他人信赖。',
    risingAura: '命主星水星加持，你的专业方法论与把复杂事务做到极致的能力，是越老越吃香的硬通货。',
    loveStyle: '慢热审慎但极其专一，爱意藏在帮你解决实际难题与记住所有小习惯的细节里。',
    bestMatches: ['金牛座', '摩羯座', '天蝎座'],
    growthAdvice: '允许自己和世界存在 10% 的松弛留白，不必事事满分才配得上被爱与休息。',
  },
  libra: {
    id: 'libra',
    name: '天秤座',
    enName: 'LIBRA',
    symbol: '♎',
    dateRange: '9.23 - 10.23',
    element: '风象',
    modality: '基本宫',
    ruler: '金星',
    accent: '#C996A8',
    keywords: ['优雅平衡', '高阶审美', '社交艺术'],
    sunTrait: '天生拥有出众的审美品位、分寸感与全局换位思考能力。你崇尚公平与体面，擅长在多方博弈中达成最优雅的共赢。',
    sunCareer: '适合视觉/时尚设计、公关谈判、法务调解、品牌策展、高端商务合作与艺术美学。',
    moonTrait: '极度看重关系和谐与环境美感，面对粗暴冲突会本能不适，容易在权衡各方感受时委屈自己。',
    moonNeed: '需要势均力敌的尊重、赏心悦目的生活美学，以及温柔有礼的情感互动。',
    risingTrait: '第一印象优雅得体、眉眼柔和、极富亲和力与好品味，天生自带好人缘滤镜。',
    risingAura: '命主星金星加持，优质合伙关系、高审美圈层与人际桥梁是你人生的重要贵人源。',
    loveStyle: '注重灵魂契合与相处体面，追求彼此欣赏、共同变好的高质感亲密关系。',
    bestMatches: ['双子座', '水瓶座', '狮子座'],
    growthAdvice: '学会在不伤体面的前提下果断亮明底线，真正的平衡永远从尊重自己的真实需求开始。',
  },
  scorpio: {
    id: 'scorpio',
    name: '天蝎座',
    enName: 'SCORPIO',
    symbol: '♏',
    dateRange: '10.24 - 11.22',
    element: '水象',
    modality: '固定宫',
    ruler: '冥王星 / 火星',
    accent: '#A84B60',
    keywords: ['深邃洞察', '浴火重生', '极致专注'],
    sunTrait: '洞察力如手术刀般精准，一眼就能看穿人性底牌与局势暗流。你爱憎分明、意志惊人，越是在逆境深水区越能完成脱胎换骨的跃迁。',
    sunCareer: '适合资本投资、战略操盘、心理学、刑侦/法务、深度内容、高壁垒技术与危机公关。',
    moonTrait: '情感深不见底、极度看重绝对忠诚与灵魂透明；轻易不交心，一旦认定了便会毫无保留且记忆极深。',
    moonNeed: '需要绝对真诚不敷衍的信任、足够私密的精神空间，以及深度而不肤浅的情感联结。',
    risingTrait: '第一印象神秘沉静、眼神有穿透力，自带令人不敢轻视的克制气场与高级性感。',
    risingAura: '命主星冥王星加持，人生自带强大的资源整合与绝地反击能量，越沉得住气格局越大。',
    loveStyle: '深情浓烈、排他性强，反感暧昧试探，渴望「灵魂彻底交融、生死与共」的深度关系。',
    bestMatches: ['巨蟹座', '双鱼座', '处女座'],
    growthAdvice: '把深邃的洞察力更多用于创造与疗愈，对真心待你的人多一分松弛与坦诚。',
  },
  sagittarius: {
    id: 'sagittarius',
    name: '射手座',
    enName: 'SAGITTARIUS',
    symbol: '♐',
    dateRange: '11.23 - 12.21',
    element: '火象',
    modality: '变动宫',
    ruler: '木星',
    accent: '#D48A49',
    keywords: ['自由远方', '哲思格局', '赤诚乐观'],
    sunTrait: '灵魂向往广阔天地与更高维度的真理，天生带着木星赋予的豁达格局与冒险精神。你不屑斤斤计较，永远在探索更大世界的路上。',
    sunCareer: '适合跨境出海、文化出版、教育布道、投资趋势、旅行美学、自由职业与跨界创新。',
    moonTrait: '内心最渴望自由与精神成长，情绪低落时只要换个风景、读一本好书或聊一场宏大话题就能迅速回血。',
    moonNeed: '需要不被束缚的呼吸空间、志同道合的远方视野，以及坦率爽朗的相处方式。',
    risingTrait: '第一印象明朗大方、自带幽默感与松弛自信，让人觉得和你在一起世界瞬间变大了。',
    risingAura: '命主星木星加持，远行、跨界学习与高阶认知升级是你一生源源不断的幸运引擎。',
    loveStyle: '既是最好的恋人也是最好的玩伴，欣赏独立有趣、能一起看更大世界的灵魂。',
    bestMatches: ['白羊座', '狮子座', '水瓶座'],
    growthAdvice: '在追逐星辰大海的同时，为最珍贵的人和目标留下一座稳固的灯塔。',
  },
  capricorn: {
    id: 'capricorn',
    name: '摩羯座',
    enName: 'CAPRICORN',
    symbol: '♑',
    dateRange: '12.22 - 1.19',
    element: '土象',
    modality: '基本宫',
    ruler: '土星',
    accent: '#8D8477',
    keywords: ['长期主义', '克制登顶', '磐石担当'],
    sunTrait: '骨子里刻着长期主义与顶级自控力，不爱虚张声势，习惯在无人问津处默默筑起高墙、用最终战果说话。',
    sunCareer: '适合企业管理、金融投资、建筑工程、体制核心、独立创业与需要十年磨一剑的专业领域。',
    moonTrait: '习惯把脆弱和委屈藏在冷静外壳之下，遇到压力第一反应是自己扛；其实内心极度渴望被懂你的人轻轻接住。',
    moonNeed: '需要稳定可控的成就感、被高度尊重的边界，以及无需伪装坚强的安心归宿。',
    risingTrait: '第一印象沉稳干练、成熟可靠，自带超越年龄的定力与专业威信。',
    risingAura: '命主星土星加持，时间是你的最佳盟友，越往后走口碑、资产与掌控力越显厚重。',
    loveStyle: '务实克制、把承诺看得很重；不会满嘴甜言蜜语，却会默默把你的未来规划进自己的人生。',
    bestMatches: ['金牛座', '处女座', '天蝎座'],
    growthAdvice: '允许自己偶尔不带功利目的地享受当下欢愉，休息与柔软同样是登顶路上的补给。',
  },
  aquarius: {
    id: 'aquarius',
    name: '水瓶座',
    enName: 'AQUARIUS',
    symbol: '♒',
    dateRange: '1.20 - 2.18',
    element: '风象',
    modality: '固定宫',
    ruler: '天王星 / 土星',
    accent: '#59A6B8',
    keywords: ['独立清醒', '未来视野', '特立独行'],
    sunTrait: '思想超前、独立清醒，天生拥有跳出世俗框架俯瞰全局的视角。你尊重每一种独特灵魂，绝不为了合群而阉割自己的真实想法。',
    sunCareer: '适合前沿科技、AI/互联网产品、独立策展、社会创新、先锋艺术与智库研究。',
    moonTrait: '面对情绪习惯先抽离到「第三视角」冷静观察，需要足够的精神留白与不被窥探的内心自留地。',
    moonNeed: '需要完全的思维自由、志趣相投的同频圈层，以及尊重彼此独立人格的相处模式。',
    risingTrait: '第一印象清爽疏离、自带酷感与独特审美，让人一眼觉得你「和别人不太一样」。',
    risingAura: '命主星天王星加持，越敢于走差异化路线、拥抱新趋势，越容易实现非对称破局。',
    loveStyle: '始于智性与灵魂共振，崇尚「各自独立又彼此懂得」的松弛高级感亲密关系。',
    bestMatches: ['双子座', '天秤座', '射手座'],
    growthAdvice: '在保持清醒疏离的同时，给最在意的人多一点具体的温度与即时反馈。',
  },
  pisces: {
    id: 'pisces',
    name: '双鱼座',
    enName: 'PISCES',
    symbol: '♓',
    dateRange: '2.19 - 3.20',
    element: '水象',
    modality: '变动宫',
    ruler: '海王星 / 木星',
    accent: '#8E7CC3',
    keywords: ['灵性浪漫', '艺术共鸣', '慈悲直觉'],
    sunTrait: '拥有十二星座中最具灵性与包容力的直觉天线，对艺术、梦境、音乐与人心微澜有着天然的通感与创造力。',
    sunCareer: '适合影视艺术、音乐视觉、心理疗愈、品牌美学、文学创作、香氛时尚与灵感型事业。',
    moonTrait: '内心如海般柔软深邃，极易与外界氛围共振；在温柔滋养的环境里灵气四溢，在嘈杂功利场里容易疲惫。',
    moonNeed: '需要诗意与浪漫的日常滋养、被温柔呵护的安全感，以及独处放空、做梦充电的时间。',
    risingTrait: '第一印象温柔梦幻、眼神自带故事感与亲和魅力，举手投足散发松弛艺术气息。',
    risingAura: '命主星海王星与木星双加持，直觉灵感与美学渲染力是你最迷人的天赋礼物。',
    loveStyle: '浪漫深情、仪式感十足，渴望一场能彼此治愈、灵魂共舞的唯美恋情。',
    bestMatches: ['巨蟹座', '天蝎座', '金牛座'],
    growthAdvice: '为丰沛的灵感配上一套清醒的现实边界与执行清单，浪漫落地时最具惊人魔力。',
  },
};

export interface BigThreeSynthesis {
  elementCounts: Record<ZodiacElement, number>;
  dominantElement: ZodiacElement;
  innerOuterSummary: string;
  coreTensionOrHarmony: string;
}

export function synthesizeBigThree(chart: NatalBigThree): BigThreeSynthesis {
  const sun = ZODIAC_SIGNS[chart.sun.signId];
  const moon = ZODIAC_SIGNS[chart.moon.signId];
  const rising = ZODIAC_SIGNS[chart.rising.signId];

  const elementCounts: Record<ZodiacElement, number> = {
    火象: 0,
    土象: 0,
    风象: 0,
    水象: 0,
  };
  elementCounts[sun.element] += 2; // 太阳权重 2
  elementCounts[moon.element] += 2; // 月亮权重 2
  elementCounts[rising.element] += 1; // 上升权重 1

  const dominantElement = (Object.keys(elementCounts) as ZodiacElement[]).sort(
    (a, b) => elementCounts[b] - elementCounts[a]
  )[0];

  const innerOuterSummary = `你对外展现的是「${rising.name}（${rising.element}）」的${rising.keywords[0]}气场，人生主轴由「${sun.name}（${sun.element}）」驱动，而内心最隐秘的情绪内核则归属于「${moon.name}（${moon.element}）」。`;

  let coreTensionOrHarmony = '';
  if (sun.element === moon.element) {
    coreTensionOrHarmony = `太阳与月亮同属${sun.element}，你的外在追求与内在情绪高度一致，较少出现自我撕裂，行动力与内心自洽度极高。`;
  } else if (
    (sun.element === '火象' && moon.element === '风象') ||
    (sun.element === '风象' && moon.element === '火象') ||
    (sun.element === '土象' && moon.element === '水象') ||
    (sun.element === '水象' && moon.element === '土象')
  ) {
    coreTensionOrHarmony = `太阳（${sun.element}）与月亮（${moon.element}）形成天然相生互补：既有${sun.name}的目标驱动，又能借由${moon.name}的情绪智慧柔化锋芒，刚柔相济。`;
  } else {
    coreTensionOrHarmony = `太阳（${sun.element}）与月亮（${moon.element}）存在迷人的「内外反差」：外人常看到你${rising.name}/${sun.name}的一面，但唯有真正走进你内心的人，才会发现你${moon.name}般截然不同的柔软或深沉。`;
  }

  return {
    elementCounts,
    dominantElement,
    innerOuterSummary,
    coreTensionOrHarmony,
  };
}
