import type { VocabItem } from '../types'

// ============================================================
// 英语「一通百通」底层总纲：四大总律 + 格林定律血缘暗道 + 24 母词根星系
// 理念：学会古琴就会古筝，学会箫就会笛子——打通底层总律，而非机械死背
// ============================================================

export interface GrandAxiom {
  id: string
  number: string
  title: string
  metaphor: string       // 一句话类比（如古琴/古筝式通感）
  essence: string        // 核心第一性原理
  unlocks: {
    domain: string       // 语音 / 拼写 / 词汇 / 语法 / 写作 / 文学
    phenomenon: string
    whySameLaw: string
  }[]
}

export const FOUR_GRAND_AXIOMS: GrandAxiom[] = [
  {
    id: 'axiom-stress',
    number: '总纲一',
    title: '声学经济律（能量集中，弱者塌缩）',
    metaphor: '如箫笛气柱共鸣：一口气全聚在核心音位，余音自然省力滑过',
    essence:
      '英语是「重音计时（Stress-Timed）」语言：说话人把绝大部分声学能量砸在重读音节上，一切非重读音节、虚词、费力的辅音组合都会因口腔省力而弱化、连读或历史脱落。',
    unlocks: [
      {
        domain: '单词读音',
        phenomenon: '为什么 a/e/i/o/u 一旦不重读全变成含糊的 /ə/（Schwa）？',
        whySameLaw: '能量被重音抢光了，口腔肌肉彻底放松回到中立位，发出的就是省力的 /ə/。',
      },
      {
        domain: '拼写历史',
        phenomenon: '为什么 light 的 gh、know 的 k、write 的 w 都不发音？',
        whySameLaw: '几百年口语高速运转中，费力的喉擦音和词首双辅音自然省力脱落，只留印刷拼写作化石。',
      },
      {
        domain: '母语听力',
        phenomenon: '为什么老外说话像粘在一起（turn‿it‿on / not‿at‿all）？',
        whySameLaw: '为了保持重音之间节拍等距，介词/冠词/代词被极速压缩并牵手连读。',
      },
      {
        domain: '诗歌美学',
        phenomenon: '为什么英文诗不讲究中文四声平仄，而是讲究抑扬格心跳（da-DUM）？',
        whySameLaw: '轻重音节的天然落差就是英语的音乐基因——莎士比亚和弗罗斯特只是把这种日常呼吸排成了乐谱。',
      },
    ],
  },
  {
    id: 'axiom-morpheme',
    number: '总纲二',
    title: '词素裂变律（12方向 × 母根意象 × 三层血统）',
    metaphor: '如汉字偏旁与五声音阶转调：认透 1 个母根，瞬间裂变 20 个同源词',
    essence:
      '英语词汇绝非一万个孤立符号，而是「12 个空间方向前缀 × 核心物理动作母根 × 词性后缀」的精密代数，外加古英语（具象温热）、法语（优雅社交）、拉丁/希腊语（冷静精密）三层电梯，以及格林定律连接古今血缘。',
    unlocks: [
      {
        domain: '百词提速',
        phenomenon: '如何不再机械死背，一次串记 10～20 个高阶词？',
        whySameLaw: '记住 spir = 呼吸，搭配 in-/ex-/con-/ad-/re-，inspire / expire / conspire / aspire / respire 瞬间全部自明！',
      },
      {
        domain: '格林暗道',
        phenomenon: '为什么 heart（心）和 record（记录）、foot（脚）和 pedal（踏板）竟是亲戚？',
        whySameLaw: '格林定律（k↔h, p↔f, d↔t）揭示：古英语常用词与拉丁学术词本是同一印欧祖先的分枝！record 就是 re(回)+cord(心)。',
      },
      {
        domain: '原版猜词',
        phenomenon: '读原版书遇到陌生 12 字母长词，如何不查词典猜对八成？',
        whySameLaw: '切出方向前缀和母根画面，立刻锁定动作方向与褒贬情感，根本不必中断阅读心流。',
      },
      {
        domain: '文学选词',
        phenomenon: '为什么海明威和莎士比亚在情感最高潮处总用单音节古英语词？',
        whySameLaw: '拉丁词长而冷静适合说理，古英语短词滚烫直击心脏——顶级作家靠「三层血统切换」控制文字温度。',
      },
    ],
  },
  {
    id: 'axiom-architecture',
    number: '总纲三',
    title: '形合建筑律（焦点先出，唯一主干，配件后挂）',
    metaphor: '如哥特式教堂梁柱结构：一根唯一承重主梁立在最前，所有拱券往后挂接',
    essence:
      '与中文「意合水墨留白」相反，英语是严格的「形合建筑」：每个句子必须且只能有 1 套「主语 + 真谓语」主梁；核心信息抢先特写，一切长修饰、从句与非谓语全部按逻辑链条挂在后面。',
    unlocks: [
      {
        domain: '基础句型',
        phenomenon: '为什么英语不能说 "I happy" 或 "I am agree"？',
        whySameLaw: '形容词没动词引擎必须用 be 通电；实义动词自带引擎不可双引擎冲突——皆源于「唯一谓语主梁」。',
      },
      {
        domain: '长难句手术',
        phenomenon: '三大从句和非谓语（to do / doing / done）怎么一刀看透？',
        whySameLaw: '其他动词想进门必须卸引擎变成零件（非谓语），或用连词打包降格成大名词/大形容词/大副词（从句）。',
      },
      {
        domain: '写信与议论',
        phenomenon: '为什么英文书信和专八作文第一句就要直奔主题，不能先绕圈铺垫？',
        whySameLaw: '「头轻脚重、焦点前置」从短语一路贯穿到段落与整封信——先亮结论主干，再层层展开细节证据。',
      },
      {
        domain: '中西文学差',
        phenomenon: '为什么唐诗无主语最空灵，英文名著却靠精密代词与圆周句造出史诗感？',
        whySameLaw: '中文以「意合留白」见长，英文以「形合张力与延迟落锤」见长——换一把审美尺子，方知两家各臻其极。',
      },
    ],
  },
  {
    id: 'axiom-distance',
    number: '总纲四',
    title: '距离隐喻律（空间距离 = 时间 = 礼貌 = 真实度）',
    metaphor: '一把标尺量遍四重维度：越往后退一格，离「此刻的现实」就越远',
    essence:
      '人类大脑用最直观的「物理空间距离」来编码抽象概念。英语把「向后退一步（过去式形态 / 空间介词）」同时复用到时间轴、人际礼貌与心理真实度四个领域，彻底统一了四大语法难点！',
    unlocks: [
      {
        domain: '介词空间→时间',
        phenomenon: '为什么 at 8:00 / on Monday / in May 和空间里 at/on/in 完全一致？',
        whySameLaw: '点（at）、平面（on）、容器内部（in）、穿透（through）从三维几何直接平移到一维时间轴。',
      },
      {
        domain: '动词时间距离',
        phenomenon: '现在式 do → 过去式 did 的本质是什么？',
        whySameLaw: '往时间轴后退一格，表示动作离「此刻说话这一秒」已经有段距离（已封存的过去）。',
      },
      {
        domain: '人际礼貌距离',
        phenomenon: '为什么 "Could you help me?" 比 "Can you help me?" 礼貌得多？',
        whySameLaw: '这里 could 并非过去时间，而是借「后退一格」在人际心理上退半步，给对方留出体面拒绝的空间！',
      },
      {
        domain: '虚拟现实距离',
        phenomenon: '为什么「如果我现在是鸟」偏要用过去式 "If I were a bird"？',
        whySameLaw: '与现在事实相反 → 后退一格用过去式；与过去事实相反 → 再退一格用 had done！四座语法大山原是同一条定律！',
      },
    ],
  },
]

