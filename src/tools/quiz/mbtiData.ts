export type MbtiAxis = 'EI' | 'SN' | 'TF' | 'JP' | 'AT';
export type MbtiMode = 'quick' | 'standard';

export interface MbtiQuestion {
  id: number;
  axis: MbtiAxis;
  /** 正分(+3)偏向哪一侧：E/N/F/P/A 或 I/S/T/J/T_TURB */
  direction: 'first' | 'second';
  category: string;
  text: string;
  inQuick?: boolean;
}

export interface CognitiveFunction {
  code: string;
  name: string;
  role: string;
  detail?: string;
}

export interface MbtiTypeProfile {
  code: string;
  cnName: string;
  enName: string;
  group: '分析家 · NT' | '外交家 · NF' | '守护者 · SJ' | '探险家 · SP';
  accent: string;
  accentSoft: string;
  rarity: string;
  tagline: string;
  summary: string;
  cognitiveStack: [CognitiveFunction, CognitiveFunction, CognitiveFunction, CognitiveFunction];
  strengths: string[];
  blindspots: string[];
  career: string;
  relationships: string;
  bestMatches: string[];
  growthAdvice: string;
  famousFigures: string;
}

export interface DeepMbtiReport {
  identityAnalysis: string;
  stressPattern: string;
  rechargeWay: string;
  workRoles: string[];
  workAvoid: string;
  wealthStyle: string;
  loveStyle: string;
  lovePitfall: string;
  communicationKey: string;
  cognitiveDetails: Array<{
    code: string;
    name: string;
    role: string;
    explanation: string;
  }>;
}

const FUNCTION_EXPLANATIONS: Record<string, string> = {
  Ni: '习惯从纷繁表象中直击本质与未来趋势，常在潜意识里完成推演，提前看见事情的终局走向。',
  Ne: '大脑如星火般向四周发散连接，极擅跨界联想、发现新可能与打破固有思维框架。',
  Si: '对亲身经历、细节质感与可靠规律有着敏锐记忆，善于在沉淀与秩序中建立长期安全感。',
  Se: '高度活在当下，对色彩、氛围、肢体与现场局势反应极快，擅长在实战中果断抓住窗口。',
  Ti: '追求内在逻辑的极致严密与第一性原理，习惯独立拆解机制，不被表层话术轻易说服。',
  Te: '以目标、效率与可衡量结果为导向，天生擅长搭建流程、调动资源并把想法推向落地。',
  Fi: '拥有深沉而独立的个人价值罗盘，极度看重真诚、共鸣与内心自洽，绝不轻易违背本心。',
  Fe: '天然敏锐于群体氛围与人际温度，擅长凝聚人心、照顾他人情绪并促成正向联结。',
};

const GROUP_DEEP_META: Record<
  MbtiTypeProfile['group'],
  {
    stressPattern: string;
    rechargeWay: string;
    wealthStyle: string;
    workAvoid: string;
    lovePitfall: string;
    communicationKey: string;
  }
> = {
  '分析家 · NT': {
    stressPattern: '长期高压或反复被迫应付低效琐事时，容易陷入过度推演、冷漠抽离，或突然对感官享乐/细节产生失控烦躁。',
    rechargeWay: '高质量独处、深度阅读、复盘系统模型，或与真正旗鼓相当的智性伙伴畅聊前沿议题。',
    wealthStyle: '偏重认知变现、高杠杆专业壁垒与长期复利资产，不喜靠体力或纯人情消耗换取微薄回报。',
    workAvoid: '忌讳流程僵化、缺乏决策自主权、充斥无意义形式主义与情绪内耗的组织环境。',
    lovePitfall: '习惯把伴侣的情绪倾诉当成「待修复的 Bug」直接给方案，忽略了对方当下只需要被拥抱和理解。',
    communicationKey: '表达前先给一句情绪确认（“我懂你现在很难受”），再切入你最擅长的理性拆解，关系顺畅度翻倍。',
  },
  '外交家 · NF': {
    stressPattern: '长期过度共情或处于功利冷漠的环境时，容易把外界负面情绪全部内化，陷入自我怀疑与精神透支。',
    rechargeWay: '沉浸于音乐、电影、自然散步或独处书写，与懂你的灵魂挚友进行毫无防备的深度对谈。',
    wealthStyle: '先有热爱与意义感再谈变现；当专业内容、审美叙事或疗愈价值被精准定价时，商业回报往往超预期。',
    workAvoid: '忌讳唯指标论、价值观割裂、冷冰冰且缺乏人文温度与创造空间的机械重复岗位。',
    lovePitfall: '容易对伴侣抱有过高理想滤镜，或为了维持和谐委屈自己默默扣分，直到彻底心冷才突然离开。',
    communicationKey: '把「心里期待」温和而具体地说出来，而不是等对方猜透你的心事。',
  },
  '守护者 · SJ': {
    stressPattern: '面对规则失序、计划反复被临时推翻或承诺落空时，容易神经紧绷、过度揽责，甚至陷入对最坏结果的焦虑。',
    rechargeWay: '整理生活空间、按节奏运动、享受熟悉美味的食物，以及与信任的家人挚友度过安稳松弛的周末。',
    wealthStyle: '稳健务实、重现金流安全垫与长期保值增值，极其擅长通过纪律、储蓄与专业口碑滚雪球。',
    workAvoid: '忌讳朝令夕改、权责不清、只画大饼却毫无执行闭环的草台班子环境。',
    lovePitfall: '习惯用默默付出和操心代替直白表白，容易在付出失衡时心生委屈却又不愿示弱。',
    communicationKey: '允许自己偶尔示弱并明确提出需要被分担的事项，亲密关系是双向奔赴而非单人兜底。',
  },
  '探险家 · SP': {
    stressPattern: '长期被死板规矩束缚或看不到即时反馈时，容易感到窒息烦躁、注意力涣散，或通过冲动消费/逃避来释放压力。',
    rechargeWay: '换个城市短途旅行、户外运动、沉浸式手作/摄影/音乐体验，以及和有趣的人来一场说走就走的聚会。',
    wealthStyle: '敏锐捕捉当下趋势与高弹性机会，变现爆发力强，搭配自动定投或资产隔离机制更能守住战果。',
    workAvoid: '忌讳一成不变、冗长汇报、过度微观管理且剥夺现场发挥自由的枯燥岗位。',
    lovePitfall: '热恋期极具魅力与新鲜感，但面对长期琐碎磨合或沉重情绪压力时，容易下意识逃避沟通。',
    communicationKey: '遇到分歧不冷处理、不逃避，哪怕先说一句“我需要半小时冷静一下再聊”，都能极大提升安全感。',
  },
};

