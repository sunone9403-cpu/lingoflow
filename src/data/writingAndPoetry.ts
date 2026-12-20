import type { EssayPrompt, PoemShowcase } from '../types'

export const ESSAY_PROMPTS: EssayPrompt[] = [
  {
    id: 'es-a0-first-line',
    level: 'A0',
    title: '第 0 步（最简单）：只写 1～2 句 4 词极简英文',
    promptZh: '零压力破冰！完全不用管长难句，只要按「谁 + 动作 + 对象」写出 1～2 句真实短句就算成功。',
    structure: [
      { step: '1', label: '极简动作句', starter: 'I made warm tea.', tip: '主语 + 动词 + 对象，3～4 个最基础词就成立！' },
      { step: '2', label: '极简感受句', starter: 'My mind feels calm.', tip: '用 feels + 形容词（calm / light / good），绝不会错' },
    ],
    modelText: 'I made warm tea. Soft rain fell outside. My mind feels calm.',
    modelZh: '我泡了暖茶。外面下起细雨。我的心很平静。',
    nativeUpgrades: [
      { basic: 'I am good', native: 'My mind feels calm', why: '哪怕只有 4 个基础词，换上 feels 立刻有母语温度。' },
    ],
  },
  {
    id: 'es-a1-moment',
    level: 'A1',
    title: '三句微日记：记录今天最放松的一刻',
    promptZh: '不用复杂语法！用 3～4 句简短清晰的英文，写下今天让你感到舒心的一个小画面（时间 + 动作 + 感受）。',
    structure: [
      { step: '1', label: '画面开场', starter: 'This evening, I ...', tip: '交代一个简单动作或时间（如 sat by the window / walked home）' },
      { step: '2', label: '感官细节', starter: 'The air felt ... / I heard ...', tip: '加一个声音、光线或气味细节，立刻有画面感' },
      { step: '3', label: '内心收束', starter: 'For a few minutes, my mind felt ...', tip: '用 calm / light / at ease 收尾' },
    ],
    modelText:
      'This evening, I made a warm cup of tea and sat by the window. A soft breeze moved the curtains while the street grew quiet. For ten peaceful minutes, my mind felt completely light.',
    modelZh: '今天傍晚，我泡了一杯热茶坐在窗边。柔和的微风吹动窗帘，街道渐渐安静下来。有那么宁静的十分钟，我的心彻底轻盈了下来。',
    nativeUpgrades: [
      { basic: 'I was very relaxed', native: 'my mind felt light / I felt completely at ease', why: '具体身体感受比抽象 relaxed 更鲜活。' },
      { basic: 'the street became very quiet', native: 'the street grew quiet / fell hush', why: 'grew + 形容词表示“渐渐变成”，极有散文质感。' },
    ],
  },
  {
    id: 'es-a2-habit',
    level: 'A2',
    title: '小故事段落：一件正在悄悄改变你的小习惯',
    promptZh: '用「过去怎么想 → 现在怎么做 → 带来什么变化」三步，写一段 50～80 词的英文随笔。',
    structure: [
      { step: '1', label: '旧观念', starter: 'I used to think that ...', tip: '引出以前的误区或状态' },
      { step: '2', label: '新习惯', starter: 'Now, I spend ten minutes each day ...', tip: '写清现在的具体小动作（用 doing）' },
      { step: '3', label: '自然收获', starter: 'Slowly, it has helped me ...', tip: '用完成时 have/has helped 表达持续到今天的收获' },
    ],
    modelText:
      'I used to think that learning English meant memorizing endless lists of words. Every time I opened a textbook, I felt drained within five minutes. Now, I spend ten calm minutes each evening reading short lines aloud and noticing their rhythm. Slowly, the language has stopped feeling like a chore and started feeling like a conversation.',
    modelZh: '我过去总以为学英语就是背无止境的单词表。每次翻开课本，五分钟就精疲力尽。现在我每晚花十分钟平静地大声读几行短句，感受它们的节奏。慢慢地，这门语言不再像苦差事，而开始像一场对话。',
    nativeUpgrades: [
      { basic: 'I felt very tired', native: 'I felt drained', why: 'drained 意为“精力被抽干”，极其传神。' },
      { basic: 'a boring task', native: 'a chore', why: 'chore 精准表达“让人提不起劲的日常苦差事”。' },
    ],
  },
  {
    id: 'es-b1-essay',
    level: 'B1',
    title: 'PEEL 观点短文：为什么「慢下来」反而走得更远？',
    promptZh: '按母语者最经典的 PEEL 结构（观点 → 拆解 → 例子 → 收束）写一段 80～120 词的清晰议论文。',
    structure: [
      { step: 'P', label: 'Point 亮观点', starter: 'In a world obsessed with speed, slowing down is ...', tip: '第一句直接抛出你的核心判断' },
      { step: 'E', label: 'Explain 讲道理', starter: 'When we rush, we rarely give new ideas time to sink in.', tip: '解释背后的底层因果' },
      { step: 'E', label: 'Example 举画面', starter: 'Take learning a language, for instance. ...', tip: '用 Take ..., for instance. 引出具体场景' },
      { step: 'L', label: 'Link 利落收束', starter: 'In the long run, steady depth always outlasts hurried effort.', tip: '用一句简短有力的金句收尾' },
    ],
    modelText:
      'In a world obsessed with speed, slowing down is quietly becoming a superpower. When we rush from one task to the next, we rarely give new ideas time to sink in. Take learning a language, for instance. Cramming fifty words in a panic fades by Friday, whereas tasting five vivid phrases in context stays with you for years. In the long run, steady depth always outlasts hurried effort.',
    modelZh: '在一个痴迷速度的世界里，慢下来正悄然成为一种超能力。当我们从一个任务匆忙奔向下一个，很少给新想法留出沉淀的时间。以学语言为例：慌乱硬塞五十个词到周五就忘光了，而在语境里细品五个生动短语却能伴随多年。从长远看，沉稳的深度永远胜过仓促的蛮力。',
    nativeUpgrades: [
      { basic: 'understand deeply', native: 'sink in', why: 'sink in 极具母语画面感，指道理慢慢渗进心里。' },
      { basic: 'lasts longer than', native: 'outlasts', why: 'out- 前缀动词（outlast / outgrow / outweigh）凝练高级！' },
    ],
  },
  {
    id: 'es-c1-prose',
    level: 'C1',
    title: '母语级深度随笔：一处让你心安的地方',
    promptZh: '练习长短句呼吸节奏 + 感官意象 + 克制留白：先写一个具象场景，再由景入心。',
    structure: [
      { step: '1', label: '特写镜头', starter: 'There is a quiet corner where ...', tip: '不要直接说“我喜欢这里”，先用光线、声音、触感把读者带进画面' },
      { step: '2', label: '长句展开', starter: 'Nothing extraordinary happens there; yet ...', tip: '用分号或破折号自然延展层次' },
      { step: '3', label: '短句落锚', starter: 'That stillness is enough.', tip: '长句后放一句 4～6 词的短句，制造惊艳的散文留白' },
    ],
    modelText:
      'There is a small wooden bench near the river where late afternoon light filters through the willows. Nothing extraordinary happens there; joggers pass without glancing up, and water slips quietly over dark stones. Yet whenever my thoughts grow tangled, ten minutes on that bench unties the knots. No advice, no urgency—just space to breathe. Sometimes, that stillness is enough.',
    modelZh: '河边有一张小木长椅，午后的光线总从柳枝间筛落下来。那里从不发生什么惊天动地的事；慢跑的人目不斜视地经过，溪水静静滑过深色石块。然而每当我思绪纠结成团，在那张长椅上坐十分钟就能把死结解开。没有说教，没有催促——只有呼吸的空间。有时，那份寂静便已足够。',
    nativeUpgrades: [
      { basic: 'sunlight comes through the trees', native: 'light filters through the willows', why: 'filter（筛落）+ 具体树名 willows，文学质感立刻拉开十个身位。' },
      { basic: 'my mind is confused', native: 'my thoughts grow tangled', why: 'tangled（缠绕打结）与后文 unties the knots 形成完美隐喻呼应！' },
    ],
  },
]

