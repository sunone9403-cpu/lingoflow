export interface PhoneticRehabDrill {
  id: string
  weakSpot: 'vowels' | 'ending-e' | 'th-v-r'
  title: string
  cnHabit: string
  fixKey: string
  cnAnalogy: string // 用中文母语者秒懂的口腔类比
  pairs: {
    left: string
    leftIpa: string
    leftZh: string
    right: string
    rightIpa: string
    rightZh: string
  }[]
  practiceSentence: string
  practiceZh: string
}

export interface CnEnCollision {
  id: string
  title: string
  cnPattern: string
  enRule: string
  trapExample: string
  nativeExample: string
  why: string
}

export interface ChinglishFix {
  category: '动词搭配' | '语法结构' | '口语写作'
  cnMeaning: string
  chinglish: string
  native: string
  note: string
}

export const PHONETIC_REHAB_DRILLS: PhoneticRehabDrill[] = [
  {
    id: 'rehab-i-vs-ih',
    weakSpot: 'vowels',
    title: '死穴 1：紧音 /iː/ vs 松音 /ɪ/（中文没有松 /ɪ/！）',
    cnHabit: '中文母语者最容易把 live（居住）和 leave（离开）读成一模一样的“立夫”，以为只是拉长缩短的区别。',
    fixKey: '根本不是长短问题，而是「嘴唇紧绷 vs 彻底松弛」！发 /ɪ/ 时嘴巴微张、舌头放低放懒，听起来介于“衣”和“哎”之间。',
    cnAnalogy: '微笑拉紧嘴角＝/iː/（leave）；发呆放空彻底松嘴＝/ɪ/（live）。',
    pairs: [
      { left: 'leave', leftIpa: '/liːv/', leftZh: '离开', right: 'live', rightIpa: '/lɪv/', rightZh: '居住' },
      { left: 'feel', leftIpa: '/fiːl/', leftZh: '感受', right: 'fill', rightIpa: '/fɪl/', rightZh: '填满' },
      { left: 'sleep', leftIpa: '/sliːp/', leftZh: '睡眠', right: 'slip', rightIpa: '/slɪp/', rightZh: '滑落' },
      { left: 'deep', leftIpa: '/diːp/', leftZh: '深邃', right: 'dip', rightIpa: '/dɪp/', rightZh: '轻蘸' },
    ],
    practiceSentence: 'I live quietly and feel a deep peace before I sleep.',
    practiceZh: '我安静地生活，睡前感受一份深沉的宁静。',
  },
  {
    id: 'rehab-ae-vs-e',
    weakSpot: 'vowels',
    title: '死穴 2：大口 /æ/ vs 小口 /e/（bad 别再读成 bed）',
    cnHabit: '汉语里没有上下张得这么扁宽的 /æ/，很多人下意识用普通话“哎”代替，导致 man 和 men、bad 和 bed 完全不分。',
    fixKey: '发 /æ/ 时下巴大胆往下掉（能塞进两根手指的宽度），嘴角向两侧拉平；发 /e/ 只留一指缝微笑即可。',
    cnAnalogy: '想象看牙医张嘴“啊”但同时咧嘴说“哎”＝/æ/；礼貌浅笑＝/e/。',
    pairs: [
      { left: 'bad', leftIpa: '/bæd/', leftZh: '坏的', right: 'bed', rightIpa: '/bed/', rightZh: '床' },
      { left: 'man', leftIpa: '/mæn/', leftZh: '男人(单)', right: 'men', rightIpa: '/men/', rightZh: '男人们(复)' },
      { left: 'sad', leftIpa: '/sæd/', leftZh: '难过', right: 'said', rightIpa: '/sed/', rightZh: '说过' },
      { left: 'pan', leftIpa: '/pæn/', leftZh: '平底锅', right: 'pen', rightIpa: '/pen/', rightZh: '笔' },
    ],
    practiceSentence: 'The man sat by the bed with a black pen in hand.',
    practiceZh: '那个男人手里拿着一支黑笔坐在床边。',
  },
  {
    id: 'rehab-no-schwa-tail',
    weakSpot: 'ending-e',
    title: '死穴 3：根治词尾拖「鹅」音（book 绝不是“布克”！）',
    cnHabit: '普通话几乎每个字都以元音收尾，所以中国人读到词尾辅音 p / b / t / d / k / g 时，总忍不住加个多余的“鹅”音（good→古德，map→麦普）。',
    fixKey: '英语词尾爆破音（p/b/t/d/k/g）只需要「做出嘴型/舌位停顿挡住气流」，绝不往外吐出多余元音！',
    cnAnalogy: '就像按钢琴键后立刻用手掌轻捂住琴弦让声音戛然而止——good 舌尖顶住上齿龈停住就结束！',
    pairs: [
      { left: 'good', leftIpa: '/ɡʊd̚/', leftZh: '收住不拖“德”', right: 'book', rightIpa: '/bʊk̚/', rightZh: '收住不拖“克”' },
      { left: 'night', leftIpa: '/naɪt̚/', leftZh: '舌尖轻停不吐气', right: 'map', rightIpa: '/mæp̚/', rightZh: '闭唇停住不拖“普”' },
      { left: 'step', leftIpa: '/step̚/', leftZh: '干脆收唇', right: 'light', rightIpa: '/laɪt̚/', rightZh: '利落收尾' },
    ],
    practiceSentence: 'Take a good look at that quiet night light.',
    practiceZh: '好好看一眼那盏安静的夜灯。（注意 good/look/that/quiet/night/light 全是干脆收尾！）',
  },
  {
    id: 'rehab-th',
    weakSpot: 'th-v-r',
    title: '死穴 4：咬舌音 /θ/ /ð/（think 绝不能读成 sink！）',
    cnHabit: '普通话里完全没有“把舌尖伸到牙齿中间”的动作，所以中国学习者害羞不肯伸舌，全读成了 s / z 或 d（this→迪斯，thank→三克）。',
    fixKey: '大胆把舌尖轻轻探出上下门牙之间 2 毫米，上下齿轻搭不咬痛，吹气发清音 /θ/，加喉咙震动发浊音 /ð/！',
    cnAnalogy: '对着镜子看到一点点舌尖露出门牙就对了——习惯三天后就会变得超级自然省力。',
    pairs: [
      { left: 'think', leftIpa: '/θɪŋk/', leftZh: '思考(咬舌)', right: 'sink', rightIpa: '/sɪŋk/', rightZh: '下沉(平舌)' },
      { left: 'path', leftIpa: '/pæθ/', leftZh: '小径(咬舌)', right: 'pass', rightIpa: '/pæs/', rightZh: '经过(平舌)' },
      { left: 'breathe', leftIpa: '/briːð/', leftZh: '呼吸(浊咬舌)', right: 'breeze', rightIpa: '/briːz/', rightZh: '微风(平舌)' },
      { left: 'they', leftIpa: '/ðeɪ/', leftZh: '他们(浊咬舌)', right: 'day', rightIpa: '/deɪ/', rightZh: '一天(顶齿龈)' },
    ],
    practiceSentence: 'Think through this path and breathe in the rhythm.',
    practiceZh: '把这条路想透，吸气感受其中的节奏。',
  },
  {
    id: 'rehab-v-vs-w',
    weakSpot: 'th-v-r',
    title: '死穴 5：咬唇 /v/ vs 嘟嘴 /w/（very 绝不是 wery！）',
    cnHabit: '很多北方方言把 w 读成 v，或把英语的 v 偷懒读成普通话的 w（voice→woice, vivid→wivid），一开口立刻暴露中式口音。',
    fixKey: 'v 必须「上排门牙轻咬下唇内侧＋震动声带」；w 则是「双唇收成小圆孔向前嘟起，牙齿完全不碰嘴唇」！',
    cnAnalogy: 'v＝兔子轻咬下唇震动；w＝吹蜡烛前先嘟小圆嘴。',
    pairs: [
      { left: 'voice', leftIpa: '/vɔɪs/', leftZh: '嗓音(咬唇)', right: 'wise', rightIpa: '/waɪz/', rightZh: '明智(嘟嘴)' },
      { left: 'vine', leftIpa: '/vaɪn/', leftZh: '藤蔓(咬唇)', right: 'wine', rightIpa: '/waɪn/', rightZh: '葡萄酒(嘟嘴)' },
      { left: 'verse', leftIpa: '/vɜːrs/', leftZh: '诗句(咬唇)', right: 'worse', rightIpa: '/wɜːrs/', rightZh: '更糟(嘟嘴)' },
    ],
    practiceSentence: 'Her vivid voice wove a warm verse into the wind.',
    practiceZh: '她鲜活的嗓音在风中织进了一行温暖的诗句。',
  },
  {
    id: 'rehab-dark-l-and-r',
    weakSpot: 'th-v-r',
    title: '死穴 6：词尾暗 L 与美式圆唇 R（告别“日”音与吞 L）',
    cnHabit: '① 把 red / rain 里的 r 读成汉语“日”（舌尖摩擦上腭太重）；② 把 feel / world / milk 里的词尾 L 吞掉变成“费欧/沃德”。',
    fixKey: '① 词首 r 先微微嘟圆嘴唇，舌尖悬空向后轻卷、绝不碰上腭；② 词尾暗 L 发出轻共鸣“欧”的同时，舌尖稳稳顶住上齿龈！',
    cnAnalogy: '发词尾 L 时照镜子或用感觉确认：舌尖一定要顶到上门牙背后那块小凸起才算收完！',
    pairs: [
      { left: 'rain', leftIpa: '/reɪn/', leftZh: '雨(圆唇悬舌R)', right: 'lane', rightIpa: '/leɪn/', rightZh: '小巷(清晰弹L)' },
      { left: 'feel', leftIpa: '/fiːl/', leftZh: '感受(暗L顶舌)', right: 'fear', rightIpa: '/fɪr/', rightZh: '恐惧(卷舌R)' },
      { left: 'world', leftIpa: '/wɜːrld/', leftZh: '世界(R滑向暗L)', right: 'word', rightIpa: '/wɜːrd/', rightZh: '单词(纯R)' },
    ],
    practiceSentence: 'Clear rain cools the still world around the old rail.',
    practiceZh: '清冽的雨让古老铁轨旁的静谧世界凉爽下来。',
  },
  {
    id: 'rehab-tone-stress',
    weakSpot: 'vowels',
    title: '死穴 7：用普通话「声调类比」10 秒破译英语重音起伏',
    cnHabit: '汉语每个字都有饱满的声调和差不多长的时值，导致中国人说英语平平哒哒像机关枪，听不出起伏与情绪。',
    fixKey: '把英语的重读音节读成普通话「饱满明亮的一声转四声滑落」，把所有非重读音节压成普通话「极轻极短的轻声（如“妈·ma”的第二个字）」！',
    cnAnalogy: '以 banana 为例：不是“巴拿拿”，而是轻声 bə · 高亮 NA · 轻声 nə！句子里也一样：重读实词＝高音调，虚词 to/of/and＝极轻的轻声。',
    pairs: [
      { left: 'CONtrast', leftIpa: '/ˈkɑːntræst/', leftZh: '名词：对比(前高后轻)', right: 'conTRAST', rightIpa: '/kənˈtræst/', rightZh: '动词：形成反差(前轻后高)' },
      { left: 'PROgress', leftIpa: '/ˈprɑːɡres/', leftZh: '名词：进步', right: 'proGRESS', rightIpa: '/prəˈɡres/', rightZh: '动词：推进' },
    ],
    practiceSentence: 'Steady PROgress comes from QUIet RHYthm, not from RUSHing.',
    practiceZh: '稳健的进步来自沉静的节奏，而非仓促赶路。',
  },
]

