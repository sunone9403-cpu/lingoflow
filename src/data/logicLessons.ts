import type { LogicLesson } from '../types'

export const LOGIC_LESSONS: LogicLesson[] = [
  {
    id: 'lg-01-skeleton',
    step: 1,
    title: '第一铁律：英语永远「先抛结论，再补细节」',
    subtitle: '为什么你一开口就卡壳？因为中文先铺垫，英文先亮底牌',
    coreInsight: '中文像剥洋葱（时间、地点、原因全铺在前面，最后才说干了什么）；英语像搭乐高（**主语 + 动作 + 对象** 先砸出去，地点、方式、时间全按顺序挂在屁股后面！）。',
    cnVsEn: [
      {
        cnThinking: '我昨天晚上在窗边安静地读了一本好书。',
        wrongLiteral: 'I yesterday night by the window quietly read a good book.',
        nativeWay: 'I read a great book quietly by the window last night.',
        why: '先亮骨架「I read a great book」，再顺手往后挂：怎么读（quietly）→ 在哪读（by the window）→ 什么时候（last night）。',
      },
      {
        cnThinking: '因为下雨，我们今天取消了散步。',
        wrongLiteral: 'Because it rained, so we canceled the walk today.',
        nativeWay: 'We called off our walk today because of the rain.',
        why: '先给结果「We called off our walk」，再挂原因；而且 because 和 so 绝不同时用。',
      },
    ],
    interactiveType: 'none',
    keyPatterns: [
      {
        formula: '谁 (Subject) + 动作 (Verb) + 对象 (Object) + 方式/地点/时间',
        meaning: '英语 90% 句子的黄金语序（方式 → 地点 → 时间，小细节往大范围排）',
        example: 'She wrote a quiet poem at the café this morning.',
        exampleZh: '她今天早上在咖啡馆写了一首安静的诗。',
        breakdown: '[She wrote a quiet poem]（主干）+ [at the café]（地点）+ [this morning]（时间）',
      },
    ],
    practiceSentences: [
      {
        cnPrompt: '我昨晚在桌边写了一封短笺。',
        hint: '先说「我写了一封短笺」，再挂「在桌边」，最后「昨晚」',
        chunks: ['I wrote', 'a short note', 'at my desk', 'last night.'],
        answer: 'I wrote a short note at my desk last night.',
        logicNote: '骨架 I wrote a short note 打头阵，地点在前、时间压尾。',
      },
      {
        cnPrompt: '雨轻柔地落在安静的街道上。',
        hint: '主干「雨落下」→ 方式「轻柔地」→ 地点「在安静街道上」',
        chunks: ['The rain', 'fell', 'softly', 'on the quiet street.'],
        answer: 'The rain fell softly on the quiet street.',
        logicNote: '主干 The rain fell 极简有力，画面修饰自然往后流淌。',
      },
    ],
  },
  {
    id: 'lg-02-five-frames',
    step: 2,
    title: '动词就是心脏：万千英文句逃不出这 5 个底座',
    subtitle: '一句英文有且只有一颗「核心动词心脏」',
    coreInsight: '中文可以把一堆动词连着写（“我开门进去坐下喝茶”），但英文像严密机械：**一个单句只能有一颗主谓语动词**！其他动作要么用 and 并列，要么变成 to do / doing 退居二线。',
    cnVsEn: [
      {
        cnThinking: '我喜欢每天早上听音乐。',
        wrongLiteral: 'I like listen to music every morning.',
        nativeWay: 'I love listening to music every morning.',
        why: 'like/love 已经占了“动词心脏”位置，后面的 listen 必须变形为 listening（动名词）或 to listen。',
      },
      {
        cnThinking: '这个房间很安静。',
        wrongLiteral: 'This room very quiet.',
        nativeWay: 'This room feels so quiet. / This room is quiet.',
        why: '英文句子绝对不能没有动词！状态类句子必须放一颗系动词（is / feels / seems / becomes）当心脏。',
      },
    ],
    interactiveType: 'none',
    keyPatterns: [
      { formula: '① 谁 + 动作（不需对象）', meaning: '自足画面', example: 'Morning arrived.', exampleZh: '清晨来了。', breakdown: '最极简有力的文学短句底座' },
      { formula: '② 谁 + 是/感觉/变得 + 状态', meaning: '描绘气质与状态（系动词）', example: 'The air feels crisp.', exampleZh: '空气感觉清冽。', breakdown: '把呆板的 is 换成 feels / sounds / looks / grows，瞬间像母语作家！' },
      { formula: '③ 谁 + 动作 + 对象', meaning: '施加影响', example: 'Words shape thought.', exampleZh: '语言塑造思维。', breakdown: '最常见的主动句，动词精准就能省掉一堆废话' },
      { formula: '④ 谁 + 给/教/告诉 + 某人 + 某物', meaning: '传递动作', example: 'Silence gave me clarity.', exampleZh: '寂静给了我清明。', breakdown: '英文极爱用抽象名词当主语（无灵主语），特别高级！' },
      { formula: '⑤ 谁 + 让/使 + 对象 + 变成某状态', meaning: '因果变化', example: 'Music keeps my mind calm.', exampleZh: '音乐让我的心保持平静。', breakdown: 'keep / make / leave + 宾语 + 形容词，母语高频核心句型' },
    ],
    practiceSentences: [
      {
        cnPrompt: '柔和的灯光让房间感觉很温暖。',
        hint: '用第 5 种底座：Soft light + makes + the room + feel warm.',
        chunks: ['Soft light', 'makes', 'the room', 'feel warm.'],
        answer: 'Soft light makes the room feel warm.',
        logicNote: '用无灵主语 Soft light + makes...feel，地道自然！',
      },
    ],
  },
  {
    id: 'lg-03-tense-grid',
    step: 3,
    title: '时间 × 状态九宫格：10 分钟彻底悟透英语时态',
    subtitle: '英语没有 16 个零散时态，只有「3 个时间 × 4 种视角」',
    coreInsight: '中文靠「了、着、过、正在、将要」表达时间，动词本身不变；英语则把**时间轴（过去 / 现在 / 将来）**和**观察视角（常态事实 / 正在进行 / 已经完成且有影响 / 一直持续到现在）**直接揉进动词形态里。',
    cnVsEn: [
      {
        cnThinking: '我已经学了三个月英语了（而且现在还在学）。',
        wrongLiteral: 'I learned English for three months.',
        nativeWay: 'I have been learning English for three months.',
        why: 'learned 只表示“过去做完翻篇了”；have been learning 像一条发光的绳子，把“三个月前开始”一直牵到了“此时此刻”。',
      },
      {
        cnThinking: '我每天都读一页诗（这是习惯，不是此刻正在做）。',
        wrongLiteral: 'I am reading a page of poetry every day.',
        nativeWay: 'I read a page of poetry every day.',
        why: '一般现在时其实叫「常态时」——用来表达习惯、规律和永恒真理。',
      },
    ],
    interactiveType: 'tense-grid',
    keyPatterns: [
      { formula: '一般态（Simple）= 常态/事实/已翻篇的点', meaning: '像一张静态照片', example: 'I write every night.', exampleZh: '我每晚都写点东西。', breakdown: '强调规律或一个完整的事实点' },
      { formula: '进行态（be + doing）= 正在发生的动态镜头', meaning: '像一段播放中的视频', example: 'The sky is turning gold.', exampleZh: '天空正在变成金色。', breakdown: '强调“此刻正在变化、还没结束”的画面感' },
      { formula: '完成态（have + done）= 过去动作留到现在的「结果/资产」', meaning: '手里握着的结果', example: 'I have read that poem twice.', exampleZh: '那首诗我已经读过两遍了（所以我现在熟悉它）。', breakdown: '只要你想强调“到现在为止的积累或影响”，就用 have + done！' },
    ],
    practiceSentences: [
      {
        cnPrompt: '雨已经下了一个小时了（现在还在下）。',
        hint: '过去开始一直持续到现在 → has been raining',
        chunks: ['It', 'has been raining', 'for an hour.'],
        answer: 'It has been raining for an hour.',
        logicNote: 'have/has been + doing 是母语者表达「从过去持续到现在」最自然的武器。',
      },
    ],
  },
  {
    id: 'lg-04-prepositions',
    step: 4,
    title: '介词的空间魔法：用物理画面告别死记硬背',
    subtitle: '为什么是 on Monday、in May、at noon？全是几何直觉！',
    coreInsight: '英语介词本质全是**三维空间几何**：`in` 是立体的容器盒子，`on` 是紧贴的表面/平面，`at` 是精准的坐标点，`through` 是从内部穿过去，`over` 是凌空弧线跨越。所有抽象用法都是空间画面的隐喻延伸！',
    cnVsEn: [
      {
        cnThinking: '在星期一的早晨八点，我在公园里。',
        wrongLiteral: 'In Monday morning, in 8 o’clock, I am on the park.',
        nativeWay: 'At eight on Monday morning, I am in the park.',
        why: '8 点是精准时间点（at）；星期一是日历上的一张表面卡片（on）；公园是包围你的大空间容器（in）。',
      },
    ],
    interactiveType: 'preposition-space',
    keyPatterns: [
      { formula: 'IN = 立体包裹（大空间/月季年/情绪状态）', meaning: '被包在里面', example: 'in silence / in autumn / in a quiet mood', exampleZh: '在寂静之中 / 在秋天 / 处于安静心境里', breakdown: '情绪、语言、季节都像把你包裹住的空气 → 全用 in' },
      { formula: 'ON = 紧贴表面（墙面/某一天/持续依靠）', meaning: '贴在上面/压在上面', example: 'on the surface / on Sunday / rely on', exampleZh: '在表面上 / 在周日 / 依靠', breakdown: '“依靠” rely on 就是把重量压在某个支撑面上！' },
      { formula: 'AT = 精准坐标点（时刻/小地点/瞄准目标）', meaning: '激光瞄准一个点', example: 'at dusk / look at / smile at', exampleZh: '在黄昏那一刻 / 看向 / 对…微笑', breakdown: '瞄准目标的眼神或动作都用 at' },
      { formula: 'THROUGH / BY / WITH', meaning: '穿透内部 / 凭借路径与贴近 / 携带工具', example: 'learn through reading / by heart / write with calm', exampleZh: '通过阅读（从头到尾沉浸穿过）学习 / 凭记忆背诵 / 带着平静书写', breakdown: '理解画面后，写散文和诗歌挑介词立刻准得惊人！' },
    ],
    practiceSentences: [
      {
        cnPrompt: '我们通过反复朗读真正理解了这句话。',
        hint: '沉浸穿过某个过程 → through',
        chunks: ['We truly', 'understood the line', 'through', 'reading it aloud.'],
        answer: 'We truly understood the line through reading it aloud.',
        logicNote: 'through 带有“从头到尾亲身穿过这段体验”的质感，比死板的 by 更有画面。',
      },
    ],
  },
  {
    id: 'lg-05-articles',
    step: 5,
    title: '冠词直觉（a / an / the）：母语者大脑里的「聚光灯」',
    subtitle: '中文没有冠词，所以这是跨进母语级最关键的分水岭',
    coreInsight: '把说话想成舞台：**`a / an`** 是随手从幕后拿出一件新道具（「某一个，听众还不认识」）；**`the`** 是啪一声打上聚光灯（「你我都心知肚明的那一个！」）；**复数/不可数裸奔** 则是谈论「这一类事物的整体概念」。',
    cnVsEn: [
      {
        cnThinking: '我喜欢音乐，昨晚我听了一首很美的歌，那首歌让我很放松。',
        wrongLiteral: 'I like the music. Last night I heard song. Song made me relaxed.',
        nativeWay: 'I love music. Last night I heard a lovely song, and the song calmed me down.',
        why: 'music（泛指一切音乐 → 不加冠词）→ a lovely song（首次登场的新歌 → a）→ the song（聚光灯锁定刚才那首 → the）！',
      },
    ],
    interactiveType: 'none',
    keyPatterns: [
      { formula: '零冠词（裸词/复数）= 泛指概念整体', meaning: '谈论宇宙万物类别', example: 'Time heals wounds. / Books open doors.', exampleZh: '时间抚平伤痛。/ 书籍打开大门。', breakdown: '抽象概念与泛指复数绝不随便加 the' },
      { formula: 'a / an = 初次亮相、随便哪一个', meaning: '按「发音」选 a(辅音音) / an(元音音)', example: 'a quiet hour → an hour / a university', exampleZh: '一个安静小时 / 一所大学', breakdown: 'hour 的 h 静音发 /aʊ/ 用 an；university 发 /juː/ 用 a' },
      { formula: 'the = 双方共享的唯一指向', meaning: '前文提过 / 世上唯一 / 后置限定了范围', example: 'the silence after rain', exampleZh: '雨后的那份寂静', breakdown: '只要后面挂了限定（after rain），就变成特指，自然打上聚光灯 the！' },
    ],
    practiceSentences: [
      {
        cnPrompt: '清晨的光照亮了书桌上的那本书。',
        hint: '“清晨的光”泛指或特指均可；“书桌上的那本书”被限定了 → the book on the desk',
        chunks: ['Morning light', 'fell on', 'the book', 'on the desk.'],
        answer: 'Morning light fell on the book on the desk.',
        logicNote: 'book 后面挂了 on the desk 限定，立刻变成双方锁定的 the book。',
      },
    ],
  },
  {
    id: 'lg-06-lego-modifiers',
    step: 6,
    title: '长难句解剖刀：乐高式「后置修饰」展开术',
    subtitle: '3 个词怎么一步步优雅地长成 20 词的母语高级长句？',
    coreInsight: '中文把所有修饰语全压在名词前面（「那个昨天晚上在雨中独自坐在咖啡馆窗边读诗的女孩」）；英文头轻脚重，超过 2 个词的修饰语**全部优雅地往名词后面挂**！读长句时先抓前 3 个词的主干，再像剥挂件一样顺着往后读，完全不用倒着翻译！',
    cnVsEn: [
      {
        cnThinking: '我买了一本能帮我理解英语底层逻辑的书。',
        wrongLiteral: 'I bought a can-help-me-understand-English-logic book.',
        nativeWay: 'I bought a book that helps me grasp the deep logic of English.',
        why: '先落锚「I bought a book」，再顺手挂上 that 解释它是一本什么样的书。',
      },
    ],
    interactiveType: 'lego-expander',
    keyPatterns: [
      { formula: '名词 + 介词短语（画面定位）', meaning: '最轻量后置挂件', example: 'a lantern in the mist', exampleZh: '薄雾中的一盏灯笼', breakdown: '写诗与散文最干净的高级画面结构' },
      { formula: '名词 + doing / done（动作画面）', meaning: '比从句更利落', example: 'leaves drifting across the yard', exampleZh: '飘过庭院的落叶', breakdown: '主动正在飘用 drifting；被动被吹落用 blown' },
      { formula: '名词 + that / who / where 从句', meaning: '挂载完整故事', example: 'the rhythm that brings a sentence to life', exampleZh: '让一句话活起来的节奏', breakdown: '像顺流而下的河，顺着读就懂，大脑不需要倒序重组！' },
    ],
    practiceSentences: [
      {
        cnPrompt: '一首用简单词汇写成的诗也能打动人心。',
        hint: '主干 A poem can touch the heart，在 poem 后面挂 written in simple words',
        chunks: ['A poem', 'written in simple words', 'can still', 'move the heart.'],
        answer: 'A poem written in simple words can still move the heart.',
        logicNote: '主语 A poem 后挂过去分词短语 written in simple words，地道凝练！',
      },
    ],
  },
  {
    id: 'lg-07-clauses-slots',
    step: 7,
    title: '从句极简论：把一整句话塞进一个「词位」',
    subtitle: '别被名词性/定语/状语从句吓到，本质只是「盒子套盒子」',
    coreInsight: '英语的高级表达能力，来自**递归嵌套**：任何一个本来放单词的位置（主语槽、宾语槽、形容词槽），只要戴上一顶引导词帽子（what / that / whether / how / why / when），就能把**一整句话**稳稳塞进去！',
    cnVsEn: [
      {
        cnThinking: '最打动我的是他说话时的平静。',
        wrongLiteral: 'Most touched me is he spoke calmly.',
        nativeWay: 'What moved me most was the calm in his voice.',
        why: '用 What moved me most 整个打包成主语盒子，这是母语者写文章和演讲极具感染力的王牌开场！',
      },
    ],
    interactiveType: 'none',
    keyPatterns: [
      { formula: 'What + 句子 = 「……的那件事/东西」', meaning: '极高格调的主语/宾语打包器', example: 'What matters is steady rhythm, not speed.', exampleZh: '真正重要的是稳健的节奏，而非速度。', breakdown: '写观点文章必备的强调结构' },
      { formula: 'how / why / whether + 正常语序（不倒装！）', meaning: '把问题塞进陈述句里', example: 'I finally see why English puts the core first.', exampleZh: '我终于明白英语为什么把核心放前面了。', breakdown: '记住：一旦塞进大句子里，就恢复正常陈述语序（why English puts，不是 why does English put）' },
    ],
    practiceSentences: [
      {
        cnPrompt: '真正让文字难忘的，是清晰的画面感。',
        hint: '用 What makes writing memorable is ...',
        chunks: ['What makes writing memorable', 'is', 'a clear', 'mental image.'],
        answer: 'What makes writing memorable is a clear mental image.',
        logicNote: 'What 从句做主语，瞬间把普通句子提升到原生散文水准！',
      },
    ],
  },
  {
    id: 'lg-08-nonfinite',
    step: 8,
    title: '非谓语三剑客：to do / doing / done 的画面密码',
    subtitle: '一句话只能有一颗动词心脏，其余动作全靠这三种化身',
    coreInsight: '不要死背“不定式/动名词/过去分词”三个冰冷名词，只记三个核心画面：**`to do` = 指向未来的箭头（目的/打算）**；**`doing` = 正在进行的流水（主动/体验过程）**；**`done` = 尘埃落定的印章（被动/已完成状态）**！',
    cnVsEn: [
      {
        cnThinking: '我停下来喘口气（目的） vs 我停止了焦虑（正在做的事）。',
        wrongLiteral: 'I stopped breathing / I stopped to worry（意思完全反了！）',
        nativeWay: 'I stopped to catch my breath. / I stopped worrying.',
        why: 'stop to do（停下脚步“为了去”做下一件事，指向未来箭头）；stop doing（把正在进行的流水动作停掉）。',
      },
    ],
    interactiveType: 'none',
    keyPatterns: [
      { formula: 'to do = 箭头 → 目的、方向、还没做', meaning: '为了… / 打算去…', example: 'I read aloud to train my ear.', exampleZh: '我出声朗读，是为了训练耳朵。', breakdown: 'to 就像一根指向目标的箭头' },
      { formula: 'doing = 流水 ~ 正在、主动、当成一件事', meaning: '做这件事本身 / 伴随画面', example: 'Walking in the rain clears my mind.', exampleZh: '在雨中散步让我头脑清醒。', breakdown: 'Walking 既保留动作流动感，又稳稳当了主语' },
      { formula: 'done = 印章 ✓ 被动、结果、已沉淀的状态', meaning: '被…的 / 感到…的', example: 'Spoken softly, the words felt warmer.', exampleZh: '轻声说出来时，这些词显得更温暖。', breakdown: '母语高级写作精髓：用分词短语开句，极其凝练优雅！' },
    ],
    practiceSentences: [
      {
        cnPrompt: '每天写几行英文让我越来越自在。',
        hint: '把“每天写几行英文”用 doing 变成主语：Writing a few lines each day...',
        chunks: ['Writing a few lines', 'each day', 'makes me', 'feel at ease.'],
        answer: 'Writing a few lines each day makes me feel at ease.',
        logicNote: 'Writing... 动名词做主语 + makes me feel at ease，完全是母语自然句式。',
      },
    ],
  },
  {
    id: 'lg-09-modals',
    step: 9,
    title: '情态动词温度计：听懂母语者的礼貌、分寸与弦外之音',
    subtitle: 'must / should / would / could / might 的情绪刻度',
    coreInsight: '中文靠语气词（「吧、呢、嘛、恐怕」）表达委婉和把握度；英语全靠**情态动词**调节“温度和确定度”。学会用 `could`、`would`、`might`，你的英语立刻从生硬指令变成温润得体的母语交流！',
    cnVsEn: [
      {
        cnThinking: '你能帮我看看这段话吗？（礼貌商量）',
        wrongLiteral: 'Can you help me see this paragraph?',
        nativeWay: 'Could you take a quick look at this paragraph?',
        why: 'could 不是 can 的过去时，而是「后退半步留出礼貌空间」的社交温度计；看一眼用 take a look 更地道。',
      },
    ],
    interactiveType: 'modal-meter',
    keyPatterns: [
      { formula: '确定度刻度：must (95%) > should (75%) > may (50%) > might / could (30%)', meaning: '推测事实的把握程度', example: 'That must feel liberating. / It might take time.', exampleZh: '那一定感觉很畅快。/ 这可能需要些时间。', breakdown: 'must 用于推测极其高频，展现共情力' },
      { formula: 'would = 假设的柔光镜', meaning: '委婉表达意愿或想象情景', example: 'I would rather write slowly and clearly.', exampleZh: '我宁愿写得慢一点、清晰一点。', breakdown: 'would 比 will 柔和一档，是母语文章与谈话最常用的润滑剂' },
    ],
    practiceSentences: [
      {
        cnPrompt: '这可能需要一点耐心，但会很值得。',
        hint: '用 might（温和推测）和 will be worth it',
        chunks: ['It might take', 'a little patience,', 'but it will be', 'well worth it.'],
        answer: 'It might take a little patience, but it will be well worth it.',
        logicNote: 'might + well worth it，语气从容、极有母语分寸感。',
      },
    ],
  },
  {
    id: 'lg-10-native-mindset',
    step: 10,
    title: '迈向母语级：20 组中英底层思维切换',
    subtitle: '告别翻译腔，直接用英语的「动作感与画面感」思考',
    coreInsight: '中文偏爱宏大抽象词和静态形容词（「提高水平、加强沟通、非常有帮助」）；母语级英语偏爱**具象小动词、物理意象和短小精悍的动词短语**（如 `click` 突然开窍、`sink in` 慢慢领悟、`hold on to` 珍藏）。',
    cnVsEn: [
      {
        cnThinking: '这个道理我过了一会儿才真正消化明白。',
        wrongLiteral: 'I digested and understood this truth after a while.',
        nativeWay: 'It took a moment for that idea to sink in.',
        why: 'sink in（沉入心里）是母语者表达“慢慢悟透”的绝妙画面动词！',
      },
      {
        cnThinking: '突然之间，所有拼读规律在我脑子里豁然开朗了！',
        wrongLiteral: 'Suddenly, all phonics rules became clear in my brain.',
        nativeWay: 'Suddenly, the whole pattern just clicked.',
        why: 'click（咔哒一声扣合）就是英语里最地道的“瞬间开窍”。',
      },
      {
        cnThinking: '我不太确定怎么用恰当的话表达那种感觉。',
        wrongLiteral: 'I am not sure how to use suitable words to express that feeling.',
        nativeWay: 'I wasn’t sure how to put that feeling into words.',
        why: 'put ... into words（把感受装进文字里）比 use words to express 凝练十倍！',
      },
      {
        cnThinking: '每天学一点点，长期下来会有巨大改变。',
        wrongLiteral: 'Learning a little every day will make a big change in the long term.',
        nativeWay: 'Small daily habits quietly add up over time.',
        why: 'add up（一点点累加起来）+ quietly，自带原生英语的克制与美感。',
      },
    ],
    interactiveType: 'none',
    keyPatterns: [
      { formula: '把「形容词 + 名词」换成「精准动词」', meaning: '少用 very + 形容词，多用自带画面的动词', example: 'The room grew hush. / Shadows stretched across the floor.', exampleZh: '房间渐归寂静。/ 影子拉长着铺过地板。', breakdown: '这是写好英文散文和英文诗的最高阶心法！' },
      { formula: '善用高质感短语动词（Phrasal Verbs）', meaning: '小动词 + 空间副词 = 无限生动表达', example: 'sink in（悟透）/ fade away（消散）/ open up（敞开心扉）/ hold back（克制）', exampleZh: '母语口语与文学的双重基石', breakdown: '靠第 4 课介词空间画面理解短语动词，一通百通！' },
    ],
    practiceSentences: [
      {
        cnPrompt: '突然间，整个规律在我脑海里豁然贯通了。',
        hint: '用母语动词 clicked',
        chunks: ['Suddenly,', 'the whole pattern', 'just', 'clicked.'],
        answer: 'Suddenly, the whole pattern just clicked.',
        logicNote: '短短 5 个词，比 15 个词的中式直译更有力量、更像母语者！',
      },
    ],
  },
]