export const POEM_SHOWCASES: PoemShowcase[] = [
  {
    id: 'poem-dickinson-hope',
    title: '“Hope” is the thing with feathers（节选）',
    author: 'Emily Dickinson',
    year: '1861 · 公版名篇',
    form: '四行节 · 交替押韵 (ABCB / 近似韵)',
    level: 'B1',
    whyGreat: '用全篇最朴素的日常小词（thing, feathers, perches, soul, tune），把抽象的「希望」变成一只栖息在灵魂里、不求回报唱歌的小鸟——写好英文诗从不需要生僻词！',
    lines: [
      { en: '“Hope” is the thing with feathers -', zh: '“希望”是长着羽毛的小生灵——', craftNote: '故意用最朴素的 thing with feathers，举重若轻！' },
      { en: 'That perches in the soul -', zh: '栖息在灵魂深处——', craftNote: 'perch（轻巧停落枝头）一个动词撑起整只小鸟的画面。' },
      { en: 'And sings the tune without the words -', zh: '唱着没有歌词的曲调——', craftNote: '抑扬节拍 da-DUM da-DUM 如心跳般自然。' },
      { en: 'And never stops - at all -', zh: '并且永远——永不休止——', craftNote: '破折号拉出呼吸停顿，soul 与 all 呼应成韵！' },
    ],
  },
  {
    id: 'poem-frost-woods',
    title: 'Stopping by Woods on a Snowy Evening（终节）',
    author: 'Robert Frost',
    year: '1923 · 公版名篇',
    form: '抑扬格四音步 · AAAA 同韵收束',
    level: 'B1',
    whyGreat: '英语诗史上最著名的收尾之一：全是 1～2 音节的最基础词汇，却靠「deep / keep / sleep / sleep」的沉静回声和反复，写出了惊人的辽阔与深情。',
    lines: [
      { en: 'The woods are lovely, dark and deep,', zh: '树林幽美，深邃而沉暗，', craftNote: '8 音节完美抑扬格：da-DUM da-DUM da-DUM da-DUM！' },
      { en: 'But I have promises to keep,', zh: '但我仍有诺言必须恪守，', craftNote: 'keep 与 deep 完美押韵 /iːp/。' },
      { en: 'And miles to go before I sleep,', zh: '入眠之前，还有漫长的路要走，', craftNote: 'sleep /iːp/ 延续静谧的长元音。' },
      { en: 'And miles to go before I sleep.', zh: '入眠之前，还有漫长的路要走。', craftNote: '重复同一句，瞬间从赶路升华到人生旅程的辽阔余韵！' },
    ],
  },
  {
    id: 'poem-blake-auguries',
    title: 'Auguries of Innocence（开篇四行）',
    author: 'William Blake',
    year: '1803 · 公版名篇',
    form: '四行对仗 · ABAB 押韵',
    level: 'A2',
    whyGreat: '极致展现英语动词 to see / to hold 的极简之美：四行只用了 26 个最简单的词，却装下了整座宇宙。',
    lines: [
      { en: 'To see a World in a Grain of Sand', zh: '一沙一世界，', craftNote: '以不定式 To see 开篇，像打开一扇窗。' },
      { en: 'And a Heaven in a Wild Flower,', zh: '一花一天堂，', craftNote: 'in（容器介词）把宏大宇宙装进微小之物。' },
      { en: 'Hold Infinity in the palm of your hand', zh: '掌中握无限，', craftNote: 'hand 与 sand 精准押韵 /ænd/。' },
      { en: 'And Eternity in an hour.', zh: '刹那即永恒。', craftNote: 'hour 与 flower 精准押韵 /aʊər/！' },
    ],
  },
  {
    id: 'poem-yeats-innisfree',
    title: 'The Lake Isle of Innisfree（节选）',
    author: 'W. B. Yeats',
    year: '1890 · 公版名篇',
    form: '抒情长行 · 音乐感头韵与元音共鸣',
    level: 'B2',
    whyGreat: '感受英语辅音和元音的「声音绘景」：peace comes dropping slow，连读时嘴里满是轻缓的 /s/ 与长元音 /oʊ/，声音本身就让人彻底放松！',
    lines: [
      { en: 'And I shall have some peace there, for peace comes dropping slow,', zh: '我在那里会寻得宁静，因为宁静如水滴缓缓垂落，', craftNote: 'dropping slow 把抽象的“平静”写成看得见的晨露！' },
      { en: 'Dropping from the veils of the morning to where the cricket sings;', zh: '从清晨的面纱垂落，直到蟋蟀轻吟之处；', craftNote: 'veils of the morning（清晨薄雾如面纱）绝美隐喻。' },
      { en: 'There midnight’s all a glimmer, and noon a purple glow,', zh: '那里的午夜满是微光，正午泛着紫色的柔辉，', craftNote: 'glimmer（微光闪烁）与 glow（温润发光）押出 /oʊ/ 韵。' },
      { en: 'And evening full of the linnet’s wings.', zh: '而傍晚盈满红雀振翅的轻响。', craftNote: 'wings 与 sings 遥相呼应，收尾余音绕梁。' },
    ],
  },
  {
    id: 'poem-shakespeare-18',
    title: 'Sonnet 18（开篇四行）',
    author: 'William Shakespeare',
    year: '1609 · 公版名篇',
    form: '莎士比亚十四行诗 · 抑扬格五音步 (10 音节)',
    level: 'C1',
    whyGreat: '体验英语最高殿堂的「抑扬格五音步（Iambic Pentameter）」——每行 10 音节，轻重轻重像一颗跳动的心脏，你可以直接在右侧写诗台测出它的节拍！',
    lines: [
      { en: 'Shall I compare thee to a summer’s day?', zh: '我能否把你比作夏日？', craftNote: '10 音节标准五步：shall I / com-PARE / thee TO / a SUM- / mer’s DAY' },
      { en: 'Thou art more lovely and more temperate:', zh: '你比夏日更温润、更明媚：', craftNote: 'thee / thou art 是古英语你/你是，押韵 temperate 与 date。' },
      { en: 'Rough winds do shake the darling buds of May,', zh: '狂风会摇落五月娇嫩的花蕾，', craftNote: 'May 与 day 精准押韵 /eɪ/，10 音节工整如乐谱。' },
      { en: 'And summer’s lease hath all too short a date:', zh: '而夏天的租期总是太过匆匆：', craftNote: 'lease（租约）把季节拟人化，惊艳的法律隐喻！' },
    ],
  },
  {
    id: 'poem-haiku-guide',
    title: '英文俳句入门（5-7-5 零压力起手式）',
    author: '语脉原创示范',
    year: '现代俳句 · 最适合初学写诗',
    form: '三行俳句 · 5 / 7 / 5 音节（不强求押韵）',
    level: 'A1',
    whyGreat: '刚开始写英文诗别怕押韵难！俳句只要三行、5-7-5 个音节、捕捉一个真实小画面，新手第一天就能写出极美的英文诗。',
    lines: [
      { en: 'Warm light on my desk,', zh: '书桌上一缕暖光，', craftNote: '5 音节：Warm(1) light(1) on(1) my(1) desk(1)' },
      { en: 'Quiet rain taps on the glass,', zh: '细雨轻叩玻璃窗，', craftNote: '7 音节：Qui-et(2) rain(1) taps(1) on(1) the(1) glass(1)' },
      { en: 'Words begin to breathe.', zh: '文字开始呼吸。', craftNote: '5 音节：Words(1) be-gin(2) to(1) breathe(1) —— 用动词 breathe 瞬间点亮全诗！' },
    ],
  },
]