export const CN_EN_COLLISIONS: CnEnCollision[] = [
  {
    id: 'col-comma-splice',
    title: '对撞 1：中文爱用「一逗到底」，英文绝不容忍逗号硬拼两句！',
    cnPattern: '中文「意合」：只要意思连贯，可以一路打逗号（“天色暗了，风起了，我关上了窗，泡了杯茶”）。',
    enRule: '英文「形合」：逗号没有连接两套完整主谓句的权力（这叫 Comma Splice，是中国学习者写文章第一大露馅点！）。必须换成句号、分号，或加连接词 and / so / while / because。',
    trapExample: 'It grew dark, the wind rose, I closed the window.',
    nativeExample: 'As it grew dark and the wind rose, I closed the window.',
    why: '写完英文文章时，扫一眼每个逗号：如果逗号左右两边各自都是完整句子，立刻改成句号或补连接词！',
  },
  {
    id: 'col-topic-vs-subject',
    title: '对撞 2：中文「话题开头」，英文强迫「真主语＋精准动词」',
    cnPattern: '中文习惯先把话题摆出来：“这本书我看过两遍了”、“桌子上放着一盏灯”、“这家咖啡馆气氛很好”。',
    enRule: '英文不允许话题悬空，必须挑出真正发力的人或物做主语，或用 There is / It feels / 无灵主语开句。',
    trapExample: 'This book I already read twice. / On the desk puts a lamp.',
    nativeExample: 'I have read this book twice. / A warm lamp rests on the desk.',
    why: '尤其是“某处有某物”，永远用 There is/are 或直接把物体当主语（A warm lamp rests on the desk，文学感爆棚！）。',
  },
  {
    id: 'col-serial-verbs',
    title: '对撞 3：中文「动词连珠炮」，英文「一句一颗动词心脏」',
    cnPattern: '中文可以一连串动词顺着说：“我推开门走出去深吸一口气看着天空”。',
    enRule: '英文一个单句只有 1 个核心谓语动词位置，其余动作要么用 and 并列，要么降级为 doing（伴随画面）或 to do（目的）。',
    trapExample: 'I opened the door went out took a breath looked at the sky.',
    nativeExample: 'I stepped outside to catch my breath, looking up at the quiet sky.',
    why: '把次要动作变成 to do / doing 后，画面瞬间有了主次景深，不再像流水账！',
  },
  {
    id: 'col-tense-in-verb',
    title: '对撞 4：中文靠「时间词」，英文强迫「动词自己变形」',
    cnPattern: '中文说“我昨天写、我现在写、我明天写”，动词“写”永远纹丝不动。',
    enRule: '英语哪怕句尾写了 yesterday，动词依然必须变过去式 wrote；只要讲习惯常态，第三人称必须带 -s。',
    trapExample: 'Yesterday I write a short poem and feel very calm.',
    nativeExample: 'Yesterday I wrote a short poem and felt deeply calm.',
    why: '养成本能检查：每写完一句英文，第一秒先摸一下「核心动词心脏」的时间形态对不对！',
  },
  {
    id: 'col-bare-nouns',
    title: '对撞 5：中文名词「裸奔」，英文可数名词「绝不光身子出门」',
    cnPattern: '中文说“我买书”、“猫喜欢晒太阳”、“我写诗”，名词前不需要数量词。',
    enRule: '英语里的单数可数名词绝不能裸奔！要么戴帽子（a / the / my / this），要么穿复数衣服（books / cats / poems）。',
    trapExample: 'I like reading poem and writing story in quiet café.',
    nativeExample: 'I love reading poems and writing stories in a quiet café.',
    why: '泛指一类事物时，把可数名词直接变复数（poems / stories）是最地道省心的母语习惯！',
  },
  {
    id: 'col-inanimate-subject',
    title: '对撞 6：中文爱用「人」开头，母语高级英文极爱「物/感受」当主语',
    cnPattern: '中文总以“我”开头：“我听到这首歌就想起秋天”、“我因为太累所以说不出话”。',
    enRule: '母语散文与地道口语极擅长「无灵主语」（让声音、光线、瞬间、沉默直接发力），瞬间消除中式平淡感！',
    trapExample: 'When I heard this song, I thought of autumn.',
    nativeExample: 'This song instantly brought autumn back to me.',
    why: '写文章和写诗时，试着把一半以 I 开头的句子改成让「光、风、寂静、一句话」当主语，文风立刻脱胎换骨！',
  },
]