// Interactive visual datasets for Logic Lessons
export const TENSE_MATRIX = {
  times: [
    { id: 'past', label: '过去 Past', hint: '已发生的时间点' },
    { id: 'present', label: '现在 Present', hint: '当下与常态' },
    { id: 'future', label: '将来 Future', hint: '还没到来的时间' },
  ],
  aspects: [
    { id: 'simple', label: '一般（点/常态）' },
    { id: 'continuous', label: '进行（动态画面）' },
    { id: 'perfect', label: '完成（留存的结果）' },
    { id: 'perfCont', label: '完成进行（一路持续）' },
  ],
  cells: {
    'past-simple': { en: 'I wrote a poem yesterday.', zh: '我昨天写了一首诗。', image: '过去时间轴上的一个已完成圆点（已翻篇）。' },
    'past-continuous': { en: 'I was writing when the rain started.', zh: '开始下雨时，我正在写诗。', image: '回放昨天那一刻的动态视频画面。' },
    'past-perfect': { en: 'I had written three lines before midnight.', zh: '午夜前，我已经写好了三行。', image: '站在「过去的午夜」回头看：更早之前已经握在手里的成果。' },
    'past-perfCont': { en: 'I had been writing for an hour before resting.', zh: '休息前，我已经连续写了一小时。', image: '强调在过去那个节点前一路不间断的持续投入。' },
    'present-simple': { en: 'I write a few lines every evening.', zh: '我每天傍晚写几行字。', image: '不是说此刻手在动，而是描述你的「日常规律与习惯」。' },
    'present-continuous': { en: 'I am writing a quiet poem right now.', zh: '我现在正在写一首安静的诗。', image: '聚光灯打在此刻：笔尖正在纸上移动的实时画面。' },
    'present-perfect': { en: 'I have written ten poems this month.', zh: '这个月我已经写了十首诗。', image: '重点不是哪天写的，而是「此刻你已经攒下了十首诗的成果」。' },
    'present-perfCont': { en: 'I have been writing since sunrise.', zh: '从日出起我一直写到现在。', image: '一根从过去牵到此刻的发光绳子：还没停，还在继续！' },
    'future-simple': { en: 'I will write about the sea tomorrow.', zh: '明天我要写写大海。', image: '指向未来的意愿或决定。' },
    'future-continuous': { en: 'This time tomorrow, I will be walking by the shore.', zh: '明天这个时候，我正走在海岸边。', image: '把镜头快进到明天某个时刻，想象那时的动态画面。' },
    'future-perfect': { en: 'By December, I will have mastered all phonics rules.', zh: '到十二月时，我将已经吃透所有拼读规律。', image: '站在未来回头看：届时已经稳稳握在手里的里程碑。' },
    'future-perfCont': { en: 'By next year, I will have been reading English daily for a year.', zh: '到明年，我就已经坚持每天读英语一整年了。', image: '站在未来回望一路绵延至今的积累时长。' },
  } as Record<string, { en: string; zh: string; image: string }>,
}

