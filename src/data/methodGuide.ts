export interface MethodPillar {
  id: string
  index: string
  title: string
  tagline: string
  whyOldWayFails: string
  theMethod: string
  steps: { step: string; detail: string }[]
  demoTitle: string
  demoExample: {
    before: string
    after: string
    audioText: string
    takeaway: string
  }
  actionLabel: string
  actionTarget: { tab: 'decode' | 'learn' | 'write' | 'review'; sub?: string; word?: string }
}

export interface MasteryStage {
  stage: string
  period: string
  goal: string
  dailyRoutine: string
  graduationSign: string
  jump: { tab: 'decode' | 'learn' | 'write' | 'review'; sub?: string }
}

export interface RoteTrap {
  trap: string
  whyBad: string
  doInstead: string
}

export const METHOD_PILLARS: MethodPillar[] = [
  {
    id: 'm1-sound-first',
    index: '方法 1',
    title: '声音切块法：用耳朵记拼写，绝不抄 50 遍',
    tagline: '解决「见词不会读、会读不会拼」',
    whyOldWayFails:
      '汉字是表意字，你从小习惯靠“看形状死记”；但英语是表音密码，如果把 imagination 当成 11 个无意义字母硬背，三天就忘。',
    theMethod:
      '永远按「四步切块」把长词变短词：先剥词尾 → 再剥前缀 → 数元音分成小音节 → 只重读 1 拍、其余轻读成 /ə/。读准声音的那一刻，拼写就顺着声音流出来了。',
    steps: [
      { step: '① 剥词尾', detail: '见到 -tion / -able / -ment / -ity 先切下来，它们读音几乎固定不变。' },
      { step: '② 剥前缀', detail: '见到 un- / re- / pre- / in- / ex- 先切开，顺便看懂方向含义。' },
      { step: '③ 切音节', detail: '剩下的词干有几个发音元音就有几块，每一块都是最简单的 CVC 或 Magic-E。' },
      { step: '④ 听音反拼', detail: '合上眼睛读出音节节奏，按每一块的声音写出字母——绝不按字母表顺序死背！' },
    ],
    demoTitle: '实操示范：11 字母长词 3 秒拆解',
    demoExample: {
      before: '死背法：i-m-a-g-i-n-a-t-i-o-n（11 个孤立符号，极易漏字母）',
      after: '声音法：i · mag · i · NA · tion（-tion 锁重音在 NA，只记 5 块声音！）',
      audioText: 'imagination',
      takeaway: '练完「拼读 12 课」再用「拆词器」里的盲拼，耳朵和手连上后，生词量会指数爆发。',
    },
    actionLabel: '去「拆词器」亲手试一次',
    actionTarget: { tab: 'decode', word: 'imagination' },
  },
  {
    id: 'm2-image-network',
    index: '方法 2',
    title: '画面＋词根网法：绝不背「英文=中文」孤立词表',
    tagline: '解决「背了忘、忘了背，看文章还是不会用」',
    whyOldWayFails:
      '大脑天生讨厌抽象符号对照（如 luminous=发光的），但天生秒记「画面、故事、空间感」和「偏旁部首家族」。',
    theMethod:
      '记每个词只抓两样东西：① 一个鲜活的脑海画面（核心意象）；② 它属于哪个词根偏旁家族。记 1 个词根，顺藤摸瓜同时激活 6～10 个高阶词！',
    steps: [
      { step: '① 先看画面不背中文', detail: '比如记 dusk，脑海直接浮现“太阳刚落、天空泛蓝、路灯亮起”的画面，而不是默念两个汉字“黄昏”。' },
      { step: '② 词根串一串', detail: '记住 lum=光，瞬间看懂 luminous（澄明）、illuminate（照亮）、lucid（晓畅）、translucent（半透光）。' },
      { step: '③ 整句打包记', detail: '绝不单独背单词，连着 3～5 词地道短语一起记（如 take your time / sink in / hushed street）。' },
    ],
    demoTitle: '实操示范：1 个画面串起 4 个母语级高阶词',
    demoExample: {
      before: '死背法：分别背 4 条孤立释义，一周全混在一起',
      after: '词根画面：spect（看）→ re回头看=respect尊重 / in往里看=inspect细查 / per穿透看=perspective视角 / retro向后看=retrospect回顾',
      audioText: 'respect, inspect, perspective, retrospect',
      takeaway: '英语中高级词汇 60% 都是拉丁/希腊偏旁拼出来的，看懂底层构词根本不用硬背！',
    },
    actionLabel: '看 16 组「词根家族」',
    actionTarget: { tab: 'learn', sub: 'roots' },
  },
  {
    id: 'm3-relaxed-recall',
    index: '方法 3',
    title: '轻回想＋睡眠归档法：放松反而记得比苦学牢 3 倍',
    tagline: '解决「学着很累、容易放弃、记不长久」',
    whyOldWayFails:
      '神经科学证实：焦虑紧绷会分泌皮质醇直接抑制海马体记忆编码；而盯着答案反复看 20 遍只是「眼熟错觉」，合上书就忘。',
    theMethod:
      '用「放松氛围＋3 秒主动轻回想＋遗忘曲线」：每次只花 10 分钟，开一点轻雨/微澜白噪音让神经放松；看词先停 3 秒主动回忆（哪怕想不起来，那 3 秒也在加固神经通路！），睡前听 3 分钟慢速朗读，让大脑在睡眠里自动帮你巩固。',
    steps: [
      { step: '① 降低门槛到 10 分钟', detail: '绝不立“每天背 100 词”的毒誓。每天只轻松过 8～12 个词 + 1 节小课，大脑不排斥才会持续。' },
      { step: '② 3 秒轻回想原则', detail: '在「复习」里先自己试读/回忆 3 秒再揭晓——主动提取 1 次，胜过被动默看 10 遍！' },
      { step: '③ 睡前慢速磨耳朵', detail: '睡前 5 分钟播一遍今天学过的短篇跟读或小诗，不强求记住，睡眠周期会自动把它刻进长时记忆。' },
    ],
    demoTitle: '实操示范：4 通道无痛记忆闭环',
    demoExample: {
      before: '苦学法：熬夜猛背 2 小时，第二天头疼放弃',
      after: '轻学法：看词拆读 → 听音盲拼 → 语境填空 → 开口说 1 遍，交给遗忘曲线在 1天/4天/10天后准时拉你回顾',
      audioText: 'A calm mind remembers twice as much.',
      takeaway: '学习不该像受刑。越放松、节奏越稳，母语直觉长得越快。',
    },
    actionLabel: '去「复习」体验 4 模式轻回想',
    actionTarget: { tab: 'review' },
  },
  {
    id: 'm4-lego-logic',
    index: '方法 4',
    title: '主干＋乐高法：扔掉语法条款，直接用英文思维造句',
    tagline: '解决「看得懂单词却看不懂长句、自己写出来全是中式英语」',
    whyOldWayFails:
      '学校教了一堆「定语从句、过去完成进行时、非谓语状语」，但说话和写作只有半秒反应时间，脑子里根本来不及套语法术语！',
    theMethod:
      '只抓 3 条母语底层逻辑，90% 英语瞬间通透：① 永远先砸「谁+动作+对象」主干；② 所有长修饰全像乐高一样往后挂；③ 用 3×4 时间视角和空间几何（in 容器 / on 表面 / at 点）代替死背条款。',
    steps: [
      { step: '① 先说结论再补背景', detail: '先说 I read a book，再往后挂 quietly → by the window → last night。' },
      { step: '② 一句一颗动词心脏', detail: '主句动词占了心脏位，其他动作立刻变成 to do（目的箭头）/ doing（流水过程）/ done（完成状态）。' },
      { step: '③ 读长句绝不倒着翻', detail: '从左到右先吃掉前 3 个词的骨架，再顺着吃后面的每一个挂件，像顺流划船一样自然！' },
    ],
    demoTitle: '实操示范：3 词骨架优雅长成母语级长句',
    demoExample: {
      before: '中式硬翻：I yesterday night in the window quiet read a can help me book.',
      after: '英语乐高：[I read a book] → [by the window] → [that quietly changed how I think.]',
      audioText: 'I read a book by the window that quietly changed how I think.',
      takeaway: '懂了后置乐高结构，你读原版书不再卡顿，写长文也能一气呵成。',
    },
    actionLabel: '进「底层逻辑 10 课」玩乐高展开器',
    actionTarget: { tab: 'learn', sub: 'logic' },
  },
  {
    id: 'm5-shadow-imitate',
    index: '方法 5',
    title: '影子跟读＋大师仿写法：直通母语级口语、文章与诗歌',
    tagline: '解决「张不开嘴、写文章干瘪、想写英文诗不知怎么下笔」',
    whyOldWayFails:
      '从零凭空“憋”英文句子，大脑只能调用中文翻译，写出来既累又假。所有母语作家和诗人在起步时，用的都是「听节奏＋拆骨架＋换词仿写」！',
    theMethod:
      '口语靠「盲听 → 慢速跟读 → 录自己声音对比原声」练出连读和轻重音肌肉记忆；写作和写诗靠「拿一段母语好文/一首短诗 → 保留它的节奏骨架 → 换上你今天真实的画面」，写完立刻让手机朗读出来，用耳朵改稿！',
    steps: [
      { step: '① 口语影子跟读', detail: '在「母语跟读」里观察连读弧线 ‿ 和弱读，先慢速跟读，再录下自己声音与原声连播对比。' },
      { step: '② 文章靠 PEEL＋长短句呼吸', detail: '先用 3 句微日记练手，再进 PEEL 观点结构；写完看「长短句呼吸条」并朗读听顺不顺口。' },
      { step: '③ 写诗从 5-7-5 俳句破冰', detail: '写诗不用华丽大词！先用最简单的词写 3 行 5-7-5 画面，再用「写诗台」的 11.7 万词押韵词典与节拍尺进阶到押韵诗与十四行诗！' },
    ],
    demoTitle: '实操示范：用极简词写出母语诗意',
    demoExample: {
      before: '中式堆词：The weather is very quiet and the beautiful sunlight makes me very happy.',
      after: '母语画面：Warm light on my desk / Quiet rain taps on the glass / Words begin to breathe.',
      audioText: 'Warm light on my desk. Quiet rain taps on the glass. Words begin to breathe.',
      takeaway: '母语级不是堆生僻词，而是用精准的小动词、清晰的画面与有呼吸感的节奏说话。',
    },
    actionLabel: '去「写作与诗社」试写第一篇',
    actionTarget: { tab: 'write' },
  },
]