export function buildDeepMbtiReport(result: MbtiResult): DeepMbtiReport {
  const { profile, identity, axes } = result;
  const gMeta = GROUP_DEEP_META[profile.group];
  const atPct = identity === 'A' ? axes[4].leftPercent : axes[4].rightPercent;

  const identityAnalysis =
    identity === 'A'
      ? `你的身份底色偏向「-A 坚决稳态型（${atPct}%）」。这意味着你在保持 ${profile.code} 核心特质的同时，拥有更平稳的情绪内核与抗压韧性：遇事不易被外界噪音带偏，复原速度快；但也要留意偶尔是否因过于自信而低估了细节风险。`
      : `你的身份底色偏向「-T 敏锐精进型（${atPct}%）」。这意味着你在 ${profile.code} 的基础上自带极高的自我驱动力与敏锐度：你总能提前嗅到不足并持续打磨细节，成就上限很高；只需注意别让过度完美主义消耗了当下的松弛感。`;

  const workRoles = profile.career
    .replace(/^适合/, '')
    .replace(/等.*$/, '')
    .replace(/。$/, '')
    .split(/[、与和]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  const cognitiveDetails = profile.cognitiveStack.map((fn, idx) => {
    const posDesc =
      idx === 0
        ? '【第一主导功能 · 天赋引擎】你最自然、最省力的思维本能：'
        : idx === 1
          ? '【第二辅助功能 · 平衡之翼】帮你把内在洞察推向现实世界的得力助手：'
          : idx === 2
            ? '【第三功能 · 进阶彩蛋】在松弛状态或成熟期会逐渐绽放的独特魅力：'
            : '【第四劣势功能 · 成长盲区】在极度疲惫或压力下最容易触发波动的短板：';
    return {
      code: fn.code,
      name: fn.name,
      role: fn.role,
      explanation: `${posDesc}${FUNCTION_EXPLANATIONS[fn.code] ?? ''}`,
    };
  });

  return {
    identityAnalysis,
    stressPattern: gMeta.stressPattern,
    rechargeWay: gMeta.rechargeWay,
    workRoles: workRoles.length > 0 ? workRoles : ['核心策略', '独立专业', '创意驱动', '系统搭建'],
    workAvoid: gMeta.workAvoid,
    wealthStyle: gMeta.wealthStyle,
    loveStyle: profile.relationships,
    lovePitfall: gMeta.lovePitfall,
    communicationKey: gMeta.communicationKey,
    cognitiveDetails,
  };
}

export const MBTI_QUESTIONS: MbtiQuestion[] = [
  // ===== E / I 外向 vs 内向（first = E, second = I）=====
  {
    id: 1,
    inQuick: true,
    axis: 'EI',
    direction: 'first',
    category: '能量来源',
    text: '在新的社交场合中，我经常会主动结交新朋友并开启话题。',
  },
  {
    id: 2,
    inQuick: true,
    axis: 'EI',
    direction: 'second',
    category: '能量恢复',
    text: '在参加完一场热闹的聚会后，我通常需要独处一段时间来恢复精力。',
  },
  {
    id: 3,
    inQuick: true,
    axis: 'EI',
    direction: 'first',
    category: '表达习惯',
    text: '比起先在心里反复打腹稿，我更习惯在与他人交谈的过程中理清思路。',
  },
  {
    id: 4,
    inQuick: true,
    axis: 'EI',
    direction: 'second',
    category: '社交偏好',
    text: '相比参加大型社交活动，我更享受与一两位知心好友深度对谈。',
  },
  {
    id: 5,
    axis: 'EI',
    direction: 'first',
    category: '群体角色',
    text: '成为众人关注的焦点并不会让我感到不自在，反而会让我更有干劲。',
  },
  {
    id: 6,
    axis: 'EI',
    direction: 'second',
    category: '内在世界',
    text: '即使长时间独自待着，我也很少感到无聊，内心世界足够丰富。',
  },
  {
    id: 7,
    axis: 'EI',
    direction: 'first',
    category: '人际连接',
    text: '我喜欢保持广泛而活跃的社交圈，认识不同背景的人总能带给我灵感。',
  },
  {
    id: 8,
    axis: 'EI',
    direction: 'second',
    category: '边界感',
    text: '面对不熟悉的人，我倾向于先观察倾听，而不是立刻敞开心扉。',
  },

  // ===== S / N 实感 vs 直觉（first = S, second = N）=====
  {
    id: 9,
    inQuick: true,
    axis: 'SN',
    direction: 'second',
    category: '思维方式',
    text: '我经常会花很多时间探索各种抽象概念、未来可能性或哲学性话题。',
  },
  {
    id: 10,
    inQuick: true,
    axis: 'SN',
    direction: 'first',
    category: '信息偏好',
    text: '比起天马行空的理论设想，我更信赖经过验证的事实、细节与实践经验。',
  },
  {
    id: 11,
    inQuick: true,
    axis: 'SN',
    direction: 'second',
    category: '艺术与隐喻',
    text: '读一本书或看一部电影时，我很容易沉迷于琢磨它背后的隐喻与深层含义。',
  },
  {
    id: 12,
    inQuick: true,
    axis: 'SN',
    direction: 'first',
    category: '行动风格',
    text: '处理任务时，我更喜欢按清晰可执行的步骤稳步推进，而不是边想边改。',
  },
  {
    id: 13,
    axis: 'SN',
    direction: 'second',
    category: '创意灵感',
    text: '脑海中时常会突然冒出看似毫无关联、却极具启发性的新点子。',
  },
  {
    id: 14,
    axis: 'SN',
    direction: 'first',
    category: '当下感知',
    text: '我非常留意身边的具体细节（如环境布置、时间节点、真实数据与口感质感）。',
  },
  {
    id: 15,
    axis: 'SN',
    direction: 'second',
    category: '远景洞察',
    text: '比起解决眼前的琐碎事务，我更容易被“五年后世界会变成什么样”这类宏大命题吸引。',
  },
  {
    id: 16,
    axis: 'SN',
    direction: 'first',
    category: '务实原则',
    text: '如果一个方案听起来很酷但缺乏落地细节，我很难对它产生真正的兴趣。',
  },

  // ===== T / F 理智 vs 情感（first = T, second = F）=====
  {
    id: 17,
    inQuick: true,
    axis: 'TF',
    direction: 'first',
    category: '决策准则',
    text: '做重要决定时，客观逻辑与效率往往比照顾所有人的情绪更重要。',
  },
  {
    id: 18,
    inQuick: true,
    axis: 'TF',
    direction: 'second',
    category: '共情能力',
    text: '我很容易敏锐地察觉到他人的情绪波动，并本能地想要安抚或体谅对方。',
  },
  {
    id: 19,
    inQuick: true,
    axis: 'TF',
    direction: 'first',
    category: '讨论风格',
    text: '在争论中，找出真相与漏洞比维持表面和谐更有价值。',
  },
  {
    id: 20,
    inQuick: true,
    axis: 'TF',
    direction: 'second',
    category: '价值导向',
    text: '评价一个选择是否值得时，我非常看重它是否契合我的内心价值观与善意。',
  },
  {
    id: 21,
    axis: 'TF',
    direction: 'first',
    category: '问题解决',
    text: '当朋友向我倾诉烦恼时，我的第一反应通常是帮他分析利弊并给出解决方案。',
  },
  {
    id: 22,
    axis: 'TF',
    direction: 'second',
    category: '人际温度',
    text: '即使对方在逻辑上有些疏漏，如果指出来会让他难堪，我通常会选择委婉保留。',
  },
  {
    id: 23,
    axis: 'TF',
    direction: 'first',
    category: '冷静克制',
    text: '面对突发状况或压力时，我通常能迅速抽离情绪，用冷静理性的视角审视局面。',
  },
  {
    id: 24,
    axis: 'TF',
    direction: 'second',
    category: '情感共鸣',
    text: '一首触动心弦的音乐、一段真诚的故事，很容易让我瞬间产生强烈的情感共鸣。',
  },

  // ===== J / P 计划 vs 展望（first = J, second = P）=====
  {
    id: 25,
    inQuick: true,
    axis: 'JP',
    direction: 'first',
    category: '规划习惯',
    text: '我喜欢提前列出清单与日程表，事情按计划稳步推进会让我感到非常安心。',
  },
  {
    id: 26,
    inQuick: true,
    axis: 'JP',
    direction: 'second',
    category: '弹性自由',
    text: '比起严格遵守既定计划，我更享受留出弹性空间、随时根据灵感调整节奏。',
  },
  {
    id: 27,
    inQuick: true,
    axis: 'JP',
    direction: 'first',
    category: '收尾偏好',
    text: '我会习惯在截止日期前尽早完成任务，而不是拖到最后关头靠爆发力冲刺。',
  },
  {
    id: 28,
    inQuick: true,
    axis: 'JP',
    direction: 'second',
    category: '开放选项',
    text: '过早把所有决定敲死会让我觉得受限，我喜欢为未来保留多种可能性。',
  },
  {
    id: 29,
    axis: 'JP',
    direction: 'first',
    category: '秩序感',
    text: '我的工作桌面、文件目录或个人物品通常整理得井井有条，各归其位。',
  },
  {
    id: 30,
    axis: 'JP',
    direction: 'second',
    category: '即兴应变',
    text: '计划突然被打乱时，我往往能轻松顺势切换思路，甚至觉得意外很有趣。',
  },
  {
    id: 31,
    axis: 'JP',
    direction: 'first',
    category: '决断节奏',
    text: '一旦收集到足够信息，我会果断拍板定案，不喜欢让事情长期悬而未决。',
  },
  {
    id: 32,
    axis: 'JP',
    direction: 'second',
    category: '工作爆发',
    text: '我的精力更倾向于一阵一阵地爆发，而非每天保持完全均匀的机械节奏。',
  },

  // ===== A / T 坚决型 vs 敏感型（first = A, second = T）=====
  {
    id: 33,
    inQuick: true,
    axis: 'AT',
    direction: 'first',
    category: '心理弹性',
    text: '即使犯了错，我也能很快接纳并向前看，很少反复陷入自我怀疑。',
  },
  {
    id: 34,
    inQuick: true,
    axis: 'AT',
    direction: 'second',
    category: '自我审视',
    text: '我经常会担心事情哪里做得不够完美，或在事后反复复盘自己说过的每句话。',
  },
  {
    id: 35,
    inQuick: true,
    axis: 'AT',
    direction: 'first',
    category: '抗压稳态',
    text: '在高压或充满不确定性的环境里，我大多能保持松弛与内在笃定。',
  },
  {
    id: 36,
    inQuick: true,
    axis: 'AT',
    direction: 'second',
    category: '他人眼光',
    text: '别人无意间的一句评价或态度变化，有时会让我心里惦记很久。',
  },
  {
    id: 37,
    axis: 'AT',
    direction: 'first',
    category: '自信底色',
    text: '我对自己目前的人生方向与核心判断力抱有相当稳定的信心。',
  },
  {
    id: 38,
    axis: 'AT',
    direction: 'second',
    category: '精进焦虑',
    text: '内心深处总有一种紧迫感，驱使我不断精进、证明自己还可以做得更好。',
  },
  {
    id: 39,
    axis: 'AT',
    direction: 'first',
    category: '情绪恢复',
    text: '我的情绪起伏相对平缓，很少因为外界小插曲而影响一整天的状态。',
  },
  {
    id: 40,
    axis: 'AT',
    direction: 'second',
    category: '敏感洞察',
    text: '面对重要选择前，我常常会反复设想最坏的情况以提前做好心理防备。',
  },
];

export const MBTI_QUICK_QUESTIONS = MBTI_QUESTIONS.filter((q) => q.inQuick);

export function getMbtiQuestions(mode: MbtiMode): MbtiQuestion[] {
  return mode === 'standard' ? MBTI_QUESTIONS : MBTI_QUICK_QUESTIONS;
}

export const MBTI_TYPES: Record<string, MbtiTypeProfile> = {
  INTJ: {
    code: 'INTJ',
    cnName: '建筑师',
    enName: 'ARCHITECT',
    group: '分析家 · NT',
    accent: '#9D7CE8',
    accentSoft: 'rgba(157,124,232,0.16)',
    rarity: '约 2.1%',
    tagline: '冷静如棋手，在无人看见的棋盘上提前十步落子。',
    summary:
      '你拥有稀缺的系统架构思维与极强的独立意志。你不迷信权威，只臣服于底层逻辑与长远规律；外表克制疏离，内心却对真正认定的事业与极少数知己燃烧着惊人的专注力。',
    cognitiveStack: [
      { code: 'Ni', name: '内倾直觉', role: '主导 · 终局洞察' },
      { code: 'Te', name: '外倾思考', role: '辅助 · 系统落地' },
      { code: 'Fi', name: '内倾情感', role: '第三 · 隐秘准则' },
      { code: 'Se', name: '外倾实感', role: '劣势 · 当下感官' },
    ],
    strengths: ['终局推演与战略布局', '极高认知独立性', '化繁为简的系统能力', '拒绝内耗的高效执行'],
    blindspots: ['对低效与情绪化缺乏耐心', '容易过度超前而显得疏离', '忽略伴侣需要被听见的情绪温度'],
    career: '适合战略咨询、产品/技术架构、量化投资、独立创业、科研与一切需要长线操盘的高门槛领域。',
    relationships: '宁缺毋滥，反感无意义寒暄；一旦确认精神同频，便会给予极度稳定、护短且共同进化的深沉承诺。',
    bestMatches: ['ENFP', 'ENTP'],
    growthAdvice: '允许世界存在 20% 的不完美与非理性，给亲近之人多一点「先共情、再给方案」的缓冲。',
    famousFigures: '埃隆·马斯克 · 克里斯托弗·诺兰 · 尼采 · 简·奥斯汀',
  },
  INTP: {
    code: 'INTP',
    cnName: '逻辑学家',
    enName: 'LOGICIAN',
    group: '分析家 · NT',
    accent: '#9D7CE8',
    accentSoft: 'rgba(157,124,232,0.16)',
    rarity: '约 3.3%',
    tagline: '永远在拆解世界源代码的思想漫游者。',
    summary:
      '你的大脑是一座永不停歇的精密实验室，对万物的第一性原理充满纯粹好奇。比起世俗头衔，你更痴迷于逻辑自洽与思维破壁，常常能一针见血点破别人习以为常的盲区。',
    cognitiveStack: [
      { code: 'Ti', name: '内倾思考', role: '主导 · 逻辑解构' },
      { code: 'Ne', name: '外倾直觉', role: '辅助 · 跨界发散' },
      { code: 'Si', name: '内倾实感', role: '第三 · 经验归档' },
      { code: 'Fe', name: '外倾情感', role: '劣势 · 社交共鸣' },
    ],
    strengths: ['第一性原理深度解构', '客观中立不盲从', '天马行空的跨界联想', '解决棘手难题的创造力'],
    blindspots: ['容易想得太透却迟迟不落地', '对重复性琐事极易失去耐性', '不擅主动维系日常人情往来'],
    career: '适合算法研发、学术研究、架构设计、金融分析、独立创作、游戏机制设计等高自由度脑力赛道。',
    relationships: '最看重智性吸引与松弛边界，喜欢能一起聊宇宙也能各自安静发呆的灵魂伴侣。',
    bestMatches: ['ENTJ', 'ENFJ'],
    growthAdvice: '把「想清楚 70% 就先做出最小原型」当作铁律，行动反馈会给你的大脑带来最棒的新素材。',
    famousFigures: '爱因斯坦 · 比尔·盖茨 · 笛卡尔 · 玛丽·居里',
  },
  ENTJ: {
    code: 'ENTJ',
    cnName: '指挥官',
    enName: 'COMMANDER',
    group: '分析家 · NT',
    accent: '#A985EE',
    accentSoft: 'rgba(169,133,238,0.16)',
    rarity: '约 1.8%',
    tagline: '天生为破局而生，把混沌秩序化为版图。',
    summary:
      '你自带强大的目标感、资源整合力与破局魄力。在别人还在犹豫观望时，你已经看清路径并开始调兵遣将；你享受挑战高难度目标，也天生具备带领团队打胜仗的领导气场。',
    cognitiveStack: [
      { code: 'Te', name: '外倾思考', role: '主导 · 目标统筹' },
      { code: 'Ni', name: '内倾直觉', role: '辅助 · 远景战略' },
      { code: 'Se', name: '外倾实感', role: '第三 · 现场决断' },
      { code: 'Fi', name: '内倾情感', role: '劣势 · 内在柔软' },
    ],
    strengths: ['极强战略落地与组织力', '危机时刻果断拍板', '高标准自我驱动', '精准识别人才与杠杆'],
    blindspots: ['节奏太快易给身边人压迫感', '容易忽略自己与他人的疲惫信号', '把温柔误当成效率的阻碍'],
    career: '适合创始人/CEO、商业操盘、投资并购、管理咨询、大型项目负责人与高竞争核心管理岗。',
    relationships: '欣赏势均力敌、独立自信的伴侣；你的爱往往体现在实打实的托举、规划与护航上。',
    bestMatches: ['INTP', 'INFP'],
    growthAdvice: '真正顶级的掌控力是「刚柔并济」——偶尔慢下来倾听情绪，你会收获更长久的追随与亲密。',
    famousFigures: '史蒂夫·乔布斯 · 拿破仑 · 玛格丽特·撒切尔 · 戈登·拉姆齐',
  },
  ENTP: {
    code: 'ENTP',
    cnName: '辩论家',
    enName: 'DEBATER',
    group: '分析家 · NT',
    accent: '#A985EE',
    accentSoft: 'rgba(169,133,238,0.16)',
    rarity: '约 3.2%',
    tagline: '规则用来被重新定义，灵感永远比常规快半拍。',
    summary:
      '你是天生的破壁者与智性玩家，思维跳跃敏捷、幽默犀利，最擅长在看似无解的僵局里找到意想不到的切口。你厌恶僵化教条，在头脑风暴与高能博弈中如鱼得水。',
    cognitiveStack: [
      { code: 'Ne', name: '外倾直觉', role: '主导 · 无限发散' },
      { code: 'Ti', name: '内倾思考', role: '辅助 · 锋利思辨' },
      { code: 'Fe', name: '外倾情感', role: '第三 · 魅力感染' },
      { code: 'Si', name: '内倾实感', role: '劣势 · 枯燥细节' },
    ],
    strengths: ['极速跨界创意与破局力', '犀利表达与说服魅力', '超高抗压与临场应变', '永不枯竭的好奇心'],
    blindspots: ['三分钟热度，重开局轻收尾', '辩论上头时容易无意刺痛他人', '同时开太多副本导致精力分散'],
    career: '适合连续创业、品牌策划、风险投资、内容媒体、商务谈判、创新产品与跨界顾问。',
    relationships: '需要势均力敌的有趣灵魂，一起探索新鲜世界、彼此接住对方的奇思妙想。',
    bestMatches: ['INFJ', 'INTJ'],
    growthAdvice: '给自己找一个靠谱的执行搭档或固定收尾机制，把最精彩的 10% 灵感打磨成传世作品。',
    famousFigures: '列奥纳多·达·芬奇 · 理查德·费曼 · 马克·吐温 · 托马斯·爱迪生',
  },
  INFJ: {
    code: 'INFJ',
    cnName: '提倡者',
    enName: 'ADVOCATE',
    group: '外交家 · NF',
    accent: '#54B88B',
    accentSoft: 'rgba(84,184,139,0.16)',
    rarity: '约 1.5%',
    tagline: '温柔如月光，却拥有看透人心与时代脉络的深邃直觉。',
    summary:
      '你是最稀有的理想主义洞察者，兼具极高的共情敏锐度与冷静的终局直觉。你外表温和克制，内心却有着清晰而坚定的精神秩序，渴望所做之事既有深度、又能真正照亮他人。',
    cognitiveStack: [
      { code: 'Ni', name: '内倾直觉', role: '主导 · 深度洞见' },
      { code: 'Fe', name: '外倾情感', role: '辅助 · 温柔共情' },
      { code: 'Ti', name: '内倾思考', role: '第三 · 冷静剖析' },
      { code: 'Se', name: '外倾实感', role: '劣势 · 现实感官' },
    ],
    strengths: ['一眼看穿人心的直觉力', '温柔而有分寸的疗愈感', '对意义感与美学的执着', '低调却坚定的长线定力'],
    blindspots: ['习惯替他人吸收负面情绪导致内耗', '失望累积到临界点会果断「关门」', '容易对自己要求过于完美'],
    career: '适合心理咨询、品牌叙事、内容创作、体验设计、教育人文、组织发展与艺术策展。',
    relationships: '渴望灵魂深处的双向透明与彼此懂得，不爱肤浅试探，爱得克制而长情。',
    bestMatches: ['ENTP', 'ENFP'],
    growthAdvice: '你的善意很珍贵，请把情绪边界留给真正双向奔赴的人，不必替全世界兜底。',
    famousFigures: '荣格 · 陀思妥耶夫斯基 · 马丁·路德·金 · 柏拉图',
  },
  INFP: {
    code: 'INFP',
    cnName: '调停者',
    enName: 'MEDIATOR',
    group: '外交家 · NF',
    accent: '#54B88B',
    accentSoft: 'rgba(84,184,139,0.16)',
    rarity: '约 4.4%',
    tagline: '在喧嚣尘世里，独自守护一座诗意与真诚的花园。',
    summary:
      '你拥有极其丰盈的情感宇宙与独特的美学感知力，忠于内心真实的价值与热爱。你厌恶虚伪与功利算计，看似柔软温和，实则在触及底线与信仰时拥有惊人的骨气。',
    cognitiveStack: [
      { code: 'Fi', name: '内倾情感', role: '主导 · 灵魂真我' },
      { code: 'Ne', name: '外倾直觉', role: '辅助 · 诗意想象' },
      { code: 'Si', name: '内倾实感', role: '第三 · 记忆珍藏' },
      { code: 'Te', name: '外倾思考', role: '劣势 · 世俗效率' },
    ],
    strengths: ['极高艺术审美与原创力', '真诚纯粹的深度共情', '忠于自我不随波逐流', '总能看见他人身上的闪光'],
    blindspots: ['过度理想化易在现实落差中受伤', '面对冲突容易回避或默默内耗', '行动力容易受当下情绪左右'],
    career: '适合文学写作、视觉/音乐创作、心理疗愈、独立品牌、人文研究与有温度的创意事业。',
    relationships: '追求纯粹而深度的灵魂共振，重细节、重真诚，一旦交付真心便毫无保留。',
    bestMatches: ['ENFJ', 'ENTJ'],
    growthAdvice: '把丰沛的感受转化为可见的作品与微小的日常行动，让理想在现实里生根发芽。',
    famousFigures: '莎士比亚 · 梵高 · 宫崎骏 · 托尔金',
  },
  ENFJ: {
    code: 'ENFJ',
    cnName: '主人公',
    enName: 'PROTAGONIST',
    group: '外交家 · NF',
    accent: '#54B88B',
    accentSoft: 'rgba(84,184,139,0.16)',
    rarity: '约 2.5%',
    tagline: '自带光芒的灵魂引路人，总能唤醒他人最好的模样。',
    summary:
      '你天生拥有极强的感染力、情绪洞察与号召力，既能迅速凝聚人心，又能看见每个人的潜能。你热衷于推动正向改变，是团队与亲友圈里最温暖、也最具凝聚力的太阳。',
    cognitiveStack: [
      { code: 'Fe', name: '外倾情感', role: '主导 · 凝聚人心' },
      { code: 'Ni', name: '内倾直觉', role: '辅助 · 愿景洞察' },
      { code: 'Se', name: '外倾实感', role: '第三 · 现场魅力' },
      { code: 'Ti', name: '内倾思考', role: '劣势 · 抽离自省' },
    ],
    strengths: ['极强演讲感染与凝聚力', '精准捕捉群体情绪', '善于激励与成就他人', '兼具温度与行动力'],
    blindspots: ['容易过度付出而忽略自身需求', '太在意他人是否满意导致疲惫', '有时会过度替别人操心选择'],
    career: '适合品牌公关、高管教练、教育培训、团队管理、媒体主持、社群运营与人文领导岗。',
    relationships: '热忱大方、仪式感满满，渴望与伴侣共同成长、彼此照亮。',
    bestMatches: ['INFP', 'ISFP'],
    growthAdvice: '学会心安理得地先照顾好自己的电量，不必永远扮演那个无所不能的拯救者。',
    famousFigures: '奥普拉 · 巴拉克·奥巴马 · 本·阿弗莱克 · 玛雅·安吉罗',
  },
  ENFP: {
    code: 'ENFP',
    cnName: '竞选者',
    enName: 'CAMPAIGNER',
    group: '外交家 · NF',
    accent: '#5EC496',
    accentSoft: 'rgba(94,196,150,0.16)',
    rarity: '约 8.1%',
    tagline: '眼里有星火的自由灵魂，把平凡日子过成奇遇。',
    summary:
      '你充满生命力、创造力与赤诚热忱，总能在寻常生活里发现令人心动的可能性。你既能用幽默与温暖瞬间拉近距离，又在喧嚣背后藏着一颗极其敏感、渴望深度连接的灵魂。',
    cognitiveStack: [
      { code: 'Ne', name: '外倾直觉', role: '主导 · 灵感星火' },
      { code: 'Fi', name: '内倾情感', role: '辅助 · 真诚热爱' },
      { code: 'Te', name: '外倾思考', role: '第三 · 阶段冲刺' },
      { code: 'Si', name: '内倾实感', role: '劣势 · 琐碎常规' },
    ],
    strengths: ['源源不断的创意与跨界力', '极强亲和力与氛围感染力', '对世界永葆好奇与热忱', '总能为低谷注入希望'],
    blindspots: ['注意力容易被新奇事物分散', '不喜机械重复，后期耐力偏弱', '快乐外表下偶尔会突然情绪低落'],
    career: '适合创意营销、内容博主、产品创新、演艺艺术、品牌策划、心理与跨文化交流。',
    relationships: '爱得热烈真诚，需要既能陪你疯、又能稳稳接住你情绪的伴侣。',
    bestMatches: ['INTJ', 'INFJ'],
    growthAdvice: '选定 1~2 件真正热爱的长期主线深耕，你的天赋叠加专注将会爆发出惊人能量。',
    famousFigures: '罗宾·威廉姆斯 · 华特·迪士尼 · 昆汀·塔伦蒂诺 · 萨尔瓦多·达利',
  },
  ISTJ: {
    code: 'ISTJ',
    cnName: '物流师',
    enName: 'LOGISTICIAN',
    group: '守护者 · SJ',
    accent: '#5B9BD5',
    accentSoft: 'rgba(91,155,213,0.16)',
    rarity: '约 11.6%',
    tagline: '沉默的基石，用极致可靠兑现每一句承诺。',
    summary:
      '你务实严谨、重信守诺、极度尊重事实与秩序。你不爱空喊口号，习惯用扎实的细节与稳定的交付赢得敬重；在瞬息万变的时代里，你的定力与执行力是最稀缺的压舱石。',
    cognitiveStack: [
      { code: 'Si', name: '内倾实感', role: '主导 · 精准沉淀' },
      { code: 'Te', name: '外倾思考', role: '辅助 · 秩序执行' },
      { code: 'Fi', name: '内倾情感', role: '第三 · 隐忍担当' },
      { code: 'Ne', name: '外倾直觉', role: '劣势 · 突发变数' },
    ],
    strengths: ['极度可靠的履约与执行力', '敏锐的数据与细节把控', '抗压稳健不浮躁', '清晰的原则与责任边界'],
    blindspots: ['面对突发变化时容易紧绷', '不擅表达柔软情绪显得偏严肃', '有时过于依赖既有经验'],
    career: '适合金融审计、法律合规、工程研发、供应链管理、精密制造与大机构核心运营。',
    relationships: '慢热但极度专一，不画大饼，把爱落实在衣食住行与长久兜底的行动里。',
    bestMatches: ['ESFP', 'ESTP'],
    growthAdvice: '偶尔允许自己跳出既定流程去体验一次计划外的惊喜，放松并不等于失控。',
    famousFigures: '沃伦·巴菲特 · 安格拉·默克尔 · 乔治·华盛顿 · 娜塔莉·波特曼',
  },
  ISFJ: {
    code: 'ISFJ',
    cnName: '守卫者',
    enName: 'DEFENDER',
    group: '守护者 · SJ',
    accent: '#5B9BD5',
    accentSoft: 'rgba(91,155,213,0.16)',
    rarity: '约 13.8%',
    tagline: '不动声色的守护者，把温柔织进最细微的日常。',
    summary:
      '你细腻体贴、踏实周全，拥有极佳的观察力与记忆力，总能记得身边人的喜好与不易。你低调不争锋，却在无数关键时刻用静水流深的耐心与担当撑起一片安稳天地。',
    cognitiveStack: [
      { code: 'Si', name: '内倾实感', role: '主导 · 细微记忆' },
      { code: 'Fe', name: '外倾情感', role: '辅助 · 润物无声' },
      { code: 'Ti', name: '内倾思考', role: '第三 · 务实分析' },
      { code: 'Ne', name: '外倾直觉', role: '劣势 · 未知焦虑' },
    ],
    strengths: ['极致的周全与细节体贴', '温和坚韧的长期耐心', '高度忠诚与责任心', '出色的服务与审美协调力'],
    blindspots: ['不懂拒绝，容易委屈自己成全别人', '习惯把压力藏在心里默默消化', '面对剧烈变动时缺乏安全感'],
    career: '适合医疗健康、客户成功、精品酒店/文旅、行政统筹、室内设计、教育与财务规划。',
    relationships: '最温暖踏实的伴侣，懂得把生活过出烟火气，渴望被真诚看见与珍惜。',
    bestMatches: ['ESFP', 'ESTP'],
    growthAdvice: '温和地表达「不」并不会破坏关系，反而能让别人更尊重你的付出与边界。',
    famousFigures: '碧昂丝 · 凯特王妃 · 安妮·海瑟薇 · 塞莱娜·戈麦斯',
  },
  ESTJ: {
    code: 'ESTJ',
    cnName: '总经理',
    enName: 'EXECUTIVE',
    group: '守护者 · SJ',
    accent: '#68A8E2',
    accentSoft: 'rgba(104,168,226,0.16)',
    rarity: '约 8.7%',
    tagline: '秩序的缔造者，把一切蓝图高效变为现实。',
    summary:
      '你干练果断、责任感爆棚，天生擅长建立规则、协调资源并推动项目按期达成。你崇尚公平、效率与真本事，有你在的团队很少会陷入混乱或无休止的扯皮。',
    cognitiveStack: [
      { code: 'Te', name: '外倾思考', role: '主导 · 高效统筹' },
      { code: 'Si', name: '内倾实感', role: '辅助 · 稳健标准' },
      { code: 'Ne', name: '外倾直觉', role: '第三 · 务实延展' },
      { code: 'Fi', name: '内倾情感', role: '劣势 · 柔和共情' },
    ],
    strengths: ['雷厉风行的执行与交付', '极强制度建设与管理力', '坦率直接、敢扛责任', '清晰的商业与现实判断'],
    blindspots: ['沟通偏直率，易让人觉得强势', '对慢节奏或感性表达缺乏耐心', '容易把工作标准带入亲密关系'],
    career: '适合企业高管、运营总监、项目管理、金融银行、法务政务与实业经营。',
    relationships: '重承诺、有担当，习惯用实际行动保障家庭与伴侣的安稳未来。',
    bestMatches: ['ISFP', 'ISTP'],
    growthAdvice: '在追求「对事不对人」的同时，多留一分对情绪差异的包容，你的号召力会更有温度。',
    famousFigures: '约翰·洛克菲勒 · 亨利·福特 · 艾玛·沃特森 · 米歇尔·奥巴马',
  },
  ESFJ: {
    code: 'ESFJ',
    cnName: '执政官',
    enName: 'CONSUL',
    group: '守护者 · SJ',
    accent: '#68A8E2',
    accentSoft: 'rgba(104,168,226,0.16)',
    rarity: '约 12.3%',
    tagline: '人情与氛围的织梦者，让所到之处皆有归属感。',
    summary:
      '你热情周到、极擅读懂人情世故与社交场合的微妙氛围。你珍视亲情、友情与社区联结，总能妥帖照顾好每个人的感受，是人群中最让人安心的粘合剂与组织者。',
    cognitiveStack: [
      { code: 'Fe', name: '外倾情感', role: '主导 · 温暖联结' },
      { code: 'Si', name: '内倾实感', role: '辅助 · 贴心周全' },
      { code: 'Ne', name: '外倾直觉', role: '第三 · 社交活力' },
      { code: 'Ti', name: '内倾思考', role: '劣势 · 独立抽离' },
    ],
    strengths: ['极佳的人际协调与组织力', '温暖体贴的仪式感', '敏锐察觉他人需求', '可靠守信的合作精神'],
    blindspots: ['容易过度在意他人的评价与认可', '面对冷暴力或冲突时极易焦虑', '常因顾全大局而压抑真实想法'],
    career: '适合公关活动、人力资源、高端销售、品牌社群、教育管理与客户关系核心岗。',
    relationships: '极其重视家庭与双向回应，愿意倾注心力经营一段长久、有烟火气的亲密关系。',
    bestMatches: ['ISFP', 'ISTP'],
    growthAdvice: '真正的被爱不需要靠时刻讨好换取，坦然展露自己的小任性同样值得被珍惜。',
    famousFigures: '泰勒·斯威夫特 · 休·杰克曼 · 比尔·克林顿 · 安妮·弗兰克',
  },
  ISTP: {
    code: 'ISTP',
    cnName: '鉴赏家',
    enName: 'VIRTUOSO',
    group: '探险家 · SP',
    accent: '#E2A84B',
    accentSoft: 'rgba(226,168,75,0.16)',
    rarity: '约 5.4%',
    tagline: '冷静的实战派匠人，在危机瞬间最先看清机关所在。',
    summary:
      '你头脑冷静、动手与实战能力极强，偏爱通过亲身拆解与实操去掌握世界的运转规律。你话不多却句句在点子上，讨厌繁文缛节，在高压突发状况下反而格外沉着游刃有余。',
    cognitiveStack: [
      { code: 'Ti', name: '内倾思考', role: '主导 · 精密拆解' },
      { code: 'Se', name: '外倾实感', role: '辅助 · 临场掌控' },
      { code: 'Ni', name: '内倾直觉', role: '第三 · 关键预判' },
      { code: 'Fe', name: '外倾情感', role: '劣势 · 情绪表露' },
    ],
    strengths: ['极强危机处理与实战手艺', '冷静务实、不被情绪裹挟', '超强空间感与工具掌控力', '自带酷感与松弛边界'],
    blindspots: ['对长篇大论的情感沟通容易失语', '对长期固定承诺有时会下意识抗拒', '不喜提前做太细的长远规划'],
    career: '适合硬件/软件工程、工业设计、金融交易、摄影剪辑、飞行/竞技运动与独立技术专家。',
    relationships: '崇尚轻松不粘人的高质量陪伴，用默默修好一切问题的行动力表达深情。',
    bestMatches: ['ESFJ', 'ESTJ'],
    growthAdvice: '偶尔把你心里真实的在意说出口，哪怕只有一句，对亲近的人来说都是巨大的定心丸。',
    famousFigures: '克林特·伊斯特伍德 · 迈克尔·乔丹 · 李小龙 · 汤姆·克鲁斯',
  },
  ISFP: {
    code: 'ISFP',
    cnName: '探险家',
    enName: 'ADVENTURER',
    group: '探险家 · SP',
    accent: '#E2A84B',
    accentSoft: 'rgba(226,168,75,0.16)',
    rarity: '约 8.8%',
    tagline: '用感官与美学丈量世界的低调艺术家。',
    summary:
      '你拥有极其敏锐的审美品位与当下感知力，温柔自由、不喜被标签和条框束缚。你不爱高调炫耀，却总能在穿搭、摄影、音乐或生活质感里流露出令人惊艳的独特格调。',
    cognitiveStack: [
      { code: 'Fi', name: '内倾情感', role: '主导 · 审美真我' },
      { code: 'Se', name: '外倾实感', role: '辅助 · 感官美学' },
      { code: 'Ni', name: '内倾直觉', role: '第三 · 灵光直觉' },
      { code: 'Te', name: '外倾思考', role: '劣势 · 功利规划' },
    ],
    strengths: ['天生出众的审美与色彩直觉', '温和真诚、不带攻击性', '极擅享受当下生活质感', '在热爱领域爆发惊人专注'],
    blindspots: ['面对严厉批评或高压竞争容易退缩', '对长远财务与职业规划偏佛系', '不擅主动推销自己的才华'],
    career: '适合视觉设计、摄影时尚、插画音乐、主理人品牌、花艺咖啡与一切美学创意行业。',
    relationships: '深情且尊重彼此自由，喜欢安静牵手看日落、用细腻行动传达爱意。',
    bestMatches: ['ENFJ', 'ESFJ'],
    growthAdvice: '你的好品味本身就是稀缺生产力，大胆展示你的作品，并配上一套轻量化的变现节奏。',
    famousFigures: '迈克尔·杰克逊 · 弗里达·卡罗 · 鲍勃·迪伦 · 蕾哈娜',
  },
  ESTP: {
    code: 'ESTP',
    cnName: '企业家',
    enName: 'ENTREPRENEUR',
    group: '探险家 · SP',
    accent: '#ECA944',
    accentSoft: 'rgba(236,169,68,0.16)',
    rarity: '约 4.3%',
    tagline: '天生属于实战场，一眼捕捉风口并果断出击。',
    summary:
      '你精力充沛、胆大心细、极擅察言观色与把握当下机会。比起纸上谈兵，你更相信在真实博弈中快速试错、顺势放大战果；你的幽默与行动力让你在任何场合都能迅速破冰。',
    cognitiveStack: [
      { code: 'Se', name: '外倾实感', role: '主导 · 敏锐捕捉' },
      { code: 'Ti', name: '内倾思考', role: '辅助 · 实战精算' },
      { code: 'Fe', name: '外倾情感', role: '第三 · 社交控场' },
      { code: 'Ni', name: '内倾直觉', role: '劣势 · 长线沉淀' },
    ],
    strengths: ['极快商业嗅觉与行动力', '谈判控场与破冰魅力', '极高风险承受与临场应变', '拒绝内耗的爽快能量'],
    blindspots: ['容易追求即时刺激而忽略长线复利', '节奏太快偶有疏漏细节或风险', '不耐烦冗长的理论铺垫'],
    career: '适合商业拓展、创业交易、投行销售、危机公关、体育竞技与高节奏实战岗位。',
    relationships: '热烈有趣、大方直接，能带伴侣体验最鲜活精彩的世界。',
    bestMatches: ['ISFJ', 'ISTJ'],
    growthAdvice: '在疾驰破局的同时，留出 10% 的时间做长线复盘与风控，你会走得既快又稳。',
    famousFigures: '欧内斯特·海明威 · 麦当娜 · 温斯顿·丘吉尔 · 艾迪·墨菲',
  },
  ESFP: {
    code: 'ESFP',
    cnName: '表演者',
    enName: 'ENTERTAINER',
    group: '探险家 · SP',
    accent: '#ECA944',
    accentSoft: 'rgba(236,169,68,0.16)',
    rarity: '约 8.5%',
    tagline: '自带聚光灯的生活家，把此刻点燃成最璀璨的烟火。',
    summary:
      '你热情明媚、极具感染力与生活审美，天生懂得如何让周围人开心并享受当下。你真诚不做作、行动力敏捷，能敏锐捕捉流行与人情温度，是人群中无可替代的能量源。',
    cognitiveStack: [
      { code: 'Se', name: '外倾实感', role: '主导 · 鲜活体验' },
      { code: 'Fi', name: '内倾情感', role: '辅助 · 真挚热烈' },
      { code: 'Te', name: '外倾思考', role: '第三 · 实用落地' },
      { code: 'Ni', name: '内倾直觉', role: '劣势 · 长远克制' },
    ],
    strengths: ['极强舞台感与情绪感染力', '敏锐时尚与生活美学', '真诚坦率、极易赢得信任', '超强的即时共情与行动'],
    blindspots: ['容易逃避枯燥但必要的长期规划', '情绪来得快，消费或决定偶有冲动', '害怕孤单或冷场'],
    career: '适合演艺主持、时尚买手、活动策划、短视频内容、品牌体验与高端公关。',
    relationships: '爱得热烈直白、仪式感拉满，渴望一个懂得欣赏你明媚、也能给你安稳港湾的人。',
    bestMatches: ['ISFJ', 'ISTJ'],
    growthAdvice: '为自己的天赋配上清晰的长期储蓄与代表作目标，灿烂的当下也能沉淀为长久的底气。',
    famousFigures: '玛丽莲·梦露 · 杰米·奥利弗 · 阿黛尔 · 埃尔顿·约翰',
  },
};

export interface AxisScore {
  axis: MbtiAxis;
  leftCode: string;
  leftLabel: string;
  rightCode: string;
  rightLabel: string;
  leftPercent: number;
  rightPercent: number;
  winner: 'left' | 'right';
}

export interface MbtiResult {
  code: string; // e.g. INTJ
  identity: 'A' | 'T';
  fullCode: string; // e.g. INTJ-A
  profile: MbtiTypeProfile;
  axes: AxisScore[];
  mode: MbtiMode;
  questionCount: number;
}

const AXIS_META: Record<
  MbtiAxis,
  { leftCode: string; leftLabel: string; rightCode: string; rightLabel: string }
> = {
  EI: { leftCode: 'E', leftLabel: '外向', rightCode: 'I', rightLabel: '内向' },
  SN: { leftCode: 'S', leftLabel: '实感', rightCode: 'N', rightLabel: '直觉' },
  TF: { leftCode: 'T', leftLabel: '理智', rightCode: 'F', rightLabel: '情感' },
  JP: { leftCode: 'J', leftLabel: '计划', rightCode: 'P', rightLabel: '展望' },
  AT: { leftCode: 'A', leftLabel: '坚决', rightCode: 'T', rightLabel: '敏感' },
};

/**
 * answers: 每题得分范围 [-3..+3]（+3 = 非常同意, 0 = 中立, -3 = 非常反对）
 */
export function calculateMbtiResult(
  questions: MbtiQuestion[],
  answers: number[],
  mode: MbtiMode
): MbtiResult {
  const rawSum: Record<MbtiAxis, number> = { EI: 0, SN: 0, TF: 0, JP: 0, AT: 0 };
  const maxAbs: Record<MbtiAxis, number> = { EI: 0, SN: 0, TF: 0, JP: 0, AT: 0 };

  questions.forEach((q, idx) => {
    const val = answers[idx] ?? 0;
    const signed = q.direction === 'first' ? val : -val;
    rawSum[q.axis] += signed;
    maxAbs[q.axis] += 3;
  });

  const axes: AxisScore[] = (['EI', 'SN', 'TF', 'JP', 'AT'] as MbtiAxis[]).map((axis) => {
    const meta = AXIS_META[axis];
    const max = maxAbs[axis] || 1;
    // 将 [-max, +max] 映射到 [0%, 100%]，并微调避免恰好 50/50
    let leftPct = Math.round(((rawSum[axis] + max) / (2 * max)) * 100);
    if (leftPct === 50) leftPct = rawSum[axis] >= 0 ? 51 : 49;
    leftPct = Math.max(8, Math.min(92, leftPct));
    const rightPct = 100 - leftPct;
    return {
      axis,
      ...meta,
      leftPercent: leftPct,
      rightPercent: rightPct,
      winner: leftPct >= 50 ? 'left' : 'right',
    };
  });

  const code = axes
    .slice(0, 4)
    .map((a) => (a.winner === 'left' ? a.leftCode : a.rightCode))
    .join('');
  const identity: 'A' | 'T' = axes[4].winner === 'left' ? 'A' : 'T';
  const profile = MBTI_TYPES[code] ?? MBTI_TYPES.INFJ;

  return {
    code,
    identity,
    fullCode: `${code}-${identity}`,
    profile,
    axes,
    mode,
    questionCount: questions.length,
  };
}