export const CHINGLISH_FIXES: ChinglishFix[] = [
  { category: '动词搭配', cnMeaning: '开灯 / 关灯', chinglish: 'open / close the light', native: 'turn on / turn off the light', note: '电器一律用 turn on/off，open 仅限门窗盖子。' },
  { category: '动词搭配', cnMeaning: '看书', chinglish: 'see a book / look a book', native: 'read a book', note: '看文字内容用 read；看电影/剧用 watch；偶然映入眼帘用 see。' },
  { category: '动词搭配', cnMeaning: '玩手机', chinglish: 'play phone', native: 'scroll on my phone / be on my phone', note: 'play 只用于游戏/乐器/运动，刷手机母语说 scroll on my phone。' },
  { category: '动词搭配', cnMeaning: '学知识', chinglish: 'learn knowledge', native: 'gain knowledge / learn new things', note: '英文不把 learn 和 knowledge 直接配对。' },
  { category: '动词搭配', cnMeaning: '穿衣服', chinglish: 'dress clothes', native: 'get dressed / put on clothes / wear', note: 'dress 后面接“人”（dress myself），穿具体衣物用 put on（动作）或 wear（状态）。' },
  { category: '动词搭配', cnMeaning: '下大雨', chinglish: 'big rain / heavy rain falls big', native: 'heavy rain / it’s pouring', note: '形容雨雪风力大，英文用 heavy / strong，绝不用 big。' },
  { category: '动词搭配', cnMeaning: '价格贵/便宜', chinglish: 'the price is expensive / cheap', native: 'the price is high / low (items are expensive)', note: '东西 expensive，价格本身用 high / low！' },
  { category: '动词搭配', cnMeaning: '接电话', chinglish: 'receive the phone', native: 'answer the phone / pick up', note: '电话响起接听固定说 answer the phone 或 pick up。' },
  { category: '语法结构', cnMeaning: '我很喜欢 / 非常同意', chinglish: 'I very like / I very agree', native: 'I really like / I couldn’t agree more', note: 'very 绝不直接修饰动词！修饰动词换 really / truly / deeply。' },
  { category: '语法结构', cnMeaning: '等我一下', chinglish: 'wait me a minute', native: 'wait for me a second', note: 'wait 是不及物动词，等某人必须牵上介词 for。' },
  { category: '语法结构', cnMeaning: '讨论这件事', chinglish: 'discuss about this', native: 'discuss this / talk about this', note: 'discuss 本身已经包含“关于”，绝不加 about！' },
  { category: '语法结构', cnMeaning: '和某人结婚', chinglish: 'marry with him', native: 'marry him / get married to him', note: 'marry 直接接人，不加 with。' },
  { category: '语法结构', cnMeaning: '因为…所以… / 虽然…但是…', chinglish: 'Because..., so... / Although..., but...', native: '二者只留其一', note: '英语单向连接，成对出现属于典型语法硬伤。' },
  { category: '语法结构', cnMeaning: '桌上有本书', chinglish: 'On the desk has a book / There have a book', native: 'There is a book on the desk', note: '存在句必须用 There is/are，不能用 have。' },
  { category: '口语写作', cnMeaning: '在我看来', chinglish: 'according to me', native: 'in my view / to me / the way I see it', note: 'according to 只用来引用别人或资料，不说自己。' },
  { category: '口语写作', cnMeaning: '用英语怎么说？', chinglish: 'How to say ... in English?', native: 'How do you say ... in English?', note: '口语完整提问需要 do you，极其高频顺口！' },
  { category: '口语写作', cnMeaning: '我的英语不好', chinglish: 'My English is poor.', native: 'I’m still working on my English.', note: '母语者很少贬低自己 poor，说 I’m still working on it 既自信又地道。' },
  { category: '口语写作', cnMeaning: '我明白了/突然悟了', chinglish: 'I understand now.', native: 'Oh, now it clicks! / That makes total sense.', note: '日常交流用 makes sense 或 it clicks，立刻拉近母语距离。' },
  { category: '口语写作', cnMeaning: '休息一会儿', chinglish: 'have a rest', native: 'take a break / unwind for a bit', note: '现代英美口语最自然的是 take a break 或 unwind（彻底放松舒缓）。' },
  { category: '口语写作', cnMeaning: '我想表达那种感觉', chinglish: 'I want to express that feeling with words.', native: 'I want to put that feeling into words.', note: 'put ... into words 是写文章与写诗的黄金地道表达。' },
]

export const STARTER_CUSTOM_PASSAGES = [
  {
    id: 'sample-passage-1',
    title: '示例短文 · 学会慢下来（点击任意词离线拆音节）',
    text: 'Quiet habits shape an extraordinary life. When you read a vivid sentence aloud, let the rhythm settle into your memory instead of rushing through rules.',
    createdAt: 1700000000000,
  },
]
