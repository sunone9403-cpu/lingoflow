import type { MasterLesson } from '../types'

// ============================================================
// 语脉 3.0 · 180天渐进式名师底层体系（5阶 · 15课）
// 严格遵循先修顺序：
//   一阶(Day 1–7)：语音与拼写底层原理（绝不提前考句子填空！）
//   二阶(Day 8–16)：旋元佑《语法俱乐部》底层骨架（打通全部句法）
//   三阶(Day 17–30)：30天里程碑——英文写信 + 看懂英文原版书
//   四阶(Day 31–90)：90天冲刺专八（TEM-8）——虚拟/倒装 + 思果翻译思维
//   五阶(Day 91–180)：半年母语级——余光中/思果视角中英文学美学 + 诗文创作
// ============================================================

export const MASTER_STAGES = [
  {
    id: 1 as const,
    name: '一阶 · 语音与拼写底层原理',
    dayRange: 'Day 1–7',
    vocabTarget: '同步背完 List 1–7（700 核心词）',
    desc: '赖世雄语音物理 + 英语历史正字法。先彻底搞懂「为什么这样拆、为什么这样读」，本阶不碰句子填空。',
  },
  {
    id: 2 as const,
    name: '二阶 · 英语语法第一性原理',
    dayRange: 'Day 8–16',
    vocabTarget: '同步背完 List 8–16（累计 1,600 词）',
    desc: '旋元佑《语法俱乐部》底层框架：五大句型、时态二维矩阵、三大从句与非谓语，先建骨架再进阅读。',
  },
  {
    id: 3 as const,
    name: '三阶 · 30天实战：写信与读英文书',
    dayRange: 'Day 17–30',
    vocabTarget: '同步背完 List 17–30（累计 3,000 词 · 覆盖原版书 90%）',
    desc: '30 天破冰落地：英文书信直线结构 + 原版书剥洋葱精读法，正式开始写信、读懂整本英文书。',
  },
  {
    id: 4 as const,
    name: '四阶 · 90天冲刺专八（TEM-8）',
    dayRange: 'Day 31–90',
    vocabTarget: '同步背完 List 31–90（累计 9,000–10,000 词）',
    desc: '专八长难句手术、虚拟/倒装心理机制 + 钱歌川/思果《翻译研究》破除翻译腔。',
  },
  {
    id: 5 as const,
    name: '五阶 · 180天母语级与文学美学',
    dayRange: 'Day 91–180',
    vocabTarget: '固化 10,000 词 + 精读原版文学与创作',
    desc: '余光中/思果视角对照中西文学底层美学（形合建筑 vs 意合水墨），赏析英文诗文并落笔创作。',
  },
]