export const POETRY_TEMPLATES: {
  id: 'haiku' | 'quatrain' | 'iambic' | 'free'
  name: string
  ruleZh: string
  targetSyllables?: number[]
  starter: string
}[] = [
  {
    id: 'haiku',
    name: '三行俳句 (5-7-5)',
    ruleZh: '共 3 行，音节数目标 5 / 7 / 5，捕捉一个瞬间画面，无需押韵，新手最易写出高级感。',
    targetSyllables: [5, 7, 5],
    starter: 'Soft rain on the roof\nShadows drift across the floor\nStillness fills the room',
  },
  {
    id: 'quatrain',
    name: '四行押韵诗 (ABAB / AABB)',
    ruleZh: '4 行一组，利用下方离线押韵词典让第 1/3 行与第 2/4 行（或 1/2 与 3/4）行尾押韵。',
    starter: 'The quiet lamp begins to glow,\nThe busy world fades out of sight,\nI let the gentle sentences flow,\nAnd trace new patterns in the night.',
  },
  {
    id: 'iambic',
    name: '抑扬格五音步 (10 音节)',
    ruleZh: '莎士比亚经典心跳节拍：每行 10 音节，轻重交替（· / · / · / · / · /）。',
    targetSyllables: [10, 10, 10, 10],
    starter: 'The quiet light returns across the floor,\nA gentle breeze unlocks the silent mind,\nI trace the rhythm waiting by the door,\nAnd leave the heavy noise of day behind.',
  },
  {
    id: 'free',
    name: '自由体散文诗 (Free Verse)',
    ruleZh: '不拘音节和押韵，专注精准动词、感官画面与断行留白。',
    starter: 'Notice how a single clear word\ncan hold the whole weight of an evening—\nno rush, no clutter,\njust light resting on water.',
  },
]