export const MASTERY_ROADMAP: MasteryStage[] = [
  {
    stage: '第 1 阶段 · 声音觉醒（第 1～3 周）',
    period: '从 26 字母 → 见词能拼能读',
    goal: '彻底打通 26 字母本音、44 音素和自然拼读前 8 课，不再怕任何陌生英文词。',
    dailyRoutine: '每天 10 分钟：点 5 个字母本音 + 过 1 节拼读课 + 用拆词器盲拼 3 个词 + 复习 10 张卡。',
    graduationSign: '看到陌生 3 音节词（如 lantern / horizon）不用查音标也能八九不离十切开读出来。',
    jump: { tab: 'learn', sub: 'alphabet' },
  },
  {
    stage: '第 2 阶段 · 骨架通透（第 1～2 个月）',
    period: '懂英语底层逻辑 → 能读能写短句',
    goal: '吃透底层逻辑 10 课（时态九宫格、介词空间、乐高长句）+ A0/A1/A2 核心词。',
    dailyRoutine: '每天 12 分钟：1 节逻辑课搭乐高造句 + 跟读 1 段 A1/A2 语音并录音 + 写 3 句英文微日记。',
    graduationSign: '能不靠中文逐字翻译，直接从左到右看懂短文，并顺手写出 3～5 句自然英文日记。',
    jump: { tab: 'learn', sub: 'logic' },
  },
  {
    stage: '第 3 阶段 · 词根与流畅表达（第 3～6 个月）',
    period: '词汇成网 → 开口连读、写出清晰短文与小诗',
    goal: '扫清 16 组核心词根家族 + 拼读 9～12 课连读弱读 + B1/B2 词包 + PEEL 观点短文与俳句/押韵诗。',
    dailyRoutine: '每天 15 分钟：复习到期词卡 + 盲听跟读 B1/B2 对话 + 每周写 2 篇百词随笔或 1 首押韵小诗。',
    graduationSign: '看英文博客/文章能抓主干顺读，开口自带重音轻重起伏，能独立写出逻辑清晰、带母语语感的短文。',
    jump: { tab: 'learn', sub: 'shadowing' },
  },
  {
    stage: '第 4 阶段 · 母语级精进（长期沉浸）',
    period: '精准语感、散文节奏与英诗创作',
    goal: '吃透 C1/C2 细微语感差别（nuance / cadence / imagery），持续大量原版阅读 + 出声改稿 + 诗文创作。',
    dailyRoutine: '每天 15～20 分钟：用拆词器随手收藏原版书/播客里遇到的精彩生词 + 精读 1 首名诗 + 写一段自由随笔并朗读润色。',
    graduationSign: '不再「学英语」，而是直接用英语思考、记录生活、写有个人文风的文章与诗。',
    jump: { tab: 'write' },
  },
]

