export type HouseId = 'gryffindor' | 'slytherin' | 'ravenclaw' | 'hufflepuff';
export type SortingMode = 'quick' | 'full';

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
  inQuick?: boolean;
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
 * 源自官方 Wizarding World (Pottermore) 完整中文版 28 题分院题库
 * - 初步分院（10 题）：精选 10 道最具区分度的核心原版题（inQuick: true）
 * - 进阶全量（28 题）：完整涵盖官方 8 大题池全部 28 道经典原版题
 */
export const HOGWARTS_FULL_QUESTIONS: HogwartsQuestion[] = [
  {
    id: 1,
    inQuick: true,
    category: '直觉 · 光影',
    question: '黎明还是黄昏？',
    options: [
      { label: '黎明 — 晨光初破，万物待启', weights: { gryffindor: 3, ravenclaw: 3 } },
      { label: '黄昏 — 暮色深沉，余晖神秘', weights: { slytherin: 3, hufflepuff: 3 } },
    ],
  },
  {
    id: 2,
    inQuick: true,
    category: '直觉 · 意象',
    question: '森林还是河流？',
    options: [
      { label: '森林 — 古木参天，幽深未知', weights: { gryffindor: 3, ravenclaw: 3 } },
      { label: '河流 — 奔流不息，顺势而行', weights: { hufflepuff: 3, slytherin: 3 } },
    ],
  },
  {
    id: 3,
    category: '直觉 · 夜空',
    question: '月亮还是星星？',
    options: [
      { label: '月亮 — 孤高清冷，静谧圆满', weights: { ravenclaw: 3, slytherin: 3 } },
      { label: '星星 — 璀璨繁密，指引远方', weights: { gryffindor: 3, hufflepuff: 3 } },
    ],
  },
  {
    id: 4,
    category: '直觉 · 色彩',
    question: '黑色还是白色？',
    options: [
      { label: '黑色 — 深邃内敛，藏锋于暗', weights: { slytherin: 3, gryffindor: 2 } },
      { label: '白色 — 纯净通透，坦荡无瑕', weights: { hufflepuff: 3, ravenclaw: 2 } },
    ],
  },
  {
    id: 5,
    category: '直觉 · 命运',
    question: '抛出一枚硬币，你会押正面还是反面？',
    options: [
      { label: '正面 — 直面锋芒，光明正大', weights: { ravenclaw: 3, hufflepuff: 3 } },
      { label: '反面 — 另辟蹊径，出奇制胜', weights: { gryffindor: 3, slytherin: 3 } },
    ],
  },
  {
    id: 6,
    category: '直觉 · 方向',
    question: '向左还是向右？',
    options: [
      { label: '向左 — 逆流而上，打破常规', weights: { ravenclaw: 3, slytherin: 3 } },
      { label: '向右 — 顺理成章，笃定前行', weights: { gryffindor: 3, hufflepuff: 3 } },
    ],
  },
  {
    id: 7,
    inQuick: true,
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
    id: 8,
    inQuick: true,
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
    id: 9,
    category: '名声 · 志向',
    question: '你最希望自己在历史中以怎样的身份被后人铭记？',
    options: [
      { label: '智者 — 洞悉真理、启迪世人', weights: { ravenclaw: 4 } },
      { label: '善人 — 温暖宽厚、受人敬爱', weights: { hufflepuff: 4 } },
      { label: '伟人 — 成就非凡、改变格局', weights: { slytherin: 4 } },
      { label: '勇者 — 无畏险阻、披荆斩棘', weights: { gryffindor: 4 } },
    ],
  },
  {
    id: 10,
    category: '炼金 · 渴望',
    question: '如果有机会发明一种必定生效的魔药，你会选择它为你带来什么？',
    options: [
      { label: '荣耀 — 万人敬仰的勋章与传奇', weights: { gryffindor: 4 } },
      { label: '智慧 — 参透世间万物的深邃洞察', weights: { ravenclaw: 4 } },
      { label: '真爱 — 矢志不渝的陪伴与温暖', weights: { hufflepuff: 4 } },
      { label: '权力 — 掌控局势与命运的力量', weights: { slytherin: 4 } },
    ],
  },
  {
    id: 11,
    inQuick: true,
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
    id: 12,
    category: '声韵 · 共鸣',
    question: '以下哪一种乐器的声音最令你沉醉？',
    options: [
      { label: '小提琴 — 幽微深沉，直击心弦', weights: { slytherin: 4 } },
      { label: '小号 — 高亢嘹亮，令人热血沸腾', weights: { hufflepuff: 4 } },
      { label: '钢琴 — 清澈优雅，层次分明', weights: { ravenclaw: 4 } },
      { label: '战鼓 — 澎湃激昂，充满律动与力量', weights: { gryffindor: 4 } },
    ],
  },
  {
    id: 13,
    inQuick: true,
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
    id: 14,
    inQuick: true,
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
    id: 15,
    category: '潜意识 · 梦魇',
    question: '以下哪一种噩梦最让你感到毛骨悚然？',
    options: [
      { label: '站在毫无护栏的万丈高台上，低头俯瞰深渊', weights: { ravenclaw: 4 } },
      { label: '被锁在漆黑无窗的密室里，门锁孔后有一双眼睛正盯着你', weights: { gryffindor: 4 } },
      { label: '醒来后发现所有的挚友与家人都完全认不出你是谁', weights: { hufflepuff: 4 } },
      { label: '被迫用滑稽怪异的嗓音说话，周围所有人都哄堂大笑', weights: { slytherin: 4 } },
    ],
  },
  {
    id: 16,
    category: '心性 · 耐受',
    question: '以下哪一种感受是你最难以忍受的？',
    options: [
      { label: '饥饿 — 失去最基本的踏实与满足', weights: { hufflepuff: 3, ravenclaw: 2 } },
      { label: '寒冷 — 缺乏温暖与庇护', weights: { hufflepuff: 3, slytherin: 2 } },
      { label: '孤独 — 无人并肩、形单影只', weights: { gryffindor: 3, hufflepuff: 3 } },
      { label: '无聊 — 一成不变、毫无波澜', weights: { gryffindor: 4, slytherin: 2 } },
      { label: '被忽视 — 存在感与价值无人看见', weights: { slytherin: 4, ravenclaw: 2 } },
    ],
  },
  {
    id: 17,
    category: '天赋 · 异能',
    question: '如果只能拥有一种超凡能力，你会毫不犹豫选择哪一项？',
    options: [
      { label: '读心术 — 洞悉他人未说出口的心思', weights: { slytherin: 4, ravenclaw: 2 } },
      { label: '隐身术 — 悄无声息穿梭于任何禁区', weights: { gryffindor: 4 } },
      { label: '改变过去 — 弥补遗憾、重写因果', weights: { ravenclaw: 3, slytherin: 3 } },
      { label: '与动物交谈 — 聆听万物生灵的秘密', weights: { hufflepuff: 4 } },
      { label: '随心变形 — 千面人生、自由变换容貌', weights: { ravenclaw: 4 } },
    ],
  },
  {
    id: 18,
    inQuick: true,
    category: '魔典 · 研习',
    question: '在霍格沃茨，你最期待深入钻研哪一类魔法？',
    options: [
      { label: '黑魔法防御术、决斗与飞天扫帚实战', weights: { gryffindor: 4 } },
      { label: '古代魔文、城堡秘境与深奥变形术', weights: { ravenclaw: 4 } },
      { label: '高阶魔药学、大脑封闭术与黑魔法原理', weights: { slytherin: 4 } },
      { label: '神奇动物保护、草药学与治愈魔法', weights: { hufflepuff: 4 } },
    ],
  },
  {
    id: 19,
    category: '生灵 · 探索',
    question: '在神奇生物课上，你最想深入了解哪一类魔法族群？',
    options: [
      { label: '马人 — 观测星象、通晓命运的古老先知', weights: { ravenclaw: 4, gryffindor: 1 } },
      { label: '妖精 — 精通锻造与财富法则的地下匠人', weights: { slytherin: 4, ravenclaw: 1 } },
      { label: '人鱼与家养小精灵 — 神秘水域与温柔守护者', weights: { hufflepuff: 4 } },
      { label: '狼人与幽灵 — 徘徊于光暗边缘的悲剧灵魂', weights: { gryffindor: 4 } },
    ],
  },
  {
    id: 20,
    category: '伙伴 · 契约',
    question: '前往霍格沃茨报到时，你会选择带哪一只宠物相伴？',
    options: [
      { label: '猫头鹰 — 冷静独立、传递远方讯息', weights: { ravenclaw: 4 } },
      { label: '猫 — 优雅高傲、自带神秘气场', weights: { slytherin: 3, gryffindor: 2 } },
      { label: '蟾蜍 — 质朴可爱、默默陪伴左右', weights: { hufflepuff: 4 } },
      { label: '精力充沛的赤色猎鹰或雪鸮 — 随时准备启程冒险', weights: { gryffindor: 4 } },
    ],
  },
  {
    id: 21,
    category: '夜行 · 警觉',
    question: '深夜独自走在寂静的街道，突然听见暗巷传来奇异的哭声，你会怎么做？',
    options: [
      { label: '保持警惕走近查看，一只手随时准备抽出魔杖', weights: { hufflepuff: 4 } },
      { label: '立刻拔出魔杖，果断寻找声音的来源', weights: { gryffindor: 4 } },
      { label: '先拔出魔杖原地戒备，不轻易暴露位置', weights: { slytherin: 4 } },
      { label: '退入暗影中冷静观察，在脑海里快速推演最妥善的应对咒语', weights: { ravenclaw: 4 } },
    ],
  },
  {
    id: 22,
    category: '险境 · 担当',
    question: '你和三位朋友来到一座断桥，一只巨怪挡住去路，必须有一人与它搏斗才能通过，你会？',
    options: [
      { label: '毫不犹豫自告奋勇，由我来迎战巨怪', weights: { gryffindor: 4 } },
      { label: '提议四人抽签，用最公平的方式决定', weights: { hufflepuff: 4 } },
      { label: '提议四人合力围攻，不必让任何一个人独自涉险', weights: { hufflepuff: 2, gryffindor: 2, ravenclaw: 2 } },
      { label: '想办法用计谋诱骗巨怪，让大家毫发无损地通过', weights: { slytherin: 4, ravenclaw: 2 } },
    ],
  },
  {
    id: 23,
    category: '准则 · 考场',
    question: '同院同学在魔咒考试中偷偷用了作弊羽毛笔并拿了第一，弗立维教授向你打听情况，你会？',
    options: [
      { label: '替他瞒着教授，但私下严厉劝他主动向教授坦白', weights: { gryffindor: 4 } },
      { label: '如实告诉教授，并提醒他靠作弊赢得的荣誉毫无意义', weights: { ravenclaw: 4 } },
      { label: '若教授问起就坦诚相告，但我不会在背后主动打小报告', weights: { hufflepuff: 4 } },
      { label: '不打算插手，但如果对方因此得罪了我，我自有办法反制', weights: { slytherin: 4 } },
    ],
  },
  {
    id: 24,
    inQuick: true,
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
    id: 25,
    inQuick: true,
    category: '歧路 · 择径',
    question: '月色下走到十字路口，你会选择哪一条小径？',
    options: [
      { label: '宽阔阳光、草木青翠的林间大道', weights: { hufflepuff: 4 } },
      { label: '狭窄幽暗、挂着古老提灯的鹅卵石小巷', weights: { slytherin: 4 } },
      { label: '蜿蜒曲折、落叶铺满的神秘森林幽径', weights: { gryffindor: 4 } },
      { label: '两旁伫立着古老建筑与静谧书阁的石阶路', weights: { ravenclaw: 4 } },
    ],
  },
  {
    id: 26,
    category: '人际 · 羁绊',
    question: '在霍格沃茨的七年求学生涯里，你最看重的是什么？',
    options: [
      { label: '结识一生可托付后背的真挚挚友', weights: { hufflepuff: 4, gryffindor: 1 } },
      { label: '破解城堡里无人知晓的古老谜题与高深魔法', weights: { ravenclaw: 4 } },
      { label: '不断突破自我极限，赢得学院杯与荣耀时刻', weights: { gryffindor: 4 } },
      { label: '结交精英人脉，为未来的宏大抱负打下根基', weights: { slytherin: 4 } },
    ],
  },
  {
    id: 27,
    category: '抉择 · 试炼',
    question: '你偶然发现一本被封印的古老手稿，里面记载着强大但危险的失传咒语，你会？',
    options: [
      { label: '先彻底研究它的原理与风险，绝不盲目施放', weights: { ravenclaw: 4 } },
      { label: '谨慎收好并掌握它，关键时刻它或许是最强的底牌', weights: { slytherin: 4 } },
      { label: '立刻交给可信赖的教授保管，避免落入恶人之手', weights: { hufflepuff: 4 } },
      { label: '先试着理解其中能保护同伴的部分，必要时用于对抗黑暗', weights: { gryffindor: 4 } },
    ],
  },
  {
    id: 28,
    category: '终章 · 心声',
    question: '当分院帽缓缓落在你的头上，你的内心最深处向它传递了怎样的声音？',
    options: [
      { label: '「给我一场值得铭记的冒险，我无所畏惧。」', weights: { gryffindor: 4 } },
      { label: '「带我去能成就伟大、施展抱负的地方。」', weights: { slytherin: 4 } },
      { label: '「让我看见更广阔的真理与未知的世界。」', weights: { ravenclaw: 4 } },
      { label: '「让我遇见真诚温暖的人，并肩走过风雨。」', weights: { hufflepuff: 4 } },
    ],
  },
];

export const HOGWARTS_QUICK_QUESTIONS: HogwartsQuestion[] =
  HOGWARTS_FULL_QUESTIONS.filter((q) => q.inQuick);

export function getQuestionsByMode(mode: SortingMode): HogwartsQuestion[] {
  return mode === 'full' ? HOGWARTS_FULL_QUESTIONS : HOGWARTS_QUICK_QUESTIONS;
}

export interface SortingResult {
  winner: HouseInfo;
  runnerUp: HouseInfo;
  isHatstall: boolean;
  percentages: Array<{ house: HouseInfo; percent: number; score: number }>;
  mode: SortingMode;
  questionCount: number;
}

export function calculateSortingResult(
  answers: Array<Partial<Record<HouseId, number>>>,
  mode: SortingMode = 'quick'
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

  const hatstallMargin = mode === 'full' ? 4 : 2;
  const isHatstall = sorted[0].score - sorted[1].score <= hatstallMargin;

  return {
    winner: sorted[0].house,
    runnerUp: sorted[1].house,
    isHatstall,
    percentages: sorted,
    mode,
    questionCount: answers.length,
  };
}