// ============================================================
// 12 个万能空间方向前缀（学会这 12 个，任意母词根立刻裂变！）
// ============================================================

export interface UniversalPrefix {
  prefix: string
  variants: string
  direction: string
  physicalImage: string
  sample: string
}

export const UNIVERSAL_PREFIXES: UniversalPrefix[] = [
  { prefix: 're-', variants: 're-', direction: '向后 / 再次', physicalImage: '转身回头或重来一遍', sample: 'respect(回头看→尊重) · record(记回心)' },
  { prefix: 'in-', variants: 'in- / im- / il-', direction: '向内 / 否定', physicalImage: '走进内部，或在前面打叉', sample: 'inspect(往里看) · inspire(吹入气息)' },
  { prefix: 'ex-', variants: 'ex- / e- / ef-', direction: '向外 / 脱离', physicalImage: '从里面掏出来、透出来', sample: 'evidence(显露可见) · expire(呼出末气)' },
  { prefix: 'pro-', variants: 'pro-', direction: '向前 / 支持', physicalImage: '朝正前方迈出一步', sample: 'prospect(往前看→前景) · progress(向前走)' },
  { prefix: 'pre-', variants: 'pre-', direction: '在时间之前', physicalImage: '事情发生前先准备好', sample: 'predict(提前说→预测) · prescribe(先写→处方)' },
  { prefix: 'per-', variants: 'per-', direction: '穿透 / 彻底', physicalImage: '从一端一路扎穿到另一端', sample: 'perspective(穿透看→视角) · persist(站到底)' },
  { prefix: 'trans-', variants: 'trans- / tra-', direction: '跨过 / 转换', physicalImage: '跨过河岸进入另一边', sample: 'transport(跨界运) · transform(跨形态变形)' },
  { prefix: 'con-', variants: 'con- / com- / co-', direction: '共同 / 聚拢', physicalImage: '几股力量收束到一起', sample: 'conspire(共呼吸→密谋) · compose(放一起→创作)' },
  { prefix: 'sub-', variants: 'sub- / sup- / sus-', direction: '在下方 / 次级', physicalImage: '托在底下或藏在下面', sample: 'support(底下托住) · suspect(底下暗看→怀疑)' },
  { prefix: 'de-', variants: 'de-', direction: '向下 / 去除', physicalImage: '往下压低、剥落或彻底落笔', sample: 'describe(逐笔写下) · depress(往下压→沮丧)' },
  { prefix: 'dis-', variants: 'dis- / di- / dif-', direction: '分开 / 散开', physicalImage: '从中心往四面拆散', sample: 'distract(把注意力拉散) · differ(朝不同方向带)' },
  { prefix: 'ad-', variants: 'ad- / ac- / ap- / at-', direction: '朝向 / 贴近', physicalImage: '带着箭头直奔目标而去', sample: 'attract(朝自己拉→吸引) · accord(心朝一处→一致)' },
]

// ============================================================
// 格林定律与元音变调（古英语日常词 ↔ 拉丁学术词的秘密血缘桥）
// ============================================================

export interface GrimmBridge {
  law: string
  soundShift: string
  oldEnglish: string
  latinRoot: string
  meaning: string
  familyWords: { word: string; zh: string; formula: string }[]
  ahaNote: string
}

export const GRIMM_BRIDGES: GrimmBridge[] = [
  {
    law: '格林定律 · k / c ↔ h',
    soundShift: '拉丁硬音 c/k ↔ 古英语气音 h',
    oldEnglish: 'heart（心）',
    latinRoot: 'cord / card',
    meaning: '心脏、情感核心',
    familyWords: [
      { word: 'record', zh: '记录；唱片', formula: 're-(回到) + cord(心) → 记回到心里' },
      { word: 'accord', zh: '一致；协议', formula: 'ac-(朝向) + cord(心) → 心往一处想' },
      { word: 'discord', zh: '不和；刺耳', formula: 'dis-(分开) + cord(心) → 离心离德' },
      { word: 'cordial', zh: '衷心的；热忱的', formula: 'cord(心) + -ial → 发自内心的' },
      { word: 'courage', zh: '勇气', formula: 'cour(古法语心) + -age → 内心的力量' },
    ],
    ahaNote: '记住 heart = cord，以后看到 record（记回心里）和 courage（心的力量）永远不会再当作死词去背！',
  },
  {
    law: '格林定律 · p ↔ f',
    soundShift: '拉丁爆破 p ↔ 古英语擦音 f',
    oldEnglish: 'foot（脚）',
    latinRoot: 'ped / pod',
    meaning: '脚、步伐',
    familyWords: [
      { word: 'pedal', zh: '踏板', formula: 'ped(脚) + -al → 脚踩的部件' },
      { word: 'pedestrian', zh: '行人；平淡的', formula: 'ped(脚) → 靠双脚走路的人' },
      { word: 'expedition', zh: '远征；探险', formula: 'ex-(挣脱) + ped(脚) → 迈开双脚出发' },
      { word: 'impede', zh: '阻碍；妨碍', formula: 'im-(进入) + ped(脚) → 绊住双脚' },
    ],
    ahaNote: '同理：father ↔ paternal(父系的)，fish ↔ Pisces(双鱼座)，full ↔ plenty(充裕)——全是 p ↔ f 的千年变声！',
  },
  {
    law: '格林定律 · k / c ↔ h',
    soundShift: '拉丁硬音 c ↔ 古英语气音 h',
    oldEnglish: 'head（头）',
    latinRoot: 'cap / capit',
    meaning: '头、首领、顶端',
    familyWords: [
      { word: 'capital', zh: '首都；资本；大写', formula: 'capit(头) + -al → 一国之首 / 资金头寸' },
      { word: 'captain', zh: '船长；队长', formula: 'capt(头) → 带头的人' },
      { word: 'chapter', zh: '章节', formula: '古法语变体 → 书的每个「小标题头」' },
      { word: 'escape', zh: '逃脱', formula: 'ex-(脱掉) + cape(斗篷头罩) → 金蝉脱壳' },
    ],
    ahaNote: 'capital 既是「首都」又是「大写字母」又是「本金」，看似风马牛不相及，归到「头（head）」一个画面里瞬间全通！',
  },
  {
    law: '格林定律 · d ↔ t',
    soundShift: '拉丁浊音 d ↔ 古英语清音 t',
    oldEnglish: 'two（二）/ tooth（牙）',
    latinRoot: 'du / dent',
    meaning: '双倍 / 牙齿',
    familyWords: [
      { word: 'dual', zh: '双重的', formula: 'du(二) + -al → 两重并存' },
      { word: 'doubt', zh: '怀疑', formula: 'du(二) → 心里分成两个念头摇摆不定！' },
      { word: 'dentist', zh: '牙医', formula: 'dent(牙) + -ist → 治牙专家' },
      { word: 'indent', zh: '首行缩进；锯齿凹口', formula: 'in-(向内) + dent(牙) → 像牙咬进去一道缺口' },
    ],
    ahaNote: '看 doubt（怀疑）的画面：心里「一分为二」拿不定主意！中间不发音的 b 是文艺复兴学者为了纪念拉丁源 dubitare 特意塞进去的。',
  },
  {
    law: '印欧元音变调（Ablaut）',
    soundShift: '辅音骨架不变，只换元音声部（如乐曲转调）',
    oldEnglish: 'sing / bind / sit / live',
    latinRoot: '元音 a·e·i·o·u 内部转调',
    meaning: '同一动作的名词/动词/时态分化',
    familyWords: [
      { word: 'sing → song', zh: '唱 → 歌', formula: '骨架 s-ng 不变，i 转 o 变名词' },
      { word: 'bind → bond / band', zh: '绑 → 纽带 / 乐队', formula: '骨架 b-nd 不变，绑在一起的关系' },
      { word: 'bleed → blood', zh: '流血 → 血', formula: '骨架 bl-d 不变，长元音变短变名词' },
      { word: 'breathe → breath', zh: '呼吸(动) → 气息(名)', formula: '哑音 e 退场，元音变短、浊 /ð/ 变清 /θ/' },
    ],
    ahaNote: '英语不规则变化（sing-sang-sung, speak-spoke-speech）绝非胡乱拼凑，而是几千年前印欧语靠「元音转调」区分词性的音乐遗迹！',
  },
]

