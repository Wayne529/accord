export type HouseId = 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff';

export interface HouseInfo {
  id: HouseId;
  name: string;
  enName: string;
  founder: string;
  animal: string;
  element: string;
  motto: string;
  primaryColor: string;
  secondaryColor: string;
  particleColors: string[];
  traits: string[];
  description: string;
  famousMembers: string;
  hatWhisper: string;
}

export interface QuizOption {
  label: string;
  weights: Partial<Record<HouseId, number>>;
}

export interface HogwartsQuestion {
  id: number;
  category: string;
  question: string;
  options: QuizOption[];
}

export const HOUSES: Record<HouseId, HouseInfo> = {
  gryffindor: {
    id: 'gryffindor',
    name: '格兰芬多',
    enName: 'GRYFFINDOR',
    founder: '戈德里克·格兰芬多',
    animal: '雄狮',
    element: '火',
    motto: '勇气、胆识与骑士精神，属于那些内心炽热无畏之人。',
    primaryColor: '#A62822',
    secondaryColor: '#E4B75B',
    particleColors: ['#D93829', '#F0C05A', '#FF784F', '#FFF0C2'],
    traits: ['无畏勇气', '赤诚热忱', '行动力', '守护之心'],
    description:
      '你拥有一颗炽热而坦荡的心，面对不公与未知时习惯挺身而出。比起漫长的权衡利弊，你更相信直觉、正义感与在关键时刻豁出去的胆识。',
    famousMembers: '哈利·波特 · 赫敏·格兰杰 · 阿不思·邓布利多 · 米勒娃·麦格',
    hatWhisper: '啊，多么炽热的勇气与坦荡的胆识……你从不畏惧在关键时刻迈出那一步！',
  },
  slytherin: {
    id: 'slytherin',
    name: '斯莱特林',
    enName: 'SLYTHERIN',
    founder: '萨拉查·斯莱特林',
    animal: '银蛇',
    element: '水',
    motto: '精明、野心与审时度势，终将引领你走向伟大的彼岸。',
    primaryColor: '#1E6B4B',
    secondaryColor: '#C5CFD6',
    particleColors: ['#299969', '#D6E0E6', '#56D69C', '#93B8A8'],
    traits: ['深谋远虑', '目标感', '优雅掌控', '极度忠诚'],
    description:
      '你头脑冷静、洞察人性，渴望成就非凡并深谙审时度势之道。你不轻易交心，但一旦认定自己人与目标，便会展现出惊人的定力与资源整合力。',
    famousMembers: '西弗勒斯·斯内普 · 梅林 · 德拉科·马尔福 · 霍拉斯·斯拉格霍恩',
    hatWhisper: '极具野心，头脑精明，而且渴望证明自己……你天生懂得如何掌控全局！',
  },
  ravenclaw: {
    id: 'ravenclaw',
    name: '拉文克劳',
    enName: 'RAVENCLAW',
    founder: '罗伊纳·拉文克劳',
    animal: '青铜鹰',
    element: '风',
    motto: '过人的智慧与独立思考，是人类最宝贵的财富。',
    primaryColor: '#1D4B7A',
    secondaryColor: '#C99A6B',
    particleColors: ['#3478BF', '#DFB07C', '#7AB4F0', '#E6EEF7'],
    traits: ['敏锐洞察', '好奇心', '独立审美', '创造力'],
    description:
      '你对世界的底层规律充满好奇，享受独立思考与精神世界的丰盈。你不随波逐流，拥有独特的审美品位与跳出框架解决难题的创造力。',
    famousMembers: '卢娜·洛夫古德 · 菲利乌斯·弗立维 · 秋·张 · 加里克·奥利凡德',
    hatWhisper: '多么清晰而敏锐的头脑！对真理与奥秘的渴望，早已刻在你的骨子里……',
  },
  hufflepuff: {
    id: 'hufflepuff',
    name: '赫奇帕奇',
    enName: 'HUFFLEPUFF',
    founder: '赫尔加·赫奇帕奇',
    animal: '獾',
    element: '土',
    motto: '忠诚、正直、耐心与善意，让每一份坚持都开出温暖的花。',
    primaryColor: '#C2932B',
    secondaryColor: '#2B2620',
    particleColors: ['#E6B645', '#F7DC8C', '#C48E24', '#FFF3CF'],
    traits: ['温暖真诚', '坚韧耐心', '公平正义', '深厚情谊'],
    description:
      '你拥有最难得的松弛感、同理心与脚踏实地的韧性。你不爱虚伪的攀比，懂得欣赏生活细微的美好，是身边人最安心、最值得托付的避风港。',
    famousMembers: '纽特·斯卡曼德 · 塞德里克·迪戈里 · 尼法朵拉·唐克斯 · 斯普劳特教授',
    hatWhisper: '如此温暖、正直而坚韧的灵魂……这份不骄不躁的赤诚，实在难能可贵！',
  },
};