export const ROTE_TRAPS: RoteTrap[] = [
  {
    trap: '误区 01 · 捧着单词表从 A 背到 Z，抄写几十遍',
    whyBad: '脱离声音和语境，大脑判定为垃圾信息，7 天遗忘率超 85%。',
    doInstead: '正解：先切音节读准声音，再靠核心画面 + 例句 + 遗忘曲线 3 秒轻回想。',
  },
  {
    trap: '误区 02 · 用汉字谐音标英文读音（如把 thank 标成“三克”）',
    whyBad: '永久毁掉口腔肌肉记忆，导致永远听不懂母语者真实连读。',
    doInstead: '正解：靠 26 字母本音板 + 44 音素口型提示，一开始就把嘴型摆对。',
  },
  {
    trap: '误区 03 · 先啃厚语法书，背完规则再敢开口或写字',
    whyBad: '把语言变成数学公式，越学越不敢说，一开口满脑子报错焦虑。',
    doInstead: '正解：只记 3 条底层逻辑（先主干、后挂件、动词心脏），当天学完当天造 1 句。',
  },
  {
    trap: '误区 04 · 只用眼睛默读，从来不张嘴出声',
    whyBad: '英语是声音驱动的语言，不出声就永远建立不起重音和节奏直觉。',
    doInstead: '正解：每学一个词、每写完一段文章，都点播放跟着轻声读出来、录下来听。',
  },
  {
    trap: '误区 05 · 追求一次学 2 小时，坚持三天就崩溃放弃',
    whyBad: '紧绷和高负荷触发大脑逃避机制，三天打鱼两月晒网。',
    doInstead: '正解：开轻雨白噪音，每天轻松 10 分钟不贪多——靠复利而非苦熬赢到母语级。',
  },
  {
    trap: '误区 06 · 觉得写文章/写诗必须用生僻高级大词',
    whyBad: '硬塞大词反而生硬尴尬，充满非母语翻译腔。',
    doInstead: '正解：弗罗斯特和狄金森用最朴素的词写出了传世名诗——精准小动词 + 清晰画面 + 音乐节奏才是母语最高级。',
  },
]