// ============================================================
// 24 个高频母词根星系（一通百通核心引擎：记 1 根 → 推导整片星系！）
// ============================================================

export interface ConstellationMember {
  word: string
  formula: string
  zh: string
  deducePrompt: string // 用于「举一反三推词测试」的构词线索（不含直接中文答案）
}

export interface RootConstellation {
  id: string
  root: string
  origin: string
  coreImage: string       // 1 句直击灵魂的物理画面
  oldEnglishKin?: string  // 与之呼应的日常古英语简单词
  whyUnifies: string      // 为什么懂这个根就能一通百通
  matchPatterns: string[] // 用于从 10,000 词库动态聚合更多同族词！
  coreMembers: ConstellationMember[]
}

export const ROOT_CONSTELLATIONS: RootConstellation[] = [
  {
    id: 'c-spec',
    root: 'spec / spic',
    origin: '拉丁语 specere',
    coreImage: '把目光投向某处仔细「看」',
    oldEnglishKin: '日常对应：see / look',
    whyUnifies: '记住「看」这一个动作镜头，只要在前面换不同的空间方向前缀，20 多个四六级到专八高频词立刻自动推导出来。',
    matchPatterns: ['spect', 'spic'],
    coreMembers: [
      { word: 'respect', formula: 're-(回头再) + spect(看)', zh: '尊重；敬重', deducePrompt: 're-(回头再) + spect(看) → 值得回头多看一眼' },
      { word: 'inspect', formula: 'in-(往里) + spect(看)', zh: '检查；视察', deducePrompt: 'in-(往里) + spect(看) → 凑近内部细看' },
      { word: 'prospect', formula: 'pro-(往前) + spect(看)', zh: '前景；展望', deducePrompt: 'pro-(往前) + spect(看) → 向前望见的风景' },
      { word: 'perspective', formula: 'per-(穿透) + spect(看) + -ive', zh: '视角；透视法', deducePrompt: 'per-(穿透整个空间) + spect(看)' },
      { word: 'suspect', formula: 'sus-(在下方) + pect(看)', zh: '怀疑；嫌疑人', deducePrompt: 'sub/sus-(从下方斜着暗看) + spect(看)' },
      { word: 'aspect', formula: 'a-(朝向某面) + spect(看)', zh: '方面；面貌', deducePrompt: 'ad/a-(朝向某个角度) + spect(看)' },
      { word: 'retrospect', formula: 'retro-(向后) + spect(看)', zh: '回顾；追忆', deducePrompt: 'retro-(向后方回望) + spect(看)' },
      { word: 'conspicuous', formula: 'con-(共同) + spic(看) + -uous', zh: '显眼的；引人注目的', deducePrompt: 'con-(大家一起) + spic(能看见的)' },
    ],
  },
  {
    id: 'c-spir',
    root: 'spir',
    origin: '拉丁语 spirare',
    coreImage: '空气进出胸膛的「呼吸 / 气息 / 灵魂」',
    oldEnglishKin: '日常对应：breathe / soul',
    whyUnifies: '西方古代认为「呼吸 = 生命与灵魂」。懂了这 1 个「吹气/呼吸」意象，灵感、志向、过期、密谋、流汗这 6 个看似毫不相干的高阶词瞬间变成同一幅画！',
    matchPatterns: ['spir'],
    coreMembers: [
      { word: 'spirit', formula: 'spir(气息/生命) + -it', zh: '精神；灵魂', deducePrompt: '人活着时胸中流动的那股生命气息' },
      { word: 'inspire', formula: 'in-(吹入) + spir(气息)', zh: '启发；赋予灵感', deducePrompt: 'in-(往灵魂里) + spir(吹进一口神圣气息)' },
      { word: 'aspire', formula: 'a-(朝高处) + spir(呼吸/渴望)', zh: '渴望；立志追求', deducePrompt: 'ad/a-(朝高处翘首) + spir(屏息渴望)' },
      { word: 'expire', formula: 'ex-(呼出) + spir(最后一口气)', zh: '到期；失效；逝去', deducePrompt: 'ex-(向外彻底呼出) + spir(最后一口气)' },
      { word: 'conspire', formula: 'con-(一起) + spir(呼吸)', zh: '密谋；共谋', deducePrompt: 'con-(几个人凑在一起) + spir(轻声共同呼吸)' },
      { word: 'perspire', formula: 'per-(穿透皮肤) + spir(气息)', zh: '出汗', deducePrompt: 'per-(穿透毛孔) + spir(透出热气水珠)' },
    ],
  },
  {
    id: 'c-duc',
    root: 'duc / duct',
    origin: '拉丁语 ducere',
    coreImage: '伸手牵着往前「引导 / 带领」',
    oldEnglishKin: '日常对应：lead',
    whyUnifies: '从教育、生产、减少到逻辑演绎，底层全都是「往哪个方向牵引」。学会 1 个 lead 画面，串通 15 个学术与核心动词。',
    matchPatterns: ['duct', 'duce', 'ducat'],
    coreMembers: [
      { word: 'educate', formula: 'e-(从内部出来) + duc(引导) + -ate', zh: '教育；培养', deducePrompt: 'e-(往外) + duc(把人内在潜能引导出来)' },
      { word: 'produce', formula: 'pro-(向前) + duc(引出)', zh: '生产；产生', deducePrompt: 'pro-(往前推出台前) + duc(引出)' },
      { word: 'reduce', formula: 're-(往回) + duc(拉回)', zh: '减少；缩减', deducePrompt: 're-(往回退缩) + duc(引导)' },
      { word: 'introduce', formula: 'intro-(往里面) + duc(领进)', zh: '介绍；引入', deducePrompt: 'intro-(领进门里认识) + duc(引导)' },
      { word: 'conduct', formula: 'con-(共同) + duct(带领)', zh: '指挥；引导；行为', deducePrompt: 'con-(把乐队/事情合在一起) + duct(引导)' },
      { word: 'deduce', formula: 'de-(从上往下) + duc(推导)', zh: '演绎；推断', deducePrompt: 'de-(从总原理往下) + duc(一步步引出结论)' },
    ],
  },
  {
    id: 'c-vid',
    root: 'vid / vis',
    origin: '拉丁语 videre',
    coreImage: '眼睛清晰「看见」并洞悉全貌',
    oldEnglishKin: '日常对应：see / view',
    whyUnifies: 'evidence（证据）、provide（提供）、revise（修订）、envy（嫉妒）全都长在同一棵「看见」树上——看懂构词，绝不再死背！',
    matchPatterns: ['vid', 'vis'],
    coreMembers: [
      { word: 'evidence', formula: 'e-(出来) + vid(看见) + -ence', zh: '证据；根据', deducePrompt: 'e-(摆到明面上) + vid(一眼看得见的东西)' },
      { word: 'provide', formula: 'pro-(提前) + vid(看到)', zh: '提供；预备', deducePrompt: 'pro-(提前) + vid(预见到需要而早早备好)' },
      { word: 'revise', formula: 're-(再次) + vis(审视)', zh: '修改；复习', deducePrompt: 're-(回头再) + vis(仔细看一遍改好)' },
      { word: 'supervise', formula: 'super-(从上方) + vis(看)', zh: '监督；指导', deducePrompt: 'super-(站在高处) + vis(向下看管)' },
      { word: 'visible', formula: 'vis(看见) + -ible(能够)', zh: '看得见的；明显的', deducePrompt: 'vis(看) + -ible(能够被…的)' },
      { word: 'vision', formula: 'vis(看) + -ion(名词)', zh: '视力；远见；愿景', deducePrompt: '眼睛看到的画面 + 心眼看到的远景' },
    ],
  },
  {
    id: 'c-fer',
    root: 'fer',
    origin: '拉丁语 ferre',
    coreImage: '双手「承载 / 带来 / 搬向某处」',
    oldEnglishKin: '日常对应：bear / carry（格林定律 p/b↔f！）',
    whyUnifies: '注意格林定律暗道：古英语 bear（承受/带来）与拉丁 fer 是亲兄弟！懂了「往哪儿带」，prefer / refer / suffer / differ / infer / transfer 一举拿下！',
    matchPatterns: ['fer'],
    coreMembers: [
      { word: 'prefer', formula: 'pre-(在前面) + fer(放置/带来)', zh: '更喜欢；宁愿', deducePrompt: 'pre-(摆在更靠前的位置) + fer(拿起来)' },
      { word: 'refer', formula: 're-(带回) + fer(带去)', zh: '提及；参考', deducePrompt: 're-(把思路带回到某个出处) + fer' },
      { word: 'transfer', formula: 'trans-(跨过) + fer(搬去)', zh: '转移；调动', deducePrompt: 'trans-(跨到另一边) + fer(搬运)' },
      { word: 'suffer', formula: 'suf-(在底下) + fer(硬扛承载)', zh: '遭受；忍受', deducePrompt: 'sub/suf-(压在底下) + fer(咬牙扛着)' },
      { word: 'differ', formula: 'dif-(向两边散开) + fer(带走)', zh: '不同；有分歧', deducePrompt: 'dis/dif-(朝相反方向) + fer(带开)' },
      { word: 'infer', formula: 'in-(向内部) + fer(带入推论)', zh: '推断；推知', deducePrompt: 'in-(从线索往结论里) + fer(带出判断)' },
    ],
  },
  {
    id: 'c-pos',
    root: 'pos / pon',
    origin: '拉丁语 ponere',
    coreImage: '稳稳「放置 / 摆放」到某个位置',
    oldEnglishKin: '日常对应：put / place',
    whyUnifies: '作文/作曲（compose）、揭露（expose）、提议（propose）、反对（oppose）、假设（suppose）全只是「把东西放在哪里」的空间游戏！',
    matchPatterns: ['pos', 'pon'],
    coreMembers: [
      { word: 'compose', formula: 'com-(一起) + pos(摆放)', zh: '组成；写作；作曲', deducePrompt: 'com-(把音符或字句放到一起) + pos' },
      { word: 'expose', formula: 'ex-(外面) + pos(放置)', zh: '暴露；揭露；接触', deducePrompt: 'ex-(放到露天外面给人看) + pos' },
      { word: 'propose', formula: 'pro-(向前) + pos(摆出)', zh: '提议；求婚', deducePrompt: 'pro-(摆到大家面前讨论) + pos' },
      { word: 'oppose', formula: 'op-(对面) + pos(放置)', zh: '反对；对抗', deducePrompt: 'ob/op-(摆在正对面顶着) + pos' },
      { word: 'suppose', formula: 'sup-(在底下) + pos(放作基础)', zh: '假设；猜想', deducePrompt: 'sub/sup-(垫在底下当作前提) + pos' },
      { word: 'deposit', formula: 'de-(往下) + pos(放稳)', zh: '存款；沉淀；押金', deducePrompt: 'de-(往下放进银行或河底) + pos' },
    ],
  },
  {
    id: 'c-mit',
    root: 'mit / miss',
    origin: '拉丁语 mittere',
    coreImage: '像发箭或寄信一样「送出 / 派遣」',
    oldEnglishKin: '日常对应：send',
    whyUnifies: '英文极高频词根！换前缀看「往哪儿送」，许可、承认、提交、传播、解雇、使命全是一个动作的投影。',
    matchPatterns: ['mit', 'miss'],
    coreMembers: [
      { word: 'admit', formula: 'ad-(朝里) + mit(放行送入)', zh: '承认；准许进入', deducePrompt: 'ad-(朝向里面) + mit(允许送进来)' },
      { word: 'permit', formula: 'per-(穿过) + mit(放行)', zh: '允许；许可证', deducePrompt: 'per-(一路放行通过) + mit(送)' },
      { word: 'submit', formula: 'sub-(在下方) + mit(送交)', zh: '提交；屈服', deducePrompt: 'sub-(放到上位者手下) + mit(递交)' },
      { word: 'transmit', formula: 'trans-(跨过) + mit(发送)', zh: '传输；传播', deducePrompt: 'trans-(跨越空间) + mit(发送信号)' },
      { word: 'dismiss', formula: 'dis-(散开) + miss(打发走)', zh: '解散；解雇；打消', deducePrompt: 'dis-(往四处散开) + miss(送走)' },
      { word: 'mission', formula: 'miss(派遣) + -ion', zh: '使命；任务', deducePrompt: '被郑重「派遣出去」要完成的事' },
    ],
  },
  {
    id: 'c-vert',
    root: 'vert / vers',
    origin: '拉丁语 vertere',
    coreImage: '像车轮或书页一样「旋转 / 转向」',
    oldEnglishKin: '日常对应：turn',
    whyUnifies: '连「诗歌（verse = 写到行尾折返换行！）」「宇宙（universe = 万物朝向一处旋转！）」和「对话（conversation = 来回转向交流）」全藏在这个「转」字里！',
    matchPatterns: ['vert', 'vers'],
    coreMembers: [
      { word: 'verse', formula: 'vers(行尾折返转行)', zh: '诗行；韵文', deducePrompt: '写诗到格律尽头「折返换行」的文字' },
      { word: 'universe', formula: 'uni-(合一) + vers(旋转)', zh: '宇宙；万物', deducePrompt: 'uni-(归一) + vers(旋转成一体的天地)' },
      { word: 'convert', formula: 'con-(彻底) + vert(转变)', zh: '转变；转化', deducePrompt: 'con-(彻底) + vert(转向新形态)' },
      { word: 'reverse', formula: 're-(向后) + vers(转)', zh: '倒转；相反的', deducePrompt: 're-(往反方向) + vers(转回去)' },
      { word: 'diverse', formula: 'di-(朝各处) + vers(转开)', zh: '多样的；不同的', deducePrompt: 'dis/di-(各自转向不同方向) + vers' },
      { word: 'controversy', formula: 'contro-(相反) + vers(转向)', zh: '争议；论战', deducePrompt: 'contra-(针锋相对) + vers(各执一端)' },
    ],
  },
  {
    id: 'c-tract',
    root: 'tract',
    origin: '拉丁语 trahere',
    coreImage: '用绳子「拉 / 拖 / 牵引」',
    oldEnglishKin: '日常对应：pull / draw',
    whyUnifies: '吸引（往自己拉）、分心（往两边拉散）、抽象（把本质从杂乱中拉出来）、合同（把双方拉到一起）——一幅「拉拽」画面全盘贯通！',
    matchPatterns: ['tract'],
    coreMembers: [
      { word: 'attract', formula: 'at-(朝向自己) + tract(拉)', zh: '吸引', deducePrompt: 'ad/at-(朝向自己) + tract(拉过来)' },
      { word: 'distract', formula: 'dis-(拉散) + tract(拉)', zh: '使分心；分散注意', deducePrompt: 'dis-(往四处拆开) + tract(拉走注意力)' },
      { word: 'extract', formula: 'ex-(出来) + tract(拉出)', zh: '提取；摘录', deducePrompt: 'ex-(从里面往外) + tract(拉出来)' },
      { word: 'abstract', formula: 'abs-(脱离具体) + tract(抽出)', zh: '抽象的；摘要', deducePrompt: 'ab-(离开具体表象) + tract(抽离出核心)' },
      { word: 'contract', formula: 'con-(一起) + tract(拉紧)', zh: '合同；收缩', deducePrompt: 'con-(把双方拉到一起签字，或把物体拉紧变小)' },
      { word: 'trace', formula: '拉丁变体（拖过留下的痕）', zh: '痕迹；追溯', deducePrompt: '东西从地面拖拉过去留下的印记' },
    ],
  },
  {
    id: 'c-sta',
    root: 'sta / sist',
    origin: '拉丁语 stare / sistere',
    coreImage: '双脚踩稳大地「站立 / 立足」',
    oldEnglishKin: '日常对应：stand / stay',
    whyUnifies: '存在（站出来）、坚持（站在里面/站到底）、抵抗（站在对面）、协助（站在身旁）——全是「站在哪里」的精准几何！',
    matchPatterns: ['sist', 'stat', 'stab'],
    coreMembers: [
      { word: 'exist', formula: 'ex-(出来) + sist(站立)', zh: '存在；生存', deducePrompt: 'ex-(走出来) + sist(稳稳立在世间)' },
      { word: 'insist', formula: 'in-(站在里面不动) + sist(站)', zh: '坚持；坚决要求', deducePrompt: 'in-(牢牢站在立场里) + sist(绝不挪步)' },
      { word: 'persist', formula: 'per-(始终贯穿) + sist(站立)', zh: '持续坚持；毅力', deducePrompt: 'per-(从头到尾贯穿) + sist(站稳到底)' },
      { word: 'resist', formula: 're-(反向顶住) + sist(站)', zh: '抵抗；抗拒', deducePrompt: 're-(顶着反方向) + sist(稳稳站住)' },
      { word: 'assist', formula: 'as-(贴近身旁) + sist(站立)', zh: '协助；帮助', deducePrompt: 'ad/as-(站到你身边撑着你) + sist' },
      { word: 'consist', formula: 'con-(共同) + sist(立成一体)', zh: '由…组成；在于', deducePrompt: 'con-(各部分一起站立构成) + sist' },
    ],
  },
  {
    id: 'c-cap',
    root: 'cap / cept / ceiv',
    origin: '拉丁语 capere',
    coreImage: '伸出手掌牢牢「抓 / 拿 / 接住」',
    oldEnglishKin: '日常对应：take / catch',
    whyUnifies: '概念（concept = 把零散事物抓进脑海合成一体！）、感知（perceive = 穿透感官抓到！）、接受、例外、欺骗——同源三变体 cap/cept/ceiv 一次打通！',
    matchPatterns: ['cept', 'ceiv', 'capt', 'capab'],
    coreMembers: [
      { word: 'accept', formula: 'ac-(朝自己) + cept(接住)', zh: '接受；认可', deducePrompt: 'ad/ac-(朝自己伸手) + cept(稳稳接住)' },
      { word: 'except', formula: 'ex-(拿出外面) + cept(抓)', zh: '除了…之外', deducePrompt: 'ex-(从堆里单独抓到外面) + cept' },
      { word: 'concept', formula: 'con-(合拢) + cept(抓取)', zh: '概念；观念', deducePrompt: 'con-(把零散特征一把抓进脑中) + cept' },
      { word: 'perceive', formula: 'per-(穿透) + ceiv(抓获)', zh: '察觉；感知；领悟', deducePrompt: 'per-(穿透表象) + ceiv(在心里抓住)' },
      { word: 'receive', formula: 're-(回手) + ceiv(接拿)', zh: '收到；接待', deducePrompt: 're-(迎回去) + ceiv(拿进手里)' },
      { word: 'capable', formula: 'cap(抓得住) + -able(能)', zh: '有能力的；胜任的', deducePrompt: 'cap(能牢牢拿捏住局面) + -able' },
    ],
  },
  {
    id: 'c-tend',
    root: 'tend / tens / tent',
    origin: '拉丁语 tendere',
    coreImage: '像拉满弓弦一样「伸展 / 绷紧 / 趋向」',
    oldEnglishKin: '日常对应：stretch',
    whyUnifies: '专注出席（把心弦伸向某处）、延伸（往外拉长）、意图（心朝内伸展）、紧张（弦绷紧了）——一根弓弦打通 15 词！',
    matchPatterns: ['tend', 'tens', 'tent'],
    coreMembers: [
      { word: 'attend', formula: 'at-(朝向) + tend(伸展心弦)', zh: '出席；专心照料', deducePrompt: 'ad/at-(朝向目标) + tend(把注意力伸过去)' },
      { word: 'extend', formula: 'ex-(向外) + tend(拉长)', zh: '延伸；扩展；延期', deducePrompt: 'ex-(往边界之外) + tend(继续伸展)' },
      { word: 'intend', formula: 'in-(向内) + tend(心之所向)', zh: '打算；意欲', deducePrompt: 'in-(在心里朝着某方向) + tend(伸展意图)' },
      { word: 'pretend', formula: 'pre-(在前面) + tend(扯开帘子)', zh: '假装；伪装', deducePrompt: 'pre-(在身前) + tend(拉起一块遮挡布)' },
      { word: 'tension', formula: 'tens(绷紧) + -ion', zh: '紧张；张力', deducePrompt: '弓弦拉满时的物理与心理绷紧感' },
      { word: 'intense', formula: 'in-(加强) + tens(绷紧)', zh: '强烈的；专注的', deducePrompt: '能量高度绷紧集中的状态' },
    ],
  },
  {
    id: 'c-ced',
    root: 'ced / ceed / cess',
    origin: '拉丁语 cedere',
    coreImage: '迈步「前行 / 走过 / 让步」',
    oldEnglishKin: '日常对应：go / walk',
    whyUnifies: '成功（succeed = 从底层一步步走上去！）、祖先（ancestor = 走在前面的人！）、超过、进程、入口——全部来自同一脚步！',
    matchPatterns: ['ceed', 'cede', 'cess'],
    coreMembers: [
      { word: 'proceed', formula: 'pro-(向前) + ceed(迈步)', zh: '继续进行；前进', deducePrompt: 'pro-(朝前) + ceed(迈开步子走)' },
      { word: 'succeed', formula: 'suc-(从下往上) + ceed(走到位)', zh: '成功；继承', deducePrompt: 'sub/suc-(紧接着从下往上) + ceed(走上去)' },
      { word: 'exceed', formula: 'ex-(越出) + ceed(走)', zh: '超过；超越', deducePrompt: 'ex-(走出边界之外) + ceed' },
      { word: 'precede', formula: 'pre-(在前面) + cede(走)', zh: '领先于；先于', deducePrompt: 'pre-(走在别人前面) + cede' },
      { word: 'access', formula: 'ac-(朝向) + cess(走近)', zh: '通道；接近；使用权', deducePrompt: 'ad/ac-(朝目标走进去的路) + cess' },
      { word: 'ancestor', formula: 'ante-(更早之前) + cest(走过) + -or', zh: '祖先；先辈', deducePrompt: 'ante-(早在我们之前) + cest(走过人生的人)' },
    ],
  },
  {
    id: 'c-press',
    root: 'press',
    origin: '拉丁语 premere',
    coreImage: '用手掌实实在在「按压 / 挤压」',
    oldEnglishKin: '日常对应：push / squeeze',
    whyUnifies: '表达（把心声压出来）、印象（压在心上的印记）、沮丧（被压下去）、镇压——四面八方一「压」全懂！',
    matchPatterns: ['press'],
    coreMembers: [
      { word: 'express', formula: 'ex-(出来) + press(挤出)', zh: '表达；特快', deducePrompt: 'ex-(把内心的思想情感向外) + press(压出来)' },
      { word: 'impress', formula: 'im-(往里) + press(压印)', zh: '给…深刻印象', deducePrompt: 'in/im-(往心里) + press(深深压下一枚印记)' },
      { word: 'depress', formula: 'de-(往下) + press(按压)', zh: '使沮丧；压低', deducePrompt: 'de-(把情绪或经济往下) + press(按下去)' },
      { word: 'suppress', formula: 'sup-(按在底下) + press(压)', zh: '压抑；镇压', deducePrompt: 'sub/sup-(死死按在底下不让冒头) + press' },
      { word: 'oppress', formula: 'op-(迎面重压) + press(压)', zh: '压迫；使沉重', deducePrompt: 'ob/op-(重重压在人身上) + press' },
      { word: 'pressure', formula: 'press(压) + -ure', zh: '压力；压强', deducePrompt: '持续按压产生的物理或心理力量' },
    ],
  },
  {
    id: 'c-lum',
    root: 'lum / luc / clar',
    origin: '拉丁语 lumen / lucere / clarus',
    coreImage: '「光亮 / 澄澈 / 照透黑暗」',
    oldEnglishKin: '日常对应：light / clear',
    whyUnifies: '写文章与读文学最常碰见的高雅词家族：illuminate（照亮/阐明）、lucid（清澈明晰）、illustrate（举例阐明）、clarity（澄明）全是一束光！',
    matchPatterns: ['lumin', 'lucid', 'lustr', 'clar'],
    coreMembers: [
      { word: 'illuminate', formula: 'il-(向里) + lumin(光) + -ate', zh: '照亮；阐明；启发', deducePrompt: 'in/il-(把光打进去) + lumin(光亮)' },
      { word: 'lucid', formula: 'luc(光/透亮) + -id', zh: '清澈的；条理清晰的', deducePrompt: '像阳光穿透清水一样透亮（文风/头脑）' },
      { word: 'illustrate', formula: 'il-(向内) + lustr(照亮) + -ate', zh: '举例说明；配插图', deducePrompt: '用例子或图画把抽象道理「照亮」' },
      { word: 'clarity', formula: 'clar(清亮) + -ity(性质)', zh: '清晰；澄明', deducePrompt: '毫无浑浊、一眼看透的清明状态' },
      { word: 'declare', formula: 'de-(彻底) + clare(说清楚)', zh: '宣布；声明', deducePrompt: 'de-(彻底地) + clare(向天下挑明亮出)' },
      { word: 'translucent', formula: 'trans-(穿过) + luc(光) + -ent', zh: '半透明的；透光的', deducePrompt: 'trans-(光线可以穿过去) + luc(光)' },
    ],
  },
  {
    id: 'c-flu',
    root: 'flu',
    origin: '拉丁语 fluere',
    coreImage: '像江河溪水一样「顺滑流动」',
    oldEnglishKin: '日常对应：flow',
    whyUnifies: '流利（fluent）、影响（influence = 像星光流水悄悄流进你心里！）、富裕（affluent = 财富源源流来）、波动（fluctuate = 水波起伏）！',
    matchPatterns: ['flu'],
    coreMembers: [
      { word: 'fluent', formula: 'flu(流动) + -ent', zh: '流利的；流畅的', deducePrompt: '语言像水流一样毫无卡顿地淌出' },
      { word: 'influence', formula: 'in-(流入) + flu(流) + -ence', zh: '影响；影响力', deducePrompt: 'in-(像水流或星辉悄悄流进人心里) + flu' },
      { word: 'fluid', formula: 'flu(流) + -id', zh: '流体；流畅多变的', deducePrompt: '能够自由流动的液体或灵动姿态' },
      { word: 'affluent', formula: 'af-(朝向而来) + flu(流) + -ent', zh: '富裕的；丰饶的', deducePrompt: 'ad/af-(资源源源不断朝你流来) + flu' },
      { word: 'fluctuate', formula: 'fluct(波浪流动) + -ate', zh: '波动；起伏', deducePrompt: '像水面波浪一样上上下下起伏' },
      { word: 'superfluous', formula: 'super-(满溢出来) + flu(流) + -ous', zh: '多余的；过剩的', deducePrompt: 'super-(溢出杯沿往外流) + flu → 写文章最忌多余' },
    ],
  },
  {
    id: 'c-scrib',
    root: 'scrib / script',
    origin: '拉丁语 scribere',
    coreImage: '用笔或刀在纸石上「刻写 / 书写」',
    oldEnglishKin: '日常对应：write',
    whyUnifies: '从描写、开处方、订阅、手稿到归因（ascribe）和信尾附言（postscript = P.S.！写英文信立刻用到），全部源自一支笔！',
    matchPatterns: ['scrib', 'script'],
    coreMembers: [
      { word: 'describe', formula: 'de-(往下逐一) + scrib(写)', zh: '描写；描述', deducePrompt: 'de-(把画面一笔笔写下来) + scrib' },
      { word: 'prescribe', formula: 'pre-(提前) + scrib(写定)', zh: '开处方；规定', deducePrompt: 'pre-(抓药或做事之前先写下来) + scrib' },
      { word: 'subscribe', formula: 'sub-(在文末下方) + scrib(签名)', zh: '订阅；赞同', deducePrompt: 'sub-(在协议最下方签下名字) + scrib' },
      { word: 'manuscript', formula: 'manu(手) + script(写)', zh: '手稿；原稿', deducePrompt: 'manu(手) + script(亲手写出的书稿)' },
      { word: 'postscript', formula: 'post-(之后) + script(写)', zh: '信尾附言（P.S.）', deducePrompt: 'post-(信写完落款之后) + script(补写的一句)' },
      { word: 'inscribe', formula: 'in-(刻入) + scrib(写)', zh: '铭刻；题写赠言', deducePrompt: 'in-(深深写进石头或扉页里) + scrib' },
    ],
  },
  {
    id: 'c-port',
    root: 'port',
    origin: '拉丁语 portare / portus',
    coreImage: '「搬运 / 承载」以及船只停靠的「港口」',
    oldEnglishKin: '日常对应：carry / harbor',
    whyUnifies: '连 opportunity（机会 = ob-顺风吹进 port 港口！）都是这个词根！运输、进口、出口、支持、汇报、便携全在一棵树上。',
    matchPatterns: ['port'],
    coreMembers: [
      { word: 'transport', formula: 'trans-(跨过) + port(运)', zh: '运输；把心神带入', deducePrompt: 'trans-(跨越距离) + port(搬运)' },
      { word: 'support', formula: 'sup-(在底下) + port(托住)', zh: '支持；支撑', deducePrompt: 'sub/sup-(站在底下稳稳托起) + port' },
      { word: 'import', formula: 'im-(往里) + port(运入)', zh: '进口；输入；要义', deducePrompt: 'in/im-(运进国内港口) + port' },
      { word: 'export', formula: 'ex-(往外) + port(运出)', zh: '出口；输出', deducePrompt: 'ex-(运出港口卖往海外) + port' },
      { word: 'portable', formula: 'port(拿/搬) + -able(能)', zh: '便携式的；轻便的', deducePrompt: '能随手拎着走的' },
      { word: 'opportunity', formula: 'op-(顺向) + port(港口) + -unity', zh: '机会；良机', deducePrompt: '古帆船遇到「顺风正好吹向港口」的好时机！' },
    ],
  },
  {
    id: 'c-cred',
    root: 'cred / fid',
    origin: '拉丁语 credere / fides',
    coreImage: '把心交出去「信任 / 信赖」',
    oldEnglishKin: '日常对应：trust / believe',
    whyUnifies: '信用（credit）、难以置信（incredible）、自信（confidence = 与自己完全互信！）、忠实（fidelity）、公然违抗（defy = 撕毁信任！）一网打尽。',
    matchPatterns: ['cred', 'fid'],
    coreMembers: [
      { word: 'credit', formula: 'cred(信任) + -it', zh: '信用；赞誉；学分', deducePrompt: '别人基于「信任」给予你的额度或认可' },
      { word: 'credible', formula: 'cred(信) + -ible(能够)', zh: '可信的；可靠的', deducePrompt: '能够让人信服的' },
      { word: 'incredible', formula: 'in-(不) + cred(信) + -ible', zh: '难以置信的；惊人的', deducePrompt: '好到或奇到让人不敢相信' },
      { word: 'confidence', formula: 'con-(完全) + fid(信任) + -ence', zh: '信心；信任', deducePrompt: 'con-(彻底的) + fid(笃信自己或他人)' },
      { word: 'fidelity', formula: 'fid(忠信) + -elity', zh: '忠诚；高保真度', deducePrompt: '对人或原音始终如一的忠实' },
      { word: 'confide', formula: 'con-(完全) + fide(托付信任)', zh: '倾诉秘密；信赖', deducePrompt: '把心底秘密完全托付给信得过的人' },
    ],
  },
  {
    id: 'c-gen',
    root: 'gen / nat',
    origin: '拉丁语 genus / nasci',
    coreImage: '种子破土而出的「诞生 / 孕育 / 本性」',
    oldEnglishKin: '日常对应：birth / kind',
    whyUnifies: '从自然（nature）、母语者（native）、天才（genius）、慷慨（generous = 出身高贵的气度）、真诚（genuine = 原生不造假）全由「生」字衍生！',
    matchPatterns: ['gener', 'geni', 'genu', 'nat'],
    coreMembers: [
      { word: 'nature', formula: 'nat(天生孕育) + -ure', zh: '自然；本性', deducePrompt: '天地万物天生本来的样貌' },
      { word: 'native', formula: 'nat(出生) + -ive', zh: '母语的；本土的', deducePrompt: '生于斯长于斯、刻在骨血里的' },
      { word: 'innate', formula: 'in-(在体内) + nat(天生)', zh: '天生的；固有的', deducePrompt: 'in-(从娘胎里自带的) + nat(天生)' },
      { word: 'generate', formula: 'gen(孕育产生) + -ate', zh: '产生；引发；发电', deducePrompt: '像种子一样生发出新能量或新念头' },
      { word: 'genius', formula: 'gen(天赋生机) + -ius', zh: '天才；天赋', deducePrompt: '与生俱来的非凡创造灵气' },
      { word: 'genuine', formula: 'gen(原生血统) + -uine', zh: '真诚的；货真价实的', deducePrompt: '纯正原生、毫不掺假的' },
    ],
  },
  {
    id: 'c-lect',
    root: 'lect / leg / lig',
    origin: '拉丁语 legere',
    coreImage: '弯腰一颗颗「挑选 / 收集 / 细读」',
    oldEnglishKin: '日常对应：pick / read',
    whyUnifies: '为什么「挑选」和「阅读」是同一个拉丁词根？因为阅读本质上就是眼睛在纸页间「把字句一颗颗拾起来放进心里」！智慧（intellect = 在事物之间精准辨选的能力）太深刻了！',
    matchPatterns: ['lect', 'lig', 'leg'],
    coreMembers: [
      { word: 'collect', formula: 'col-(一起) + lect(拾起)', zh: '收集；整理情绪', deducePrompt: 'con/col-(把散落的拾到一起) + lect' },
      { word: 'select', formula: 'se-(分开挑出) + lect(选)', zh: '精选；挑选', deducePrompt: 'se-(把最好的单独挑出来) + lect' },
      { word: 'elect', formula: 'e-(选出) + lect(选)', zh: '选举；推选', deducePrompt: 'e-(从众人中挑出来) + lect' },
      { word: 'intellect', formula: 'inter-(在事物之间) + lect(辨选)', zh: '智力；理智；才智', deducePrompt: 'inter-(能在纷繁事物间挑出本质) + lect' },
      { word: 'neglect', formula: 'neg-(不) + lect(拾起)', zh: '忽视；疏忽', deducePrompt: 'neg-(压根不去拾起、不去细看) + lect' },
      { word: 'elegant', formula: 'e-(挑出) + leg(精挑) + -ant', zh: '优雅的；简练精妙的', deducePrompt: '经过千挑万选、毫无冗余的雅致！' },
    ],
  },
  {
    id: 'c-mov',
    root: 'mov / mot / mob',
    origin: '拉丁语 movere',
    coreImage: '物体或内心被轻轻「拨动 / 移动」',
    oldEnglishKin: '日常对应：move',
    whyUnifies: '情感（emotion = 内心被向外拨动！）、动机（motive = 推着你动起来的力量）、偏远（remote = 被移到远处）、片刻（moment = 天平微微一动的那一刹那！）',
    matchPatterns: ['mot', 'mov', 'mob', 'moment'],
    coreMembers: [
      { word: 'emotion', formula: 'e-(向外) + mot(拨动) + -ion', zh: '情感；情绪', deducePrompt: 'e-(内心深处被拨动涌出来) + mot' },
      { word: 'motive', formula: 'mot(驱动) + -ive', zh: '动机；动因', deducePrompt: '推着你迈出行动的内在驱动力' },
      { word: 'promote', formula: 'pro-(向前) + mot(推)', zh: '促进；晋升；推广', deducePrompt: 'pro-(往前推一把) + mot' },
      { word: 'remote', formula: 're-(退回远处) + mot(移)', zh: '遥远的；偏僻的', deducePrompt: 're-(移开到很远的地方) + mot' },
      { word: 'moment', formula: 'mo(轻微一动) + -ment', zh: '瞬间；片刻；重要性', deducePrompt: '天平指针微微一动的那一刹那（也引申出「有分量的」momentous）' },
      { word: 'momentum', formula: 'mo(动) + -mentum', zh: '势头；动量', deducePrompt: '滚动起来后挡不住的向前惯性' },
    ],
  },
  {
    id: 'c-grad',
    root: 'grad / gress',
    origin: '拉丁语 gradi',
    coreImage: '踏上台阶一步步「迈步 / 逐级递进」',
    oldEnglishKin: '日常对应：step',
    whyUnifies: '进步（向前迈步）、逐渐的（一步一步）、毕业（走完所有台阶拿到学位）、学位/程度（degree）、激进进取（朝目标大步迈去）——一排台阶全看穿！',
    matchPatterns: ['grad', 'gress'],
    coreMembers: [
      { word: 'progress', formula: 'pro-(向前) + gress(迈步)', zh: '进步；进展', deducePrompt: 'pro-(朝前方) + gress(一步步迈进)' },
      { word: 'gradual', formula: 'grad(台阶/步) + -ual', zh: '逐渐的；循序渐进的', deducePrompt: '像上台阶一样一级一级稳步变化' },
      { word: 'graduate', formula: 'grad(等级台阶) + -uate', zh: '毕业；毕业生', deducePrompt: '走完学业全部台阶、跨上新等级' },
      { word: 'degrade', formula: 'de-(往下) + grad(降级)', zh: '降级；退化；贬低', deducePrompt: 'de-(从高台阶往下跌落) + grad' },
      { word: 'congress', formula: 'con-(一起) + gress(走来)', zh: '大会；国会', deducePrompt: 'con-(各地代表走到一起) + gress' },
      { word: 'digress', formula: 'di-(偏离) + gress(走)', zh: '离题；跑偏', deducePrompt: 'dis/di-(走岔到主路旁去) + gress' },
    ],
  },
  {
    id: 'c-sent',
    root: 'sent / sens / path',
    origin: '拉丁语 sentire / 希腊语 pathos',
    coreImage: '神经末梢的「感知 / 体会 / 同感」',
    oldEnglishKin: '日常对应：feel',
    whyUnifies: '拉丁源 sent/sens（感知/共识/怨恨）与希腊源 path（共情 empathy / 同情 sympathy / 冷漠 apathy）合璧，瞬间打通所有情感与哲学词汇！',
    matchPatterns: ['sent', 'sens', 'path'],
    coreMembers: [
      { word: 'consent', formula: 'con-(共同) + sent(感受)', zh: '同意；赞成', deducePrompt: 'con-(彼此感觉完全合拍一致) + sent' },
      { word: 'resent', formula: 're-(反复刺痛) + sent(感受)', zh: '怨恨；愤慨', deducePrompt: 're-(受了委屈心里反复回味刺痛) + sent' },
      { word: 'sensitive', formula: 'sens(感知) + -itive', zh: '敏感的；细腻的', deducePrompt: '对细微情绪或光线感知力极强的' },
      { word: 'empathy', formula: 'em-(进入内部) + path(感受)', zh: '共情；感同身受', deducePrompt: 'en/em-(走入他人内心) + path(体会其悲喜)' },
      { word: 'sympathy', formula: 'sym-(共同) + path(感受)', zh: '同情；共鸣', deducePrompt: 'sym-(与人一起) + path(产生情感共鸣)' },
      { word: 'apathy', formula: 'a-(没有) + path(感受)', zh: '冷漠；无动于衷', deducePrompt: 'a-(毫无) + path(任何情感波动)' },
    ],
  },
]