export const PREPOSITION_SPACE_ITEMS = [
  { prep: 'in', glyph: '[ • ]', metaphor: '立体容器内部', spatial: 'in the room / in the box / in the mist', abstract: 'in May / in autumn / in English / in silence', tip: '只要感觉「被包裹在里面」（时间大容器、语言、情绪氛围），就用 in。' },
  { prep: 'on', glyph: '—•—', metaphor: '紧贴表面接触', spatial: 'on the desk / on the wall / on the screen', abstract: 'on Monday / on time / focus on / rely on', tip: '贴在平面上、日历的一页卡片上、或者把注意力/重量压在某物上，全用 on。' },
  { prep: 'at', glyph: '◎', metaphor: '精准坐标点', spatial: 'at the door / at the corner / at the station', abstract: 'at 8:00 / at dusk / look at / good at', tip: '像激光笔点在一个精准的小点上（具体时刻、坐标点、瞄准的目标）。' },
  { prep: 'through', glyph: '→[ ]→', metaphor: '从内部穿透而出', spatial: 'walk through the woods / light through glass', abstract: 'learn through practice / go through a tough week', tip: '强调从头到尾沉浸式穿过整个空间或经历，极有画面张力。' },
  { prep: 'over', glyph: '⌒', metaphor: '凌空弧线覆盖/跨越', spatial: 'clouds over the hills / a bridge over water', abstract: 'think it over / over time / get over fear', tip: '像一道柔和弧线盖在上方或跨过去——over time 就像时间如云层缓缓流过。' },
  { prep: 'by', glyph: '|•', metaphor: '贴在旁边 / 借由路径', spatial: 'sit by the window / a house by the sea', abstract: 'by Friday（不晚于） / learn by heart / written by hand', tip: '物理上是「紧挨在旁」，引申为「截止点靠边」和「借助某种方式」。' },
]

