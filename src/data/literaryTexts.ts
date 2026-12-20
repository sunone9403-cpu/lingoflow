import type { LiteraryWork } from '../types'

// ============================================================
// 经典英文原版精读与中西文学底层美学对照库
// 每一句均提供：旋元佑主干手术 + 修饰层拆解 + 为什么美（中西对比）
// ============================================================

export const LITERARY_WORKS: LiteraryWork[] = [
  {
    id: 'lit-frost-woods',
    stageLabel: '中西诗学对照 · 必读',
    title: 'Stopping by Woods on a Snowy Evening（节选）',
    author: 'Robert Frost（罗伯特·弗罗斯特）',
    theme: '形合心跳节律 vs 唐诗意合留白',
    coreContrast:
      '同写「入山遇雪、静谧诱惑」，唐诗靠砍掉主语与连词制造水墨空灵；弗罗斯特却保留严密的 I / but / and 链条，用「抑扬格四音步心跳 + 柔沉辅音 w/l/d/s + 末句重复」在克制理性中织出催眠般的孤寂美。',
    cnParallel: {
      title: '对照唐诗 · 贾岛《寻隐者不遇》',
      text: '松下问童子，言师采药去。\n只在此山中，云深不知处。',
      compareNote:
        '中文 20 字零代词、零连接词，人物与山云融为一体；英文如果照此删光 I 和 but 便无法成句——英文的诗意恰恰藏在「代词主客分离后的孤独清醒」与「轻重音节的催眠回响」里。',
    },
    sentences: [
      {
        en: 'The woods are lovely, dark and deep,',
        zh: '林海可爱、幽暗而深邃，',
        backbone: 'The woods（主） + are（系） + lovely, dark and deep（三重递进表语）',
        modifiers: '三个形容词由明转暗、由浅入深：lovely（愉悦）→ dark（幽暗）→ deep（深不可测）',
        aestheticWhy:
          '声音魔法：woods / lovely / dark / deep 全句用柔滑的 w/l 与低沉的 d 辅音构成头韵（Alliteration），抑扬格 8 音节（重音依次落在 woods · love- · dark · deep）像缓缓落雪，把读者悄悄拉入静谧诱惑。',
      },
      {
        en: 'But I have promises to keep,',
        zh: '但我仍有诺言必须恪守，',
        backbone: 'I（主） + have（谓） + promises（宾）',
        modifiers: 'to keep（不定式后置定语，表示「尚未履行、必须去做的」）',
        aestheticWhy:
          '形合转折的力量：一个短促的 But 像寒风瞬间劈开上一句的陶醉；I 赫然登场，体现西方文学特有的「个体契约精神与清醒责任感」，deep / keep 精准押 /iːp/ 清脆收束。',
      },
      {
        en: 'And miles to go before I sleep,',
        zh: '睡前还有漫漫长路要走，',
        backbone: '（省略 I have）miles（宾）',
        modifiers: 'to go（未走之路）+ before I sleep（时间状语从句，sleep 双关指安眠与人生终点）',
        aestheticWhy:
          '极简古英语单音节词（miles, go, sleep）全部只有 1 个音节，朴素到毫无雕饰，却因双关与静默留白承载了整个人生重担。',
      },
      {
        en: 'And miles to go before I sleep.',
        zh: '睡前还有漫漫长路要走。',
        backbone: '原句一字不改完整复现',
        modifiers: '英语诗极克制的复沓手法（Refrain）',
        aestheticWhy:
          '第一遍是写实（还要赶夜路回村睡觉），一字不改重复第二遍时，语义轰然升华为象征（人生终点前仍须负重前行）。这种「同字异境」的回响，正是英文克制美学（Understatement）的巅峰。',
      },
    ],
  },
  {
    id: 'lit-shakespeare-18',
    stageLabel: '格律与隐喻建筑 · 母语美学',
    title: 'Sonnet 18（莎士比亚十四行诗第 18 首节选）',
    author: 'William Shakespeare（威廉·莎士比亚）',
    theme: '抑扬格五音步心跳 + 严密论证式抒情',
    coreContrast:
      '中国古诗抒情多「情景交融、点到为止」；莎士比亚的爱情诗却像一座严谨的法学/逻辑建筑——先设问、再举证反驳（夏日太短暂、烈日太灼热）、最后用转折 But 推出永恒结论：「只要诗行流传，你就永生」。',
    sentences: [
      {
        en: 'Shall I compare thee to a summer’s day?',
        zh: '我可否将你比作一个夏日？',
        backbone: 'I（主） + shall compare（谓） + thee（古英语宾格 you）',
        modifiers: 'to a summer’s day（介词短语标明比喻对象）',
        aestheticWhy:
          '教科书级抑扬格五音步：Shall I compare thee to a summer’s day（重音落在 I · -pare · to · sum- · day，5 组共 10 音节），节奏酷似静息心跳。开篇用问句拉近与读者的思辨对话感。',
      },
      {
        en: 'Thou art more lovely and more temperate:',
        zh: '你比夏日更加温润可爱、更显中和克制：',
        backbone: 'Thou（古英语 you） + art（古英语 are） + more lovely and more temperate（并列表语）',
        modifiers: '古英语词 lovely（柔美）配拉丁高雅词 temperate（来自 temp 尺度→温润有度）',
        aestheticWhy:
          '三层词汇血统的混搭绝技！用朴素的古英语 lovely 打底，再接一个优雅的三音节拉丁词 temperate，让诗句在亲切与高贵之间瞬间拉出层次感。',
      },
      {
        en: 'But thy eternal summer shall not fade,',
        zh: '但你永恒的盛夏永不凋零，',
        backbone: 'thy eternal summer（主） + shall not fade（谓）',
        modifiers: '前面用整整 6 行论证现实夏天会凋零，此处一个 But 反转全诗！',
        aestheticWhy:
          '典型的英文逻辑建筑转折（Volta）：先把自然界的短暂推到极致，再用 But 凌空翻起，把抽象的爱铸成不朽的「eternal summer」。',
      },
      {
        en: 'So long as men can breathe or eyes can see, so long lives this, and this gives life to thee.',
        zh: '只要人间尚有呼吸与目光，此诗便永生，并赐你以永生。',
        backbone: 'this（此诗） + lives（谓）；this（此诗） + gives（谓） + life（宾） + to thee',
        modifiers: 'So long as...（双条件状语从句）+ 倒装 lives this 突出「永生」动词',
        aestheticWhy:
          '18 个词里竟有 17 个是单音节古英语词！莎士比亚在情感最高潮处反而彻底放弃华丽大词，用最原始的 breathe / see / lives / life 砸出雷霆般的永恒感。',
      },
    ],
  },
  {
    id: 'lit-thoreau-walden',
    stageLabel: '30天原版书精读 · 散文经典',
    title: 'Walden（《瓦尔登湖》经典选段）',
    author: 'Henry David Thoreau（亨利·大卫·梭罗）',
    theme: '长难句剥洋葱 + 精准拉丁词根',
    coreContrast:
      '展示如何用「五大句型 + 非谓语 to do 平行结构」拆穿 40 词文学长句——只要抓住唯一主干，看似艰深的 19 世纪哲学散文其实清澈如泉水。',
    sentences: [
      {
        en: 'I went to the woods because I wished to live deliberately, to front only the essential facts of life,',
        zh: '我步入丛林，因为我希望清醒审慎地生活，只直面人生最本质的事实，',
        backbone: 'I went to the woods（主句） + because I wished to live...（原因从句）',
        modifiers: '两个并列不定式 to live deliberately / to front only the essential facts 交代目的',
        aestheticWhy:
          '词源之美：deliberately 来自拉丁词根 libra（天平秤）→ 像用天平反复权衡一样清醒活着；front 打破常规作动词「迎面直视」，力量远超平庸的 face！',
      },
      {
        en: 'and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.',
        zh: '看看能否领悟生命要教我的道理，免得临终之时，才发现自己从未真正活过。',
        backbone: '（承前 wished to）see... and not discover...',
        modifiers: 'if 引导宾语从句；when I came to die 插入时间从句制造停顿悬念；that I had not lived 宾语从句',
        aestheticWhy:
          '英文「延迟落锤（Periodic Suspension）」典范：特意把 when I came to die 插在 not 和 discover 中间强迫读者停顿半拍，最后用过去完成时 had not lived 轰然砸下震撼全场的警句！',
      },
    ],
  },
  {
    id: 'lit-orwell-clear-prose',
    stageLabel: '专八议论与文风 · 必读',
    title: 'Politics and the English Language（奥威尔论清晰写作）',
    author: 'George Orwell（乔治·奥威尔）',
    theme: '好英文的最高准则：像透明玻璃窗一样清晰',
    coreContrast:
      '很多中国学生误以为「专八好文章 = 堆砌生僻大词和绕口长句」。英语散文巨匠奥威尔一针见血：坏作者才用空洞大词遮掩思路不清，顶级英文永远像一块擦净的透明玻璃窗。',
    sentences: [
      {
        en: 'Good prose is like a windowpane.',
        zh: '上乘的散文应当如同一扇透明的窗玻璃。',
        backbone: 'Good prose（主） + is（系） + like a windowpane（表语）',
        modifiers: '零冗余修饰，6 个词立住整套西方现代写作美学公理',
        aestheticWhy:
          '具象比喻（Concrete Metaphor）：不说「好文章应该清晰直白」，直接给你一块「擦净的玻璃窗」——文字本身隐形，读者透过它直接看见你背后的思想与世界。',
      },
      {
        en: 'Never use a long word where a short one will do.',
        zh: '凡是短词能胜任之处，绝不使用长词。',
        backbone: '（祈使句）Never use a long word',
        modifiers: 'where a short one will do（地点/情形状语从句，do = 足够胜任）',
        aestheticWhy:
          '全句 10 个词几乎全是单音节短词，以身作则践行了自己的法则。注意母语级小词 will do（就够用了），比 will be enough 凝练地道得多！',
      },
      {
        en: 'If it is possible to cut a word out, always cut it out.',
        zh: '如果删掉一个词不影响意思，那就果断删掉它。',
        backbone: 'always cut it out（主句）',
        modifiers: 'If it is possible to cut a word out（条件状语从句，it 为形式主语，真正主语是 to cut...）',
        aestheticWhy:
          '对称复现（cut a word out → cut it out）带来斩钉截铁的干脆感。这也是写英文信和专八作文拿高分的黄金铁律：删掉一切空洞套话。',
      },
    ],
  },
  {
    id: 'lit-letter-masterpiece',
    stageLabel: '30天写信范本 · 情感与格调',
    title: '给挚友的秋夜长信（地道现代英文书信拆解）',
    author: '现代英文书信范式',
    theme: '直线结构 × 温度与克制的平衡',
    coreContrast:
      '展示如何仅用 3,000 词以内的核心词汇，写出既有清晰逻辑骨架、又有细腻感官温度和母语级节奏感的英文长信。',
    sentences: [
      {
        en: 'I am writing beside an open window while a light autumn rain taps steadily against the roof.',
        zh: '我正坐在敞开的窗边给你写信，窗外秋雨轻柔而平稳地敲打着屋檐。',
        backbone: 'I am writing（主干）',
        modifiers: 'beside an open window（地点）+ while a light autumn rain taps steadily...（伴随画面状语从句）',
        aestheticWhy:
          '精准拟声动词 taps（轻叩）代替平淡的 falls，立刻把听觉、触觉和画面同时送进收信人的脑海，而且全句零生僻词！',
      },
      {
        en: 'Over the past month, learning how English actually thinks has turned daily frustration into quiet curiosity.',
        zh: '过去一个月里，弄懂英语底层思维的过程，把每日的挫败变成了一种沉静的好奇。',
        backbone: 'learning [how English actually thinks]（动名词短语主语） + has turned（现在完成谓语） + daily frustration（宾）',
        modifiers: 'Over the past month（完美触发现在完成时 has turned）+ into quiet curiosity（结果落点）',
        aestheticWhy:
          '典型英语「无灵主语 + 名词化」高级表达：不说「我过去一个月学了英语所以我不再挫败了」，而让「理解过程」把「挫败」转化为「好奇」，优雅克制、极富母语书卷气！',
      },
    ],
  },
  {
    id: 'lit-hemingway-iceberg',
    stageLabel: '冰山美学 · 中西白描对照',
    title: 'The Old Man and the Sea（《老人与海》冰山选段）',
    author: 'Ernest Hemingway（欧内斯特·海明威）',
    theme: '古英语单音节实词 + 冰山克制 vs 中国白描《湖心亭看雪》',
    coreContrast:
      '海明威著名的「冰山理论」（水面只露 1/8 事实，7/8 情感沉在冰下）与中国明清散文「白描」（不事雕琢、零抒情形容词）殊途同归；区别在于海明威靠「一连串极简短句 + 古英语动词肌肉 + 精准头韵」砸出钢铁般的冷硬质感。',
    cnParallel: {
      title: '对照中国白描 · 张岱《湖心亭看雪》',
      text: '雾凇沆砀，天与云与山与水，上下一白。\n湖上影子，惟长堤一痕、湖心亭一点、与余舟一芥、舟中人两三粒而已。',
      compareNote:
        '张岱连用三个「与」和一连串极小量词（痕、点、芥、粒），把天地苍茫缩进水墨孤寂；海明威连用单音节名词与最质朴的 and，让每一次呼吸和搏斗都像刀刻进石头里。两者都证明：最高级的美，永远靠删减而非堆砌。',
    },
    sentences: [
      {
        en: 'Everything about him was old except his eyes and they were the same color as the sea and were cheerful and undefeated.',
        zh: '他身上的一切都显老，唯独那双眼睛，像海水一样湛蓝，欢快而不屈。',
        backbone: 'Everything was old; they were the same color and were cheerful and undefeated',
        modifiers: 'except his eyes（例外聚焦）+ 连续两个极简 and（Polysyndeton 连词叠用，模仿口语喘息与朴素史诗感）',
        aestheticWhy:
          '整句 22 个词，几乎全是单音节古英语词（old, eyes, sea），唯有句尾最后一词压轴放出三音节拉丁派生词 undefeated（不屈的）！前轻后重，如雕塑最后一刀点睛。',
      },
      {
        en: 'A man can be destroyed but not defeated.',
        zh: '一个人可以被毁灭，但绝不会被打败。',
        backbone: 'A man（主） + can be destroyed（被动谓语） + but not defeated（对照被动）',
        modifiers: '零修饰、零副词、零废话，8 个词凝成世界文学史最硬的一句格言',
        aestheticWhy:
          '词源与声学的双绝：destroy（de-向下 + struct 建筑 → 把肉体拆毁）vs defeat（de-解除 + fact 行动 → 让意志认输），两个词共享重爆破头韵 d- 和尾音 -ed，声音本身就在正面硬刚！',
      },
    ],
  },
  {
    id: 'lit-dickens-symphony',
    stageLabel: '形合交响长句 · 专八美学',
    title: 'A Tale of Two Cities（《双城记》史诗开篇）',
    author: 'Charles Dickens（查尔斯·狄更斯）',
    theme: '英语「形合建筑排比」的宏阔交响力',
    coreContrast:
      '中文觉得反复出现 "it was... it was..." 显得啰嗦，但在英语这门「形合建筑语言」里，正是这组铁打不动的句法脚手架（Anaphora 首语重复 + Antithesis 正反对照），造出了贝多芬交响乐定音鼓般的时代震荡感！',
    sentences: [
      {
        en: 'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness,',
        zh: '那是最好的时代，那是最坏的时代；那是智慧的年代，那是愚蠢的年代，',
        backbone: '四组完全对称的 S + V + C（It was + the [名词短语]）',
        modifiers: '每两句构成一组绝对反义镜像（best ↔ worst, wisdom ↔ foolishness）',
        aestheticWhy:
          '为什么英语不怕重复 It was？因为形式主语 It was 退化为双轻拍节拍器，把全部重音聚光灯打在交替撞击的核心词上（best / worst / wisdom / foolishness），听觉上宛如钟摆在革命前夜剧烈摇荡！',
      },
      {
        en: 'it was the spring of hope, it was the winter of despair, we had everything before us, we had nothing before us.',
        zh: '那是希望之春，那是绝望之冬；我们面前拥有一切，我们面前一无所有。',
        backbone: '视角骤然从客观 It was 切换为主观 we had（拉近镜头，把读者卷入历史洪流）',
        modifiers: '季节具象隐喻（spring of hope ↔ winter of despair）→ 存在感对撞（everything ↔ nothing）',
        aestheticWhy:
          '注意最后两句的镜头推进：前六句全是冷峻旁观的 It was，到这里猛地换成 we had —— 仿佛交响乐弦乐齐奏推向高潮，让几百年后的读者瞬间觉得「我就在现场」！',
      },
    ],
  },
]