// ============================================================
// Helper: Find which Constellation(s) a word belongs to + pull
// ALL real sibling words from the offline 10,000-word corpus!
// ============================================================

export function findConstellationForWord(rawWord: string): RootConstellation | null {
  const w = rawWord.toLowerCase().replace(/[^a-z]/g, '')
  if (!w || w.length < 4) return null

  // Exact core member hit first
  for (const c of ROOT_CONSTELLATIONS) {
    if (c.coreMembers.some((m) => m.word === w)) return c
  }
  // Pattern hit second
  for (const c of ROOT_CONSTELLATIONS) {
    if (c.matchPatterns.some((pat) => w.includes(pat) && w.length >= pat.length + 1)) {
      return c
    }
  }
  return null
}

export function getCorpusSiblingsForConstellation(
  constellation: RootConstellation,
  vocab10k: VocabItem[],
  limit = 18
): VocabItem[] {
  const coreSet = new Set(constellation.coreMembers.map((m) => m.word))
  const found: VocabItem[] = []
  for (const item of vocab10k) {
    if (coreSet.has(item.word)) continue
    if (constellation.matchPatterns.some((pat) => item.word.includes(pat) && item.word.length >= pat.length + 1)) {
      found.push(item)
      if (found.length >= limit) break
    }
  }
  return found
}