export const LEGO_EXPANDER_STEPS = [
  {
    level: '第 1 层 · 极简骨架（3 词）',
    text: 'I found a notebook.',
    zh: '我找到一本笔记本。',
    added: 'I found a notebook',
    why: '先用 3 词把主干稳稳立住：谁 + 动作 + 对象。',
  },
  {
    level: '第 2 层 · 挂上画面位置（介词后置）',
    text: 'I found a notebook on the wooden shelf.',
    zh: '我在木书架上找到一本笔记本。',
    added: 'on the wooden shelf',
    why: '地点挂在名词后面，画面立刻立起来。',
  },
  {
    level: '第 3 层 · 挂上状态特征（分词后置）',
    text: 'I found a notebook on the wooden shelf filled with hand-written poems.',
    zh: '我在木书架上找到一本写满手写诗句的笔记本。',
    added: 'filled with hand-written poems',
    why: '用过去分词 filled with... 优雅后置，避免中文式冗长前置定语。',
  },
  {
    level: '第 4 层 · 挂上故事深度（从句后置）',
    text: 'I found a notebook on the wooden shelf filled with hand-written poems that quietly reminded me why I fell in love with words.',
    zh: '我在木书架上找到一本写满手写诗句的笔记本，它静静地让我想起自己为何爱上文字。',
    added: 'that quietly reminded me why I fell in love with words',
    why: '现在回头看这个 22 词的母语级长句——是不是从左到右顺着一气呵成读下来毫无压力？这就是英语后置修饰的底层秘密！',
  },
]