export const MASTER_LESSONS: MasterLesson[] = [
  // ==========================================================
  // LESSON 0 (总纲导引): 古琴与古筝——先懂英语四大总律，再一通百通
  // ==========================================================
  {
    id: 'm0-grand-axioms',
    number: 0,
    stage: 1,
    stageLabel: '总纲导引 · 融会贯通',
    dayRange: 'Day 0 · 必读',
    masterMethod: '四大总律 · 英语第一性原理总图',
    title: '古琴与古筝：学会这 4 条总律，英语全盘贯通',
    subtitle: '学乐器不靠背一百张孤立谱子，靠懂音律与气柱——学英语靠打通这 4 条贯穿音、词、句、美的底层总纲',
    minutes: 8,
    scene: 'prism-root',
    steps: [
      {
        type: 'principle',
        label: '总纲导引 1 / 2 · 先立全局之眼',
        title: '英语不是十万条零碎规则，而是 4 条物理与认知总律的层层投影',
        masterRef: '一通百通总纲 · 四维贯通',
        coreWhy:
          '学会古琴就会古筝，是因为懂了五声音阶与弦律张力；学会箫就会笛子，是因为懂了气柱共鸣。把英语拆成语音、背词、语法、写作、文学五门课孤立死背永远学不透；只要先立住下面 4 条总律，你学每一课时都在反复印证同一套原理：',
        crossDomainLink:
          '接下来 15 课里的所有规律——从为什么 light 有静音 gh、为什么 record 是「记回心里」、为什么形容词要配 be、到为什么虚拟语气要倒退时态、为什么莎士比亚用抑扬格——全都是这 4 条总律的直接推论！',
        keyPoints: [
          {
            head: '总律一 · 声学经济律（一条线贯通：读音 · 拼写 · 听力连读 · 诗歌心跳）',
            body: '英语把全部重音能量砸在核心音节上，其余统统省力弱化为 /ə/、连读滑过或历史静音——而这种「轻重交替」排进诗行，正是莎士比亚的抑扬格心跳！',
          },
          {
            head: '总律二 · 词素裂变律（一条线贯通：10,000词 · 格林血缘 · 原版猜词 · 文学选词）',
            body: '12 个空间方向前缀 × 24 个母词根 × 词性后缀，再通过格林定律（heart↔cord, foot↔ped）连起古英语与拉丁词——记 1 根通 20 词，更看透海明威为何高潮处弃用拉丁大词回归古英语短词！',
          },
          {
            head: '总律三 · 形合建筑律（一条线贯通：五大句型 · 从句 · 非谓语 · 书信 · 文学建筑）',
            body: '英语像哥特教堂：每句唯一 1 套「主语+谓语」主梁立在最前，所有修饰、从句、非谓语按严密逻辑挂在后面——这也决定了英文书信直奔主题、英文文学靠延迟悬念见长。',
          },
          {
            head: '总律四 · 距离隐喻律（一条线贯通：介词空间 · 时态时间 · 礼貌分寸 · 虚拟语气）',
            body: '物理空间距离 → 时间退一格（过去式 did）→ 人际礼貌退一步（Could you...?）→ 心理真实度退一步（If I were / had done）——一把标尺直接统一四大语法难题！',
          },
        ],
      },
      {
        type: 'rule-deduce',
        label: '融会贯通 2 / 2 · 体验「一理通、百理明」',
        title: '用刚才的 4 条总律，直接秒解两道跨界难题',
        insight: '还没有背任何具体规则，你就能用总律自己推导出答案——这就是「彻底理解」的力量。',
        items: [
          {
            question: '总律四（距离隐喻律）：为什么「如果我现在是你（If I were you）」和「请问您能帮我吗（Could you help me?）」都不约而同借用了过去式？',
            hint: '想一想「往后退一格」同时隐喻了什么距离',
            speakPrompt: 'If I were you, I would try. Could you help me?',
            options: [
              {
                text: '英语用「往后退一格」统一表达距离感：虚拟是离现实有距离，礼貌是在人际上退半步留余地——背后是同一条认知总律！',
                why: '一通百通！以前把情态动词礼貌和虚拟语气当成两章死规则背，现在 1 条距离隐喻全打通！',
                correct: true,
              },
              {
                text: '因为两句话都在谈论昨天发生的事',
                why: '两句话谈的都是「现在」，借用过去式形态纯粹是在表达心理与礼貌距离。',
                correct: false,
              },
            ],
          },
          {
            question: '总律二（词素裂变律 + 格林定律）：既然 heart(心) 与拉丁词根 cord(心) 是千年同源亲戚，那前缀 re-(回到) + cord(心) 组成的 "record" 本意是什么？',
            hint: '把一件事情「再放回到心里」',
            speakPrompt: 'record, accord, cordial, courage',
            options: [
              {
                text: '记回到心里 → 引申为「记录 / 记载 / 唱片」！（同时 accord=心朝一处→一致，courage=心的力量→勇气）',
                why: '太震撼了吧！学透 1 个「心」根，heart / record / accord / discord / cordial / courage 整棵树一次刻进骨子里，绝不会忘！',
                correct: true,
              },
              {
                text: '和「心」毫无关系，必须逐个字母死背拼写和中文',
                why: '恰恰相反，英语绝大多数常用与高阶词都藏着活生生的词源血脉。',
                correct: false,
              },
            ],
          },
        ],
      },
    ],
  },

  // ==========================================================
  // STAGE 1 (Day 1-7): 语音与拼写第一性原理（绝不考句子填空！）
  // ==========================================================
  {
    id: 'm1-sound-physics',
    number: 1,
    stage: 1,
    stageLabel: '语音与拼写底层原理',
    dayRange: 'Day 1',
    masterMethod: '赖世雄美语音标 · 口腔物理学',
    title: '为什么 26 个字母能拼出 44 个音？',
    subtitle: '先分清「字母名」与「字母音」，用清浊成对规律 10 分钟看穿辅音体系',
    minutes: 8,
    scene: 'sound-wave',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 3 · 先懂为什么',
        title: '文字只是声音的乐谱：26 字母不够用，所以成对分工',
        masterRef: '赖世雄《美语音标》第一原则',
        coreWhy:
          '英语先有口语（44 个音素），后来借用了古罗马的 26 个拉丁字母去记录它。就像用 26 个琴键弹 44 个音，必须靠「字母音 vs 字母名」和「清浊配对」两套物理规律分工。',
        crossDomainLink:
          '清浊辅音配对（p/b, t/d, k/g, f/v, s/z）不仅省去一半发音记忆，还直接解释了以后所有名词复数 -s 与过去式 -ed 的读音变化（清配清读 /s, t/，浊配浊读 /z, d/），甚至解释了 breath(/θ/) 与 breathe(/ð/) 的词性切换！',
        keyPoints: [
          {
            head: '1. 字母名 ≠ 字母音（拼词只用「字母音」，不会读直接点任意英文词听原声）',
            body: '字母 C 的字母名读 /siː/，但在单词里它的默认拼读音是舌根轻爆破 /k/；字母 A 的字母名读 /eɪ/，但在闭口短词里发大口短音 /æ/。按字母名 C-A-T 连念永远拼不出 cat，按拼读音 /k/ + /æ/ + /t/ 一滑就自然出来了。',
            example: 'c(/k/) + a(/æ/) + t(/t/) → cat /kæt/',
            speak: 'cat',
          },
          {
            head: '2. 辅音不是 24 个散音，而是「口腔位置相同、声带震动不同」的清浊对子',
            body: '把手轻轻贴在喉结上发 /p/ 和 /b/：嘴唇动作 100% 一模一样！唯一区别是 /p/ 只吐气（清辅音），/b/ 喉咙震动（浊辅音）。掌握 1 个口型，立刻会 2 个音。',
            example: 'p/b · t/d · k/g · f/v · s/z · θ/ð（咬舌清/浊）',
            speak: 'pat, bat, time, dime, fan, van',
          },
          {
            head: '3. 汉语母语者最容易混的 2 个物理盲区',
            body: '汉语没有「咬唇浊音 /v/」（常误读成 w，把 very 读成 wery）和「咬舌音 /θ, ð/」（常误读成 s/z，把 think 读成 sink）。记住：发 v 必须上齿轻触下唇，发 th 必须舌尖露出上下齿之间！',
            example: 'vine（上齿咬下唇）vs wine（圆唇不碰牙）；think（咬舌）vs sink（不咬舌）',
            speak: 'vine, wine, think, sink',
          },
        ],
      },
      {
        type: 'rule-deduce',
        label: '原理验证 2 / 3 · 只测语音原理',
        title: '用口腔物理规律判断，不靠猜',
        insight: '本阶尚未学习语法，只检验你是否看透了发音的物理原理。',
        items: [
          {
            question: '为什么说 /p/ 和 /b/、/f/ 和 /v/、/s/ 和 /z/ 其实是「同一组动作」？',
            hint: '摸一下喉结感受声带',
            speakPrompt: 'pat, bat, fan, van',
            options: [
              {
                text: '口腔唇舌位置完全相同，唯一差别是声带是否震动（清 vs 浊）',
                why: '完全正确！看清这点，24 个辅音的工作量瞬间减半，而且能立刻听清英语词尾 -s/-ed 为什么有时读 /s, t/ 有时读 /z, d/（清配清、浊配浊的省力法则）。',
                correct: true,
              },
              {
                text: '它们只是字母表里相邻的字母，发音毫无规律',
                why: '恰恰相反，英语辅音系统有极严密的口腔发声对称性。',
                correct: false,
              },
            ],
          },
          {
            question: '为什么很多中国人把 very 读成 "wery"、把 think 读成 "sink"？',
            hint: '对比普通话里缺少哪两个唇舌动作',
            speakPrompt: 'very, think',
            options: [
              {
                text: '汉语普通话里没有「上齿轻咬下唇震动 /v/」和「舌尖夹在齿间 /θ/」，大脑自动用最接近的 w 和 s 替代了',
                why: '一针见血！赖世雄强调：成年人纠音不靠硬模仿，先把上齿咬下唇和舌尖露齿这两个动作到位，发音立刻脱胎换骨。',
                correct: true,
              },
              {
                text: '因为这两个词在英文里本身就可以混读',
                why: '英文里 vine/wine、think/sink 是完全不同的词，不能混读。',
                correct: false,
              },
            ],
          },
        ],
      },
      {
        type: 'principle',
        label: '今日衔接 3 / 3 · 同步开启百词计划',
        title: '方法闭环：原理课 + 每天 100 词同步推进',
        masterRef: '杨鹏《17天》× 底层原理双轨制',
        coreWhy:
          '从今天（Day 1）起，每天两条线并行：在「主线」花 10 分钟吃透 1 条底层原理；在「百词」按杨鹏 10 词微循环刷完 1 个 List（100 词），30 天稳拿 3,000 核心词！',
        keyPoints: [
          {
            head: '为什么前 7 天还不练写句、只练认词和拼读原理？',
            body: '因为语法骨架（第 6–9 课）还没搭起来，强行造句只会按中文思维硬凑。前 7 天先把语音规律彻底打透，同时靠杨鹏法快速积累 700 个核心词再认，Day 8 一学语法立刻全盘盘活！',
          },
        ],
      },
    ],
  },

  {
    id: 'm2-open-closed-magic-e',
    number: 2,
    stage: 1,
    stageLabel: '语音与拼写底层原理',
    dayRange: 'Day 2–3',
    masterMethod: '英语历史正字法 · 元音大推移',
    title: '为什么 cap 读短音、cape 读长音？',
    subtitle: '揭秘「开闭音节律」与 15 世纪元音大推移，一次解释 70% 元音读法',
    minutes: 8,
    scene: 'lamp-home',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 3 · 元音为什么分两套音',
        title: '关门读短音，开门读字母本名',
        masterRef: '历史正字法 · 开闭音节底层律',
        coreWhy:
          '英语 5 个元音字母（a, e, i, o, u）之所以每个都有「短音」和「长音（字母名）」，背后是极其简单的空间物理法则——元音后面有没有被辅音「关上门」：',
        comparison: {
          leftTitle: '闭音节（辅音关门 → 压短）',
          rightTitle: '开音节 / 哑音 e（开门 → 读字母本名）',
          rows: [
            ['cap /kæp/（门关着，a 被压短）', 'cape /keɪp/（尾 e 不发音，替 a 开门）'],
            ['bit /bɪt/（短促 /ɪ/）', 'bite /baɪt/（读字母 I 本名 /aɪ/）'],
            ['hop /hɑːp/（短促 /ɑː/）', 'hope /hoʊp/（读字母 O 本名 /oʊ/）'],
            ['cut /kʌt/（短促 /ʌ/）', 'cute /kjuːt/（读字母 U 本名 /juː/）'],
          ],
        },
        keyPoints: [
          {
            head: '历史真相：为什么末尾的 e 不发音？',
            body: '在 14 世纪的中古英语里，make 和 name 末尾的 e 原本是发弱音 /ə/ 的（双音节 ma-ke，ma 处于开音节所以读长音）。后来 15 世纪口语脱落了尾音 e，又经历了「元音大推移（Great Vowel Shift）」，但印刷术保留了字母 e，它就成了专门标示「前面元音读字母名」的视觉信号！',
            example: 'make · time · hope · home · note · line',
            speak: 'make, time, hope, home',
          },
        ],
      },
      {
        type: 'rule-deduce',
        label: '原理推演 2 / 3 · 见陌生词推读音',
        title: '用开闭音节律，推演没见过的词怎么读',
        insight: '哪怕你从没见过下面这些词，用刚才那条「开门/关门律」就能 100% 推对元音！',
        items: [
          {
            question: '假设你遇到陌生词 "glade"（林间空地），根据末尾哑音 e 的原理，中间的 a 应该怎么读？',
            hint: '看词尾是否构成「元音 + 单辅音 + e」',
            speakPrompt: 'glade',
            options: [
              {
                text: '读字母 A 本名 /eɪ/（/ɡleɪd/）',
                why: '推导精准！末尾哑音 e 打开了音节，a 必然读字母名 /eɪ/。这就是为什么懂原理的人见词就能读。',
                correct: true,
              },
              {
                text: '读短音 /æ/，并且把尾部的 e 读成 /iː/',
                why: '词尾 e 已经历史静音，它只用来拉长前面的 a。',
                correct: false,
              },
            ],
          },
          {
            question: '那遇到陌生词 "crisp"（脆爽的）和 "brine"（盐水），哪一个里面的 i 读短音 /ɪ/？',
            hint: '谁被辅音关了门，谁被尾 e 开了门？',
            speakPrompt: 'crisp, brine',
            options: [
              {
                text: 'crisp 读短音 /ɪ/（被 sp 关门）；brine 读长音 /aɪ/（被尾 e 开门）',
                why: '完全通透！你看，根本不用死背发音，两条物理规则直接覆盖成千上万个词。',
                correct: true,
              },
              {
                text: '两个都读长音 /aɪ/',
                why: 'crisp 末尾没有 e，被辅音簇 sp 封死在闭音节里，只能读短音 /ɪ/。',
                correct: false,
              },
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'm3-historical-digraphs',
    number: 3,
    stage: 1,
    stageLabel: '语音与拼写底层原理',
    dayRange: 'Day 4',
    masterMethod: '正字法音素映射 · 历史化石解密',
    title: '为什么 light、know、phone 要那样拆？',
    subtitle: '彻底解答「为什么要把几个字母锁在 1 个音盒里」——全因历史语音演变',
    minutes: 8,
    scene: 'star-night',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 2 · 彻底懂「为什么这样拆」',
        title: '拆音盒不是凭空发明的，而是还原「1 个声音 = 1 个单位」',
        masterRef: 'Linnea Ehri 正字法映射 + 英语语音史',
        coreWhy:
          '之所以不能把 light 拆成 l-i-g-h-t 五份去背，是因为大脑存储拼写靠的是「声音槽位」。英语里 2～4 个字母合占 1 个音盒，只有 4 个历史原因：',
        keyPoints: [
          {
            head: '原因 1：26 个拉丁字母缺符号 → 用双字母搭档造新音（sh / ch / th / ng）',
            body: '古罗马人没有 /ʃ/、/tʃ/、/θ/、/ŋ/ 这些音，英语只能借 h 和 g 来做「变音记号」，所以 s+h 不是发 /s/+/h/，而是一个整体音 /ʃ/——拆开就错了！',
            example: '[sh][i][p]（3 音）· [th][i][n][k]（4 音）',
            speak: 'ship, think',
          },
          {
            head: '原因 2：古英语喉擦音 gh 消失，留下「补偿拉长」化石（igh / ough / eigh）',
            body: '六百年前 light 里的 gh 真的发舌根清擦音 /x/（舌根抬向软腭摩擦送气）。后来人们嘴懒不再发 gh，为了弥补省掉的时间，把前面的元音拉长成了 /aɪ/！所以 [igh] 必须绑成一个整体音盒，记住 1 个 -igh-，直接通杀 light / night / bright / flight / sight。',
            example: '[l][igh][t] · [n][igh][t] · [br][igh][t]',
            speak: 'light, night, bright, flight',
          },
          {
            head: '原因 3：古日耳曼语首辅音省力脱落（kn- / wr- / -mb / -lm）',
            body: 'know（知道）和 write（写）在莎士比亚之前 k 和 w 都是发音的；后来唇舌偷懒脱落了首音，只剩印刷拼写留作历史化石。calm 里的 l 同理静音。',
            example: '[kn][ow] /noʊ/ · [wr][i][t][e] /raɪt/ · [c][a][lm] /kɑːm/',
            speak: 'know, write, calm',
          },
          {
            head: '原因 4：希腊语学术借词的身份证（ph=/f/ · ch=/k/ · rh=/r/）',
            body: '古罗马人把希腊字母 φ(phi)、χ(chi) 转写成 ph、ch，所以凡是学术/哲学/医学词里的 ph 永远读 /f/（philosophy, phone），希腊源 ch 读 /k/（echo, school, rhythm）。',
            example: '[ph][o][n][e] · [e][ch][o] · [rh][y][th][m]',
            speak: 'phone, echo, rhythm',
          },
        ],
      },
      {
        type: 'rule-deduce',
        label: '原理验证 2 / 2 · 一眼识破拼写密码',
        title: '看懂了历史原因，以后见怪词全成明牌',
        insight: '判断以下单词的音盒拆法与背后原因。',
        items: [
          {
            question: '为什么 "bright" 有 6 个字母，正字法音盒却只拆成 [b][r][igh][t]（4 格）？',
            hint: '回想 gh 的历史来源',
            speakPrompt: 'bright',
            options: [
              {
                text: '因为 gh 是历史静音化石，与 i 合成 1 个长音 /aɪ/；按声音数全词只有 4 个音素 /b/-/r/-/aɪ/-/t/',
                why: '通透！一旦按 4 个声音盒记，你就再也不会把 bright 拼丢 g 或 h 了。',
                correct: true,
              },
              {
                text: '因为随意把中间三个字母合在一起更好看',
                why: '绝非随意，每一个音盒严格对应 1 个真实语音单位（音素）。',
                correct: false,
              },
            ],
          },
          {
            question: '为什么 "catch" 用 tch、"bridge" 用 dge，而不是简单写 cach / brige？',
            hint: '想一想第 2 课的「开闭音节关门律」',
            speakPrompt: 'catch, bridge',
            options: [
              {
                text: '为了在短元音后面筑一道辅音墙（防止尾 e 把前面元音拉长），tch/dge 是短元音专属护卫',
                why: '太厉害了！如果写成 brige，末尾 e 就会把 i 拉长成 /aɪ/；插进 d 构成 dge，既保留了 /dʒ/ 又牢牢锁住了短元音 /ɪ/！英语拼写到处都是精密逻辑。',
                correct: true,
              },
              {
                text: '没有任何理由，只是古人随手多写了一个字母',
                why: '其实背后藏着严格的短元音保护机制！',
                correct: false,
              },
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'm4-syllable-laws',
    number: 4,
    stage: 1,
    stageLabel: '语音与拼写底层原理',
    dayRange: 'Day 5–6',
    masterMethod: '多音节切割四大铁律 + 弱化律 /ə/',
    title: '长词到底为什么这样切？四大音节铁律',
    subtitle: '彻底解决「长单词不知道从哪切、重音放哪、元音为啥变含糊」',
    minutes: 9,
    scene: 'forest-path',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 2 · 长词切割四大铁律',
        title: '见到 12 个字母的陌生词，按这 4 刀切，立刻变 3 个短词',
        masterRef: '结构化正字法 · 音节切割四铁律',
        coreWhy:
          '音节数 = 发声元音核的个数。两个元音之间夹着辅音时，从哪下刀绝不是靠感觉，而是服从下面 4 条硬规则：',
        crossDomainLink:
          '这里学的「重音夺能 + 非重读弱化为 /ə/」（总律一·声学经济律），正是后面听懂母语连读、以及欣赏莎士比亚抑扬格五音步诗歌心跳（轻—重交替）的同一把总钥匙！',
        keyPoints: [
          {
            head: '铁律 1 · 先剥固定词缀（前缀 + 拉丁后缀）',
            body: '见到 un-/re-/pre-/trans- 和 -tion(/ʃən/)/-ture(/tʃər/)/-ment/-able，第一刀先把它们整块切下来。而且 -tion 和 -ity 有「重音磁铁效应」——重音永远砸在它们前面那一格！（如 nation /ˈneɪ.ʃən/ 重音在首节，clarity /ˈkler.ə.ti/ 重音在首节）',
            example: 'un | com | fort | a | ble · in | for | ma | tion',
            speak: 'uncomfortable, information',
          },
          {
            head: '铁律 2 · V·CV（单辅音归后，开门读长音）',
            body: '两个元音之间只有 1 个辅音时，优先把辅音分给后面，前面留成「开音节」读长音！所以 nature 切成 na|ture（/ˈneɪ.tʃər/），moment 切成 mo|ment（/ˈmoʊ.mənt/）。',
            example: 'na | ture · mo | ment · o | pen · mu | sic',
            speak: 'nature, moment, open, music',
          },
          {
            head: '铁律 3 · VC·CV（双辅音居中切，关门压短音）',
            body: '两个元音之间有 2 个辅音（如 pp, mp, bt, ct）时，从中间一刀切开，前一格关门读短音！这就是为什么双写辅音（hap-py, let-ter, sum-mer）存在——双写不是多余，是在提醒你前面元音读短音！',
            example: 'hap | py · let | ter · sim | ple · sys | tem',
            speak: 'happy, letter, simple',
          },
          {
            head: '铁律 4 · 重音夺能与弱化音 /ə/（Schwa）',
            body: '英语不是中文「字字饱满」，而是把 80% 音量砸在重读音节上，其余非重读的 a/e/i/o/u 全都因口腔省力塌缩成一个轻快模糊的 /ə/（如 moment 第二个音节弱读为 /mənt/，点词可直接听原声）。',
            example: 'moment /ˈmoʊ.mənt/ · nature /ˈneɪ.tʃər/ · banana /bəˈnæn.ə/',
            speak: 'moment, banana',
          },
        ],
      },
      {
        type: 'syllable-cut',
        label: '动手验证 2 / 2 · 看清每一刀的理由',
        title: '亲手切开 4 个代表性长词，验证四条铁律',
        insight: '轻点每个词切开它，看它严格对应哪一条切割铁律。',
        items: [
          {
            word: 'nature',
            ipa: '/ˈneɪ.tʃər/',
            zh: '自然；本性',
            parts: ['na', 'ture'],
            lawName: '铁律 1（剥 -ture）+ 铁律 2（V·CV 开音节）',
            whySplit: '先切掉固定拉丁后缀 -ture(/tʃər/)，剩下 na 以元音结尾形成开音节，所以 a 读字母本名 /eɪ/！',
          },
          {
            word: 'letter',
            ipa: '/ˈlet.ər/',
            zh: '书信；字母',
            parts: ['let', 'ter'],
            lawName: '铁律 3（VC·CV 双辅音居中切）',
            whySplit: '中间双写 tt 从正中切开：前格 let 被 t 关门压成短音 /e/，后格 ter 非重读弱化为 /ər/。双写辅音就是短元音路标！',
          },
          {
            word: 'simple',
            ipa: '/ˈsɪm.pəl/',
            zh: '简单；纯粹',
            parts: ['sim', 'ple'],
            lawName: '词尾「辅音+le」成节律 + VC·CV',
            whySplit: '词尾看到「辅音+le」直接连 p 带 le 切下来读轻音 /pəl/，剩下 sim 闭音节读短 /ɪ/。',
          },
          {
            word: 'clarity',
            ipa: '/ˈkler.ə.ti/',
            zh: '清晰；澄明',
            parts: ['clar', 'i', 'ty'],
            lawName: '铁律 1（-ity 重音磁铁）+ 铁律 4（弱化 /ə/）',
            whySplit: '后缀 -ity 把重音牢牢吸在前面一格 clar 上；中间非重读的 i 能量被抽走，直接弱化成最省力的 /ə/！',
          },
        ],
      },
    ],
  },

  {
    id: 'm5-three-bloodlines',
    number: 5,
    stage: 1,
    stageLabel: '语音与拼写底层原理',
    dayRange: 'Day 7',
    masterMethod: '李平武 / 刘洪波词源说文解字',
    title: '英语词汇的三层血统：为什么能每天背 100 词？',
    subtitle: '揭开古英语、法语、拉丁/希腊语三层密码——词根就是英语的偏旁部首',
    minutes: 8,
    scene: 'prism-root',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 2 · 英语为什么词汇量那么大',
        title: '1066 年诺曼征服造就了英语的「三层词汇电梯」',
        masterRef: '英语词源学 · 三层血统论 + 格林定律',
        coreWhy:
          '为什么中文「问」一个字，英语有 ask / question / interrogate？因为历史让英语叠了三层地层，且格林定律（c/k↔h, p↔f, d↔t）暗暗连起了古英语日常词和拉丁高阶词（heart↔cord, foot↔ped, head↔cap, two↔du）！理解这三层，专八和文学高阶词瞬间通透：',
        crossDomainLink:
          '学完这课后，直接切到底部「百词 → 星系串记（一通百通）」，用 12 个方向前缀 × 24 个母词根 + 格林暗道，一口气打通几千个同源词，彻底告别机械死背！',
        comparison: {
          leftTitle: '日常层（古英语 · 短小有温度）',
          rightTitle: '法语 / 拉丁希腊层（书面、学术、专八）',
          rows: [
            ['ask（口语直接问）', 'question（法语）→ interrogate（拉丁审讯）'],
            ['kingly（朴素王者风）', 'royal（法语王室）→ regal（拉丁庄严）'],
            ['begin / end / help', 'commence / conclude / assist'],
            ['see / carry / write', '词根 spect(看) · port(运) · scrib(写)'],
          ],
        },
        keyPoints: [
          {
            head: '每天记 100 词的底层心法（杨鹏高频再认 + 词根说文解字）',
            body: '中高级 70% 的词（四六级→专八→GRE）全部来自拉丁/希腊「前缀（方向）+ 词根（画面动作）+ 后缀（词性）」。记住 1 个核心词根，就像认了汉字的「氵/木/心」偏旁，一次带起 10～20 个同源词！',
            example: 'e-(出来) + vid(看见) + -ence(名词) = evidence（让人一眼看见的东西 → 证据）',
            speak: 'evidence',
          },
        ],
      },
      {
        type: 'root-dissect',
        label: '动手验证 2 / 2 · 像拆汉字偏旁一样拆高阶词',
        title: '用「方向前缀 + 核心词根」推导词义',
        insight: '体会一下：不用死背中文翻译，光看零件组合就能推导出准确词义。',
        items: [
          {
            root: 'vid / vis',
            origin: '拉丁词根',
            rootMeaning: '看见',
            prefix: 'e-',
            prefixMeaning: '向外、显现出来',
            word: 'evident',
            ipa: '/ˈev.ɪ.dənt/',
            zh: '明显的；显而易见的',
            options: [
              { prefix: 'e-', meaning: '向外显现' },
              { prefix: 'in-', meaning: '看不见/否定' },
              { prefix: 're-', meaning: '回头再看' },
            ],
            whyMeaning: 'e(出来) + vid(看) + -ent(形容词) = 摆在明面上让人一眼看见的 → 明显的（名词即 evidence 证据）。',
          },
          {
            root: 'spect',
            origin: '拉丁词根',
            rootMeaning: '看',
            prefix: 'pro-',
            prefixMeaning: '向前',
            word: 'prospect',
            ipa: '/ˈprɑː.spekt/',
            zh: '前景；展望',
            options: [
              { prefix: 'pro-', meaning: '向前' },
              { prefix: 'in-', meaning: '向内' },
              { prefix: 're-', meaning: '回头再' },
            ],
            whyMeaning: 'pro(向前) + spect(看) = 往前望见的景象 → 前景；换 in- 变 inspect(往里看→检查)，换 re- 变 respect(值得回头再看→尊重)。',
          },
          {
            root: 'scrib / script',
            origin: '拉丁词根',
            rootMeaning: '写、刻',
            prefix: 'de-',
            prefixMeaning: '向下、逐一写下',
            word: 'describe',
            ipa: '/dɪˈskraɪb/',
            zh: '描写；叙述',
            options: [
              { prefix: 'de-', meaning: '向下写下来' },
              { prefix: 'pre-', meaning: '提前写(开药方)' },
              { prefix: 'sub-', meaning: '在下方署名(订阅)' },
            ],
            whyMeaning: 'de(往下落笔) + scrib(写) = 把景象逐一写下来 → 描写；同样词根换 pre- 就是 prescribe(提前写好→开处方)，换 sub- 就是 subscribe(在下方签名→订阅)！',
          },
        ],
      },
    ],
  },

  // ==========================================================
  // STAGE 2 (Day 8-16): 旋元佑《语法俱乐部》底层骨架
  // ==========================================================
  {
    id: 'm6-five-patterns-and-be',
    number: 6,
    stage: 2,
    stageLabel: '英语语法第一性原理',
    dayRange: 'Day 8–9',
    masterMethod: '旋元佑《语法俱乐部》· 句型能量模型',
    title: '为什么英语不能说 "I happy"？五大句型底层真相',
    subtitle: '彻底打通「形合骨架」与动词的 5 种能量形态，从此再也不用背零散句型',
    minutes: 10,
    scene: 'camera-order',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 3 · 形合语言的唯一铁律',
        title: '英语每个句子都是一台通电机器：必须且只能有 1 套「主语 + 谓语动词」',
        masterRef: '旋元佑《语法俱乐部》第一章',
        coreWhy:
          '中文是「意合」语言，形容词自己就能做谓语（“天很蓝”“我很高兴”，不需要动词）。但英语是「形合」建筑——形容词只是静态零件，没有发动机能量！所以英语发明了「电源接头」be 动词（am/is/are/was/were）来接通主语和状态。',
        crossDomainLink:
          '「唯一主干主梁」（总律三·形合建筑律）一理通百理：后面学的三大从句、非谓语（to do/doing/done）、英文书信直线结构，乃至中英文学「建筑 vs 水墨」的根本美学分歧，全是从这里生长出来的！',
        comparison: {
          leftTitle: '中文思维（形容词自带谓语性）',
          rightTitle: '英文底层（必须有动词通电）',
          rows: [
            ['我很高兴。（无动词）', 'I am happy.（be 接通状态：S + V + C）'],
            ['今天很冷。（无主语无动词）', 'It is cold today.（塞形式主语 It + be）'],
            ['桌上有本书。', 'There is a book on the desk.（存在句补架子）'],
          ],
        },
        keyPoints: [
          {
            head: '万变不离其宗：人类所有表达只有 5 种动词能量模型（五大基本句型）',
            body: '① S+V（动作自足：Birds fly）\n② S+V+C（连缀状态：I am calm / She looks tired，V 像等号 =）\n③ S+V+O（单向作用：I read books）\n④ S+V+O+O（给予双对象：I sent him a letter）\n⑤ S+V+O+C（让对象变状态：Reading makes me calm）',
          },
        ],
      },
      {
        type: 'rule-deduce',
        label: '原理验证 2 / 3 · 看穿句型骨架',
        title: '一眼判断：这句英文背后是哪种动词模型？',
        insight: '先看懂动词需不需要「等号补语」还是「承受对象」，以后写信绝不再犯中式漏动词/多动词错误。',
        items: [
          {
            question: '为什么 "I am agree with you" 是中国人最常犯的语法错？',
            hint: '回想铁律：一个简单句只能有 1 个谓语发动机',
            speakPrompt: 'I agree with you.',
            options: [
              {
                text: '因为 agree 本身就是实义动词（自带发动机），前面再加 am 就变成了「双发动机冲突」！正确应是 I agree with you。',
                why: '彻底通透！记住：形容词（happy, ready, sure）才需要 be 通电；动词（agree, like, know）自己就能跑，别给它叠加 am/is/are！',
                correct: true,
              },
              {
                text: '因为 agree 后面不能跟 with',
                why: 'agree with sb 完全正确，错在把 be 动词和实义动词硬叠在一起了。',
                correct: false,
              },
            ],
          },
          {
            question: '句子 "Good books make the mind clear." 属于五大句型里的哪一种？',
            hint: '看看 clear 是在形容谁的状态（the mind = clear）',
            speakPrompt: 'Good books make the mind clear.',
            options: [
              {
                text: 'S + V + O + C（主+谓+宾+宾补）：make 让宾语 the mind 进入 clear 的状态',
                why: '精准！这正是英文极精炼的表达方式：不用说「好书让头脑变得清晰起来」，直接用 S+V+O+C 一句收束！',
                correct: true,
              },
              {
                text: 'S + V + O + O（双宾语）',
                why: '双宾语是两个独立对象（give him a book，him ≠ book）；这里 the mind = clear，是状态补语 C。',
                correct: false,
              },
            ],
          },
        ],
      },
      {
        type: 'syntax-build',
        label: '首次组句实战 3 / 3 · 先懂语法，再搭句子',
        title: '现在你懂五大句型了，亲手搭出 2 句严密英文',
        insight: '先立住「主语 + 动词」唯一主干，再接补语或对象。',
        formulaBanner: '核心骨架：S（主语）+ V（唯一谓语）+ O / C',
        rounds: [
          {
            cnPrompt: '安静的早晨让我头脑清醒。',
            structureTip: '用 S + V + O + C 模型：A quiet morning + makes + my mind + clear',
            chunks: ['A quiet morning', 'makes', 'my mind', 'clear'],
            whyOrder: '先主干（A quiet morning makes），再宾语（my mind），最后补足状态（clear）。',
          },
          {
            cnPrompt: '我给老朋友写了一封长信。',
            structureTip: '用 S + V + O(人) + O(物) 模型',
            chunks: ['I', 'wrote', 'my old friend', 'a long letter'],
            whyOrder: '英语先主干（I wrote），再接收者（my old friend），再交付物（a long letter）。',
          },
        ],
      },
    ],
  },

  {
    id: 'm7-tense-matrix',
    number: 7,
    stage: 2,
    stageLabel: '英语语法第一性原理',
    dayRange: 'Day 10–11',
    masterMethod: '旋元佑 · 时态二维坐标系',
    title: '忘掉 16 个时态表：时间 × 视角 = 全部英语时态',
    subtitle: '中文靠「了/过/正在」，英语把时间和状态直接焊在动词上——两个坐标轴秒懂',
    minutes: 9,
    scene: 'bridge-space',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 2 · 为什么英语要折腾时态',
        title: '英语时态根本不是 16 条死规则，而是 3×4 的二维坐标',
        masterRef: '旋元佑《语法俱乐部》时态篇',
        coreWhy:
          '中文动词永不变形（昨天看、今天看、明天看），靠时间词交代；英文每个动词必须同时回答两个坐标问题：① 发生在哪段时间？（过去 / 现在 / 将来）② 说话人站在什么视角看它？（一般事实 / 正在进行 / 到此为止的累积结果）',
        comparison: {
          leftTitle: '视角（Aspect）的物理画面',
          rightTitle: '动词变形公式与心理含义',
          rows: [
            ['一般体（事实/全景照片）', 'do / did / will do（客观交代发生过或常发生）'],
            ['进行体（聚焦正在动的一帧）', 'be + doing（动作像电影正在播放、未结束）'],
            ['完成体（连接过去与此刻的桥）', 'have/had + done（站在基准点回头总结累积结果）'],
          ],
        },
        keyPoints: [
          {
            head: '一招秒懂中国人最怕的「现在完成时 have done」',
            body: 'I lived in Beijing.（过去式 = 合上的旧相册，暗示现在不住了）。\nI have lived in Beijing for five years.（have = 站在「现在」搭起一座桥连回五年前，强调「一直到现在仍在持续/对我现在仍有影响」）。',
            example: 'I lost my key（丢过，也许找回了）vs I have lost my key（丢了且现在还没找到！）',
            speak: 'I have lived here for five years.',
          },
        ],
      },
      {
        type: 'rule-deduce',
        label: '坐标系推演 2 / 2 · 用视角选时态',
        title: '不再死记「since 配完成时」，直接用画面坐标推导',
        insight: '选出真正符合说话人时间视角的表达。',
        items: [
          {
            question: '写信告诉朋友「我这 30 天已经背完了 3,000 个词，现在能读懂英文书了」，为什么应该用 have learned 而不是 learned？',
            hint: '这是封存的往事，还是累积到现在并直接产生当下结果的桥？',
            speakPrompt: 'I have learned three thousand words in thirty days.',
            options: [
              {
                text: '用 have learned（现在完成体）：强调这 30 天一路累积到「此刻写信这一秒」的成果',
                why: '完全命中！完成体的本质就是「截止到基准时刻的累积账单」，写信汇报近况最地道。',
                correct: true,
              },
              {
                text: '用 am learning（现在进行体）',
                why: 'am learning 表示「正在学（还没学完）」，无法传达已经完成的累积成果。',
                correct: false,
              },
            ],
          },
          {
            question: '如果你在叙述昨天的一件事：「我到车站时，火车已经开走了」，为什么必须用 had left（过去完成时）？',
            hint: '基准点已经在「过去（到达车站）」，开走发生在「过去的过去」',
            speakPrompt: 'When I arrived at the station, the train had already left.',
            options: [
              {
                text: '坐标轴叠加：时间轴在「过去(had)」，视角轴是「在此之前已完成(left)」→ had left',
                why: '你看！把时间和视角拆成两条轴，过去完成时根本不用死背，逻辑自洽得像数学公式！',
                correct: true,
              },
              {
                text: '只是为了显得句子高级随便加的 had',
                why: '英语形合极严谨，had left 精确交代了两个过去动作的先后因果。',
                correct: false,
              },
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'm8-clauses-and-order',
    number: 8,
    stage: 2,
    stageLabel: '英语语法第一性原理',
    dayRange: 'Day 12–13',
    masterMethod: '旋元佑 · 三大从句与头轻脚重法则',
    title: '修饰方向与三大从句：长难句不过是俄罗斯套娃',
    subtitle: '为什么英文长定语全放后面？看穿名词/定语/状语三大从句的统一本质',
    minutes: 10,
    scene: 'camera-order',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 3 · 中英文最根本的语序分野',
        title: '中文「前重后轻」（层层铺垫最后亮底牌），英文「头轻脚重」（先亮核心再挂配件）',
        masterRef: '旋元佑《语法俱乐部》从句篇',
        coreWhy:
          '中文说「我昨天在街角旧书店买的那本蓝色封面的书」——20 个字说完最后 1 个字才知道是「书」！英语大脑无法长时间悬置核心名词，所以遵守「单字修饰放前面（a blue book），两个词以上的短语或从句一律挂到名词后面」！',
        comparison: {
          leftTitle: '三大从句传统叫法（让人头大）',
          rightTitle: '旋元佑底层本质（极简三句话）',
          rows: [
            ['名词性从句（主/宾/表/同位语从句）', '把一个完整句子打包，当成「1 个大名词」放进主干'],
            ['定语从句（关系代词 that/which/who）', '把一个完整句子挂在名词后面，当「1 个大形容词」'],
            ['状语从句（because/although/when/if）', '把一个完整句子用逻辑连词接上，当「1 个大副词」交代背景'],
          ],
        },
        keyPoints: [
          {
            head: '看一个真实例子，瞬间打通所有长句',
            body: '主干：I read the book.（就 4 个词！）\n名词后挂定语从句：I read the book [that you recommended last month].\n再挂时间状语从句：I read the book [that you recommended last month] [while rain fell outside].',
            example: '无论句子长到 50 词，唯一骨架永远只有 1 组「主语 + 谓语」！',
            speak: 'I read the book that you recommended last month.',
          },
        ],
      },
      {
        type: 'rule-deduce',
        label: '原理验证 2 / 3 · 看清套娃边界',
        title: '一秒识别从句充当什么零件',
        insight: '以后在原版书和专八里看到 which / that / what，心里直接把它框成一个大零件！',
        items: [
          {
            question: '在 "What matters most is clarity."（最重要的是清晰）中，"What matters most" 是什么零件？',
            hint: '它站在动词 is 的前面，做整个句子的主语',
            speakPrompt: 'What matters most is clarity.',
            options: [
              {
                text: '一个打包好的「大名词」（名词性从句），整体充当主干的主语 S（S + is + C）',
                why: '完全通透！主干就是「[某个东西] is clarity」，是不是瞬间把高级句看成了三词简单句？',
                correct: true,
              },
              {
                text: '一个修饰 clarity 的定语从句',
                why: '它在 is 前面充当主语，并不是跟在某个名词后面修饰它。',
                correct: false,
              },
            ],
          },
          {
            question: '中文「因为下雨，所以我留在家」为什么英文不能写成 "Because it rained, so I stayed home."？',
            hint: '英语形合的逻辑连词铁律：两个句子只需 1 把锁链连接',
            speakPrompt: 'Because it rained, I stayed home.',
            options: [
              {
                text: '英语连接两个子句只需要 1 个连接词（because 或 so 二选一），用两个会把两个子句都降格成从句，导致没有主句！',
                why: '绝佳的底层理解！这不是老师硬规定的死条文，而是「形合语言必须保留 1 个独立主句」的数学必然！although/but 同理！',
                correct: true,
              },
              {
                text: '只是美式英语的习惯，英式可以连用',
                why: '美式与英式都严格遵守「两句之间只需一个连词」的句法公理。',
                correct: false,
              },
            ],
          },
        ],
      },
      {
        type: 'syntax-build',
        label: '动手组装 3 / 3 · 用从句搭出地道长句',
        title: '按「先核心特写，再后置挂件」拼出长句',
        insight: '先放出主干，再把定语从句和状语从句稳稳挂到后面。',
        formulaBanner: '核心主干 → [定语从句修饰名词] → [状语从句交代背景]',
        rounds: [
          {
            cnPrompt: '我读完了你上个月推荐的那本书。',
            structureTip: '先说主干 I finished the book，再把定语从句挂到 book 后面',
            chunks: ['I finished', 'the book', 'that you recommended', 'last month'],
            whyOrder: '核心名词 the book 先出场，长修饰 that you recommended last month 全部后置。',
          },
          {
            cnPrompt: '虽然刚开始很难，但底层原理让一切变得清晰。',
            structureTip: 'Although 引导让步状语从句，主句绝不再加 but！',
            chunks: ['Although it felt hard at first,', 'underlying principles', 'made everything', 'clear'],
            whyOrder: '用 1 个连词 Although 降格前半句，保留主句 underlying principles made everything clear。',
          },
        ],
      },
    ],
  },

  {
    id: 'm9-nonfinite-surgery',
    number: 9,
    stage: 2,
    stageLabel: '英语语法第一性原理',
    dayRange: 'Day 14–16',
    masterMethod: '旋元佑 · 非谓语与长难句手术刀',
    title: '非谓语（to do / doing / done）与长难句一刀斩',
    subtitle: '为什么句子里到处冒出 -ing 和 -ed？因为英语只允许 1 个真动词，其余全变身零件！',
    minutes: 10,
    scene: 'arrow-essay',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 2 · 非谓语为什么存在',
        title: '一个句子只能有 1 个真谓语——其他动词想进门，必须「卸掉引擎变零件」',
        masterRef: '旋元佑《语法俱乐部》简化从句核心',
        coreWhy:
          '中文可以连写五个动词：「我打开窗坐在桌边喝着茶看着雨写信」。英语严禁同一主句出现多个谓语动词！怎么办？留下最核心的 1 个真动词做谓语，其余动词全部「去动词化」变成三大非谓语零件：',
        comparison: {
          leftTitle: '三种非谓语变身',
          rightTitle: '底层物理含义（永不混淆）',
          rows: [
            ['to do（不定式）', '「指向未来 / 目的 / 还没做」→ I came here to learn.'],
            ['doing（现在分词/动名词）', '「主动 / 正在进行 / 伴随动作」→ Sitting by the window, I read.'],
            ['done（过去分词）', '「被动 / 已经完成」→ A letter written in calm ink.'],
          ],
        },
        keyPoints: [
          {
            head: '长难句手术刀三步法（专八与原版书通杀）',
            body: '第 1 步：用括号把所有介词短语（in/of/with/through...）和非谓语（to do/doing/done）暂时括起来。\n第 2 步：找出没有被括起来的唯一「主语 + 真谓语动词」，句意立现 80%！\n第 3 步：再按先后把括号里的修饰画面一层层加回去。',
            example: '[Written in simple words], the letter [resting on my desk] moved me deeply.\n→ 唯一主干：the letter moved me deeply！',
            speak: 'Written in simple words, the letter resting on my desk moved me deeply.',
          },
        ],
      },
      {
        type: 'rule-deduce',
        label: '长难句手术 2 / 2 · 一刀剥出主干',
        title: '实战解剖两句原版书/专八级长句',
        insight: '别逐字翻译！先用「括号剥离法」揪出唯一真主干。',
        items: [
          {
            question: '解剖长句："Standing beside the tall window, the writer watched the autumn rain falling softly across the quiet courtyard." 唯一主干是什么？',
            hint: 'Standing... 和 falling... 都是 -ing 非谓语伴随画面，找唯一真动词',
            speakPrompt: 'Standing beside the tall window, the writer watched the autumn rain falling softly across the quiet courtyard.',
            options: [
              {
                text: 'the writer watched the autumn rain（作家看着秋雨）',
                why: '刀法精准！Standing... 是作家伴随姿势，falling... 是秋雨伴随动态，唯一核心主干只有 6 个词！',
                correct: true,
              },
              {
                text: 'Standing beside the tall window',
                why: 'Standing 已经去动词化变成伴随状语，不是主干。',
                correct: false,
              },
            ],
          },
          {
            question: '为什么 "a letter written by hand" 用 written（done），而 "a girl writing a letter" 用 writing（doing）？',
            hint: '对比「信被写」还是「女孩主动写」',
            speakPrompt: 'a letter written by hand; a girl writing a letter',
            options: [
              {
                text: '信是「被动完成被写」所以用 done (written)；女孩是「主动正在写」所以用 doing (writing)',
                why: '彻底打通！到这里，你已经建完了整个英语语法的底层骨架，明天正式迈入「30 天写信与看懂英文书」实战阶！',
                correct: true,
              },
              {
                text: '因为 written 只能用在过去时里',
                why: '过去分词 done 在非谓语里不代表过去时，它代表的是「被动 / 已完成」的状态！',
                correct: false,
              },
            ],
          },
        ],
      },
    ],
  },

  // ==========================================================
  // STAGE 3 (Day 17-30): 30天实战里程碑——写信 & 看懂英文书
  // ==========================================================
  {
    id: 'm10-letter-writing',
    number: 10,
    stage: 3,
    stageLabel: '30天实战：写信与读英文书',
    dayRange: 'Day 17–23',
    masterMethod: '英文书信直线思维 + 礼貌语气距离',
    title: '30 天写出地道英文信：直线架构与得体分寸',
    subtitle: '中英书信底层礼仪完全相反：中文先寒暄铺垫，英文第一句直接亮明来意',
    minutes: 12,
    scene: 'river-prose',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 2 · 英文书信怎么写才不生硬',
        title: '直线三段论 + 语气助动词（could / would）的距离礼貌',
        masterRef: '母语书信架构 + 语用礼貌原则',
        coreWhy:
          '中文写信讲究「见字如面、近来可好、寒暄半页再谈正事」；英文读者看到前两段还不说写信目的会焦躁不安。地道英文信（无论写给朋友、导师还是客户）都遵循极清晰的直线结构：',
        keyPoints: [
          {
            head: '1. 称呼与开篇第一句直接亮明意图（Purpose First）',
            body: '朋友：Dear Alex, / I hope this letter finds you well. I am writing to share...\n正式/导师/商务：Dear Professor Lin, / I am writing to inquire about... / Thank you for taking the time to...',
          },
          {
            head: '2. 主体段严格「一段一意」（主题句 → 具体细节）',
            body: '每段第一句直接给出该段结论，再用 2～3 句具体事实或感受支撑，句长交替（长句叙事 + 短句抒情/收束）。',
          },
          {
            head: '3. 礼貌不是靠堆砌 please，而是靠「时态倒退拉开心理距离」',
            body: '为什么 "Could you send me...?" 比 "Can you...?" 礼貌得多？因为英文用过去式形态（could / would / might）把请求往后退一步，给对方留出体面的余地！',
            example: 'I would truly appreciate your advice. · Could you let me know when you are free?',
            speak: 'I would truly appreciate your advice.',
          },
        ],
      },
      {
        type: 'guided-write',
        label: '写信实战 2 / 2 · 富兰克林盖住重写一封真实英文信',
        title: '先读范信，再盖住原文，按线索写出你的第一封英文信',
        insight: '离线引擎会自动检测你的中式直译（如 although...but、very like）和句长节奏，写完直接存入作品集。',
        mode: 'letter',
        modelTitle: '写给远方朋友的一封近况长信',
        modelText:
          'Dear Claire,\n\nI hope this letter finds you in good spirits. I am writing to share a small milestone from my recent weeks.\n\nAlthough starting from scratch felt challenging at first, studying the logic behind English sounds and grammar has changed everything. For the first time, I can read short books without feeling lost. It feels quietly liberating.\n\nI would love to hear what you have been reading lately. Please write back whenever you have a quiet evening.\n\nWarmly,\nLin',
        modelZh:
          '亲爱的克莱尔：\n\n愿你展信安好。写这封信，是想和你分享我近几周的一点小进展。\n\n虽然从零开始起初很具挑战，但从底层理清英语语音和语法的逻辑改变了一切。我第一次能够读懂英文短书而不感到迷失，这种感觉安静而自在。\n\n很想听听你最近在读什么书。待你某个安静的夜晚有空时，欢迎回信。\n\n诚挚问候，\n林',
        architectureNotes: [
          '开篇直奔主题：I am writing to share...',
          '主体段用 Although 引导从句（不加 but），长句后接 4 词短句 It feels quietly liberating 产生呼吸节奏',
          '结尾用 I would love to... 拉开柔和的礼貌距离，落款 Warmly / Best regards',
        ],
        cuesZh: [
          '称呼与开篇：问候对方安好 + 直接说写信目的（分享近期的成长或一本书）',
          '主体段：用 Although 写虽然起初不易，但理解底层逻辑带来了改变，结尾插 1 句 4～6 词短句',
          '收尾与落款：用 I would love to... 表达期待回信 + Warmly 落款',
        ],
        starterHint: 'Dear ...,\n\nI hope this letter finds you well. I am writing to...',
      },
    ],
  },

  {
    id: 'm11-reading-english-books',
    number: 11,
    stage: 3,
    stageLabel: '30天实战：写信与读英文书',
    dayRange: 'Day 24–30',
    masterMethod: 'Paul Nation 高频覆盖 + 剥洋葱精读法',
    title: '30 天看懂英文原版书：如何不再逐字翻译？',
    subtitle: '3,000 核心词覆盖原版书 90% 词次，用「意群顺读法」摆脱中文回译卡顿',
    minutes: 10,
    scene: 'forest-path',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 2 · 读懂英文书的数学与认知真相',
        title: '为什么背了单词还是读不快？因为你在「倒序翻译」，而不是「顺流切意群」',
        masterRef: 'Paul Nation 词汇覆盖率 + 顺流意群阅读',
        coreWhy:
          '语言学家 Paul Nation 统计发现：英语高频前 3,000 词家族覆盖了现代英文小说和通俗书 **88%–90%** 的文本词次（你坚持每天 100 词，第 30 天正好抵达这个临界点！）。读懂原版书只差最后一步——停止把英文倒序翻成中文：',
        keyPoints: [
          {
            head: '1. 顺流切意群（Chunk Reading），绝不回头倒译',
            body: '读 "He walked out of the silent house / into the cold rain / that smelled of autumn leaves." 时，不要等读完再从后往前翻成「他走出充满秋叶气味的冷雨中的寂静房子」。顺着镜头一帧一帧看画面：他走出寂静屋子 → 走进冷雨 → 雨里带着秋叶气息！',
          },
          {
            head: '2. 遇到 10% 生词的三步处理法则（不打断心流）',
            body: '① 先用一阶学的「词根前缀 + 语境词性」猜出大概色彩（褒/贬/动作方向）；\n② 只要不影响理解主干情节，直接跳过继续读，整章读完再回查；\n③ 在本软件「读写 → 文学与精读」里，先精读带主干解剖的经典段落，再过渡到整本原版书（推荐第 30 天首读：*The Little Prince* → *Animal Farm* → *The Old Man and the Sea*）。',
          },
        ],
      },
      {
        type: 'rule-deduce',
        label: '原版书顺读实战 2 / 2 · 不查词也能读透文学句',
        title: '实战演练：用「主干 + 词根 + 顺流画面」拆解梭罗《瓦尔登湖》名句',
        insight: '下面这句出自 19 世纪美国文学经典《瓦尔登湖》，哪怕有陌生词，用你的底层功力照样一眼读透！',
        items: [
          {
            question: '精读名句："I went to the woods because I wished to live deliberately, to front only the essential facts of life." —— 主干与核心意图是什么？',
            hint: '先抓 because 前后的核心主干，再看词根 liber(秤/权衡) → deliberately',
            speakPrompt: 'I went to the woods because I wished to live deliberately, to front only the essential facts of life.',
            options: [
              {
                text: '主干：我去林中，因为我希望清醒审慎地生活（deliberately），只直面人生最本质的事实（essential facts）',
                why: '你已经真正读懂《瓦尔登湖》最著名的一句原文了！注意 front 在这里作动词「直面」，essential 来自拉丁语 esse(存在本质) → 本质的！',
                correct: true,
              },
              {
                text: '我去树林是因为我想在屋子前面盖房子',
                why: '这里 front 是动词「面对/直面」，不是名词「前面」。',
                correct: false,
              },
            ],
          },
        ],
      },
    ],
  },

  // ==========================================================
  // STAGE 4 (Day 31-90): 90天冲刺专八（TEM-8）
  // ==========================================================
  {
    id: 'm12-subjunctive-inversion',
    number: 12,
    stage: 4,
    stageLabel: '90天冲刺专八（TEM-8）',
    dayRange: 'Day 31–60',
    masterMethod: '专八高阶句法 · 心理距离与焦点前置',
    title: '虚拟语气与倒装的底层心理机制：为什么时态要倒退？',
    subtitle: '专八阅读与写作必考的「虚拟 / 倒装 / 强调」，背后只有 1 条极其优美的认知心理规律',
    minutes: 10,
    scene: 'bridge-space',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 2 · 一招彻底终结虚拟语气噩梦',
        title: '英语把「时间距离」借用来表达「心理真实度距离」',
        masterRef: '认知语言学 × 旋元佑高阶句法',
        coreWhy:
          '为什么「如果我是你（现在的事）」英语偏要写成 If I were you（过去式）？为什么「如果当初我知道（过去的事）」要写成 If I had known（过去完成式）？根本不是反人类，而是英语用「往后退一格时间」向听众发信号：这件事离现实很远（非真实/假设/委婉）！',
        crossDomainLink:
          '这正是「总律四 · 距离隐喻律」的终极汇合：空间远近（at/on/in）→ 时间退一格（did）→ 书信礼貌退一步（Could/Would you...）→ 虚拟真实度退一步（If I were / had done）——全都是同一把距离标尺！',
        comparison: {
          leftTitle: '现实距离（离事实多远？）',
          rightTitle: '动词形态信号（退一格定律）',
          rows: [
            ['与现在事实相反（假如我现在是鸟）', '退一格用过去式：If I were a bird, I would fly.'],
            ['与过去事实相反（假如当初早点学）', '从过去再退一格用 had done：If I had started earlier, I would have...'],
            ['虚拟倒装（专八高频书面雅致体）', '省掉 if，把 Were / Had / Should 提前：Had I known...'],
          ],
        },
        keyPoints: [
          {
            head: '否定副词倒装（Never / Rarely / Not only）的底层逻辑',
            body: '英文平时先主角后背景；当你把强烈的否定词（Never / Seldom / Not only）强行拉到句首「引爆情绪焦点」时，必须用「助动词提前（类似疑问语序）」来维持句法平衡：Never have I seen such clarity!',
            example: 'Not only does reading expand vocabulary, but it also reshapes how we think.',
            speak: 'Not only does reading expand vocabulary, but it also reshapes how we think.',
          },
        ],
      },
      {
        type: 'rule-deduce',
        label: '专八高阶实战 2 / 2 · 推导高阶句式',
        title: '一眼看穿专八文章里的虚拟倒装与强调结构',
        insight: '专八和《经济学人》极爱用 Had / Were 省略 if 的倒装，看懂原理立刻不慌。',
        items: [
          {
            question: '专八真题风格句："Had he persisted for another month, the outcome would have been entirely different." 怎么一眼看懂？',
            hint: 'Had he persisted = If he had persisted（省略 if 的倒装）',
            speakPrompt: 'Had he persisted for another month, the outcome would have been entirely different.',
            options: [
              {
                text: '这是省略了 if 的过去虚拟倒装：「倘若他当时再坚持一个月，结果本会截然不同」',
                why: '完全通透！因为 had done 从过去再退一格，标明「事实是他没坚持，我们在假设相反的过去」。',
                correct: true,
              },
              {
                text: '这是一个一般疑问句，问「他有没有再坚持一个月？」',
                why: '句尾是句号且后半句有 would have been，这是典型的书面虚拟倒装条件句。',
                correct: false,
              },
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'm13-translation-thinking',
    number: 13,
    stage: 4,
    stageLabel: '90天冲刺专八（TEM-8）',
    dayRange: 'Day 61–90',
    masterMethod: '钱歌川 & 思果《翻译研究》· 中英思维转换',
    title: '彻底破除「翻译腔」：中英互译四大底层转换律',
    subtitle: '为什么中国人写英文显得幼稚、把英文翻成中文显得拗口？看透动静与主客转换',
    minutes: 10,
    scene: 'arrow-essay',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 2 · 钱歌川与思果的终极洞察',
        title: '中文是「动态竹节流」，英文是「静态树状架构」',
        masterRef: '钱歌川《翻译的技巧》× 思果《翻译研究》',
        coreWhy:
          '专八翻译和高级议论文的真正分水岭不是生僻词，而是思维转换：中文喜欢一连串具体动词（动态）且爱用人做主语；英文书面语喜欢把次要动作压成「抽象名词 / 介词短语」（静态），让无生命概念做主语！',
        comparison: {
          leftTitle: '中文动态直译（中式味浓）',
          rightTitle: '母语静态/无灵主语架构（专八高分）',
          rows: [
            ['因为你很细心，所以我很安心。', 'Your carefulness puts my mind at ease.（名词化+无灵主语）'],
            ['我一看到老照片就想起童年。', 'The sight of the old photo brought back my childhood.'],
            ['大家越来越重视心理健康。', 'Mental health has gained growing attention.（被动/客体作主语）'],
            ['他虽然很累，但还是写完了信。', 'Despite his exhaustion, he finished the letter.（介词短语压缩从句）'],
          ],
        },
        keyPoints: [
          {
            head: '思果的双向忠告：写英文要「名介化立骨架」，译中文要「拆长句还动词」',
            body: '写英文高级文章时，学会用 Despite / Beyond / Amid + 名词短语替代冗长从句；反过来把英文名著译成中文时，绝不能照搬「一个被我昨天读过的有着深刻意义的段落」，而要拆成利落的中文短动词句！',
          },
        ],
      },
      {
        type: 'rule-deduce',
        label: '专八译写升级 2 / 2 · 质感跃迁',
        title: '把中式直译升级成地道专八/母语书面句',
        insight: '选出更符合英语「无灵主语 + 名词化精炼」的高级表达。',
        items: [
          {
            question: '中文：「一夜的大雪让整座城市彻底安静了下来。」哪种译法最具英文母语与文学高级感？',
            hint: '试试让「大雪」或「一夜之雪」直接驱动精准动词',
            speakPrompt: 'An overnight snowfall hushed the entire city into stillness.',
            options: [
              {
                text: 'An overnight snowfall hushed the entire city into stillness.',
                why: '绝妙！无灵主语 An overnight snowfall + 动词化 hushed（悄然抚静）+ 介词落点 into stillness，10 个词抵得上平庸写法 25 个词！',
                correct: true,
              },
              {
                text: 'Because it snowed heavily for one night, the whole city became very very quiet.',
                why: '语法没错，但句型松散、very very 重复，停留在初级水平。',
                correct: false,
              },
            ],
          },
        ],
      },
    ],
  },

  // ==========================================================
  // STAGE 5 (Day 91-180): 半年母语级跨越 · 中英文学底层美学
  // ==========================================================
  {
    id: 'm14-building-vs-ink',
    number: 14,
    stage: 5,
    stageLabel: '180天母语级与文学美学',
    dayRange: 'Day 91–135',
    masterMethod: '余光中 / 思果 · 中英文学底层美学对照',
    title: '建筑 vs 水墨：为什么英文文学和中文文学美得截然不同？',
    subtitle: '深度对比「形合哥特建筑美」与「意合水墨留白美」，真正读懂英文名著好在哪里',
    minutes: 12,
    scene: 'river-prose',
    steps: [
      {
        type: 'principle',
        label: '底层美学 1 / 2 · 两种文明的语言哲学',
        title: '英文文学美在「严密建筑与逻辑张力」，中文文学美在「意象留白与气韵留声」',
        masterRef: '余光中《论中文的常态与变态》× 比较诗学',
        coreWhy:
          '很多中国读者读英文原版文学觉得「啰嗦、代词太多、不如唐诗凝练」，那是因为我们在用「水墨画尺子」去量「交响乐与大教堂」。真正欣赏英文文学，必须换上它的审美眼睛：',
        comparison: {
          leftTitle: '中文文学之美（意合 · 水墨留白）',
          rightTitle: '英文文学之美（形合 · 建筑交响）',
          rows: [
            ['无主语留白：「松下问童子，言师采药去」谁问谁答全靠神会', '精密主客定位：每个 I / he / which 像钢梁把意识流牢牢架起'],
            ['意象并置：「枯藤老树昏鸦」零动词直接拼出画面', '动词与圆周句悬念（Periodic Sentence）：层层铺垫从句，句尾最后一个词轰然落锤'],
            ['平仄声调与字数对仗（方块字音乐性）', '重音节拍心跳（轻—重交替）+ 头韵（Alliteration）+ 辅音质感'],
            ['借景抒情、含蓄朦胧、物我合一', '理性剖析、克制反讽（Understatement）、感官细节显微镜'],
          ],
        },
        keyPoints: [
          {
            head: '感受一下英语独有的「圆周悬念句（Periodic Sentence）」建筑美',
            body: '读狄更斯《双城记》开篇：\n"It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness..."\n中文觉得重复 it was 累赘，但在英语里，正是这排山倒海的平行句架（Parallelism）与重音浪潮，造出了一种交响乐定音鼓般的史诗压迫感！',
            speak: 'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness.',
          },
          {
            head: '为什么余光中说「唐诗翻成英文就败了诗意，英文名诗翻成中文也丢了灵魂」？',
            body: '「床前明月光」一旦按英文形合补上 "Before my bed there is bright moonlight"，私密空灵就被代词和 there is 填死了；反之弗罗斯特名句 "The woods are lovely, dark and deep" 里 w-l-d-d 的柔沉辅音共鸣与抑扬格心跳，译成「树林可爱、幽暗而深邃」后，声音里的催眠感与死亡诱惑就彻底消失了！',
            speak: 'The woods are lovely, dark and deep, but I have promises to keep.',
          },
        ],
      },
      {
        type: 'rule-deduce',
        label: '美学鉴赏 2 / 2 · 读出原著里的隐秘之美',
        title: '判断下面这段英文名句究竟美在哪个底层维度？',
        insight: '带着「建筑结构 + 声音质感 + 动词精度」三把尺子去品读。',
        items: [
          {
            question: '海明威《老人与海》名句："A man can be destroyed but not defeated." 为什么这 8 个简单词成为世界文学经典？',
            hint: '听声音（destroyed / defeated 的头韵 d 与尾音 -ed）+ 看动词精准辨析',
            speakPrompt: 'A man can be destroyed but not defeated.',
            options: [
              {
                text: '头韵（destroyed / defeated 双 d 爆破铿锵对抗）+ 极致语义切割（destroy 是肉体毁灭，defeat 是意志屈服），零废词却如大理石雕塑般坚硬！',
                why: '太精妙了！这就是英文「冰山克制美学」的巅峰——不靠华丽生僻词，而靠两个拉丁词根的精确语义刀锋与辅音爆破力立住永恒。',
                correct: true,
              },
              {
                text: '因为它用了极其复杂的三层定语从句',
                why: '恰恰相反，海明威以极简短句、精准动词和头韵力量见长。',
                correct: false,
              },
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'm15-poetry-music-craft',
    number: 15,
    stage: 5,
    stageLabel: '180天母语级与文学美学',
    dayRange: 'Day 136–180',
    masterMethod: '莎士比亚格律 × 富兰克林仿写 × 自由诗文',
    title: '听见英文诗的心跳，写出你的母语级散文与英文诗',
    subtitle: '把 180 天学过的音节、重音、词源、形合架构与美学全部汇流成你自己的英文声音',
    minutes: 12,
    scene: 'moon-haiku',
    steps: [
      {
        type: 'principle',
        label: '底层原理 1 / 2 · 英文诗如何靠声音直击人心',
        title: '抑扬格心跳（Iambic Pentameter）+ 头韵 + 意象克制',
        masterRef: '英美诗学格律与现代散文节奏',
        coreWhy:
          '为什么第一阶我们就死磕「音节与重音」？因为英语文学的最高峰——诗歌与高级散文——就是用轻重音节编织的乐曲！',
        keyPoints: [
          {
            head: '1. 抑扬格五音步（轻—重 × 5）：人类静息心跳的节拍',
            body: '莎士比亚十四行诗第 18 首开篇："Shall I compare thee to a summer’s day?"（重音依次落在 I · -pare · to · sum- · day）——5 次轻重起伏，共 10 个音节。读出口时不需要刻意押腔，顺着单词自然重音就会浮现平稳如心跳的庄重乐感。',
            speak: 'Shall I compare thee to a summer’s day? Thou art more lovely and more temperate.',
          },
          {
            head: '2. 声音的隐形粘合剂：头韵（Alliteration）与元音谐音（Assonance）',
            body: '英文诗不仅押句尾韵，更在句中埋下辅音与元音呼应：如 "Silent silver shadows sleep"（满句 s/sh 轻擦音，听声音就像深夜风吹树叶！）。',
            speak: 'Silent silver shadows sleep across the snow.',
          },
          {
            head: '3. 下一步：前往「读写 → 文学与精读」深读 5 篇原著解剖',
            body: '那里为你准备了海明威、奥威尔、弗罗斯特（对照贾岛唐诗）、莎士比亚十四行诗逐句「主干手术 + 美学解析」，随时点句听音、对照赏析。',
          },
        ],
      },
      {
        type: 'guided-write',
        label: '母语创作 2 / 2 · 写一首有声音质感的英文诗',
        title: '结合音节节拍与押韵，写下你的英文诗（离线实时测节拍）',
        insight: '离线格律引擎会实时标出你每行的音节数和轻重心跳，写完自动收入本地作品集。',
        mode: 'poem',
        modelTitle: '冬夜书案（ABAB 四行小诗范例）',
        modelText:
          'The winter rain begins to fall,\nSoft shadows gather by the door;\nA quiet lamp illuminates the wall,\nAnd words grow clearer than before.',
        modelZh:
          '冬雨开始轻轻飘落，\n柔影在门畔悄然聚拢；\n一盏静灯点亮素墙，\n字句比从前更加澄明。',
        architectureNotes: [
          'ABAB 精准押韵：fall / wall（/ɔːl/）与 door / before（/ɔːr/）',
          '轻重交替起伏（The winter rain begins to fall，重音落在 win- · rain · -gins · fall）自然流淌',
          '拉丁词 illuminates（来自词根 lum 光）与古英语简单词 fall/wall/door 混搭，既有朴素画面又有光华质感！',
        ],
        cuesZh: [
          '可以写 3 行 5-7-5 俳句，或 4 行 ABAB 押韵小诗',
          '试着刻意藏入 1 组头韵（如 soft shadows / silver snow）并用具体动作动词代替 very',
        ],
        starterHint: 'The winter rain begins to fall,\nSoft shadows...',
      },
    ],
  },
]