/**
 * 源自官方 Wizarding World (Pottermore) 经典中文版分院题库（10 题完整仪式版）
 */
export const HOGWARTS_QUESTIONS: HogwartsQuestion[] = [
  {
    id: 1,
    category: '序幕 · 光影',
    question: '黎明还是黄昏？',
    options: [
      { label: '黎明 — 晨光初破，万物待启', weights: { gryffindor: 3, ravenclaw: 3 } },
      { label: '黄昏 — 暮色深沉，余晖神秘', weights: { slytherin: 3, hufflepuff: 3 } },
    ],
  },
  {
    id: 2,
    category: '心境 · 意象',
    question: '森林还是河流？',
    options: [
      { label: '森林 — 古木参天，幽深未知', weights: { gryffindor: 3, ravenclaw: 3 } },
      { label: '河流 — 奔流不息，顺势而行', weights: { hufflepuff: 3, slytherin: 3 } },
    ],
  },
  {
    id: 3,
    category: '本心 · 畏惧',
    question: '你最难以忍受别人怎样称呼你？',
    options: [
      { label: '平凡庸碌', weights: { slytherin: 4, gryffindor: 1 } },
      { label: '愚昧无知', weights: { ravenclaw: 4, slytherin: 1 } },
      { label: '懦弱胆怯', weights: { gryffindor: 4, hufflepuff: 1 } },
      { label: '自私冷漠', weights: { hufflepuff: 4, gryffindor: 1 } },
    ],
  },
  {
    id: 4,
    category: '身后 · 铭记',
    question: '百年之后，当人们提起你的名字，你最希望听到什么？',
    options: [
      { label: '充满怀念，但嘴角带着温暖的微笑', weights: { hufflepuff: 4 } },
      { label: '渴望听更多关于你跌宕起伏的冒险故事', weights: { gryffindor: 4 } },
      { label: '由衷赞叹你曾留下的智慧与卓越成就', weights: { ravenclaw: 4 } },
      { label: '不在乎身后评价，只在乎活着时他们对你的态度', weights: { slytherin: 4 } },
    ],
  },
  {
    id: 5,
    category: '魔药 · 抉择',
    question: '四只高脚杯摆在面前，你会端起哪一杯一饮而尽？',
    options: [
      { label: '闪烁着碎钻般耀眼光芒的起泡银液', weights: { ravenclaw: 4 } },
      { label: '浓稠醇厚、散发着李子与黑巧克力香气的深紫魔药', weights: { hufflepuff: 4 } },
      { label: '金光璀璨、令人目眩神迷的炽热液体', weights: { gryffindor: 4 } },
      { label: '如墨水般深黑、隐约浮现奇异幻象的神秘魔药', weights: { slytherin: 4 } },
    ],
  },
  {
    id: 6,
    category: '秘境 · 驻足',
    question: '步入一座施了魔法的古老花园，什么最先吸引你的脚步？',
    options: [
      { label: '一棵枝叶泛着银光、挂满金色苹果的奇树', weights: { ravenclaw: 4 } },
      { label: '几朵圆滚滚、正凑在一起窃窃私语的红蘑菇', weights: { hufflepuff: 4 } },
      { label: '一汪冒着气泡、池底似乎藏着发光宝物的深潭', weights: { slytherin: 4 } },
      { label: '一座眼神仿佛在微微眨动的古老巫师雕像', weights: { gryffindor: 4 } },
    ],
  },
  {
    id: 7,
    category: '匣藏 · 启封',
    question: '四个神秘的盒子静置案上，你会选择打开哪一只？',
    options: [
      { label: '小巧温润的玳瑁盒，里面隐约传来细微的吱吱声', weights: { hufflepuff: 4 } },
      { label: '乌黑发亮的漆盒，镶着银锁与隐秘的梅林符文', weights: { slytherin: 4 } },
      { label: '雕花华丽的金盒，铭刻着「为值得之人藏有秘密知识」', weights: { ravenclaw: 4 } },
      { label: '朴素厚重的锡盒，刻着「我只为配得上我的人开启」', weights: { gryffindor: 4 } },
    ],
  },
  {
    id: 8,
    category: '奇遇 · 应对',
    question: '一位麻瓜在街上拦住你，声称他确信你是巫师，你会怎么做？',
    options: [
      { label: '好奇地反问他，究竟是什么细节让他这么想', weights: { ravenclaw: 4 } },
      { label: '顺着他承认，并笑问他要不要免费体验一道恶咒', weights: { slytherin: 4 } },
      { label: '大方承认，然后转身离去让他自己琢磨是不是在虚张声势', weights: { gryffindor: 4 } },
      { label: '温和地表示担心他的精神状态，建议他尽快看看医生', weights: { hufflepuff: 4 } },
    ],
  },
  {
    id: 9,
    category: '魔典 · 研习',
    question: '在霍格沃茨，你最期待深入钻研哪一类魔法？',
    options: [
      { label: '黑魔法防御术与刺激的实战决斗', weights: { gryffindor: 4 } },
      { label: '古代魔文、占卜与不为人知的深奥秘术', weights: { ravenclaw: 4 } },
      { label: '高阶魔药学、大脑封闭术与精妙策略', weights: { slytherin: 4 } },
      { label: '神奇动物保护、草药学与治愈魔法', weights: { hufflepuff: 4 } },
    ],
  },
  {
    id: 10,
    category: '终章 · 歧路',
    question: '月色下走到十字路口，你会选择哪一条小径？',
    options: [
      { label: '宽阔阳光、草木青翠的林间大道', weights: { hufflepuff: 3, gryffindor: 1 } },
      { label: '狭窄幽暗、挂着古老提灯的鹅卵石小巷', weights: { slytherin: 4 } },
      { label: '蜿蜒曲折、落叶铺满的神秘森林幽径', weights: { gryffindor: 4 } },
      { label: '两旁伫立着古老建筑与静谧书阁的石阶路', weights: { ravenclaw: 4 } },
    ],
  },
];

export interface SortingResult {
  winner: HouseInfo;
  runnerUp: HouseInfo;
  isHatstall: boolean;
  percentages: Array<{ house: HouseInfo; percent: number; score: number }>;
}

export function calculateSortingResult(
  answers: Array<Partial<Record<HouseId, number>>>
): SortingResult {
  const scores: Record<HouseId, number> = {
    gryffindor: 0,
    slytherin: 0,
    ravenclaw: 0,
    hufflepuff: 0,
  };

  answers.forEach((weights) => {
    (Object.keys(weights) as HouseId[]).forEach((h) => {
      scores[h] += weights[h] ?? 0;
    });
  });

  const total = Object.values(scores).reduce((sum, v) => sum + v, 0) || 1;
  const sorted = (Object.keys(scores) as HouseId[])
    .map((id) => ({
      house: HOUSES[id],
      score: scores[id],
      percent: Math.round((scores[id] / total) * 100),
    }))
    .sort((a, b) => b.score - a.score);

  const isHatstall = sorted[0].score - sorted[1].score <= 2;

  return {
    winner: sorted[0].house,
    runnerUp: sorted[1].house,
    isHatstall,
    percentages: sorted,
  };
}
