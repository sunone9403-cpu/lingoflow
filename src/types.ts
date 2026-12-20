export type CefrLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'

export type ThemeMode = 'paper' | 'sage' | 'night'
export type AmbientSound = 'off' | 'rain' | 'ocean' | 'hum'
export type AccentPref = 'en-US' | 'en-GB'

export interface LexiconEntry {
  word: string
  ipa: string
  syllables: string[]
  stressIndex: number // 0-based primary stressed syllable
  pos: string
  level: CefrLevel
  zh: string
  coreImage: string // 底层核心画面/意象
  phonicsNote: string // 拼读拆解提示
  rootNote?: string // 词根词缀拆解
  example: string
  exampleZh: string
  collocations: string[]
  nuance?: string // 母语级语感/同义辨析
}

export interface LetterCard {
  letter: string
  nameIpa: string
  soundIpa: string
  soundHint: string // 中文直白口型提示
  mouthTip: string // 口腔发音动作
  isVowel: boolean
  shortExample: { word: string; zh: string; highlight: string }
  longExample?: { word: string; zh: string; highlight: string }
  trapNote: string // 中国学习者最常踩的坑
}

export interface PhonemeItem {
  symbol: string
  category: 'short-vowel' | 'long-vowel' | 'diphthong' | 'r-vowel' | 'voiced-cons' | 'voiceless-cons'
  spellings: string[]
  examples: { word: string; zh: string }[]
  mouthTip: string
  pairSymbol?: string // 清浊或长短对照
}

export interface PhonicsLesson {
  id: string
  step: number
  stage: 'Stage 0' | 'Stage 1' | 'Stage 2'
  title: string
  subtitle: string
  coreRule: string
  whyItWorks: string
  patterns: {
    pattern: string
    sound: string
    tip: string
    words: { word: string; split: string; ipa: string; zh: string }[]
  }[]
  contrastPairs?: { left: string; right: string; note: string }[]
  miniQuiz: {
    prompt: string
    targetWord: string
    options: string[]
    answerIndex: number
    explain: string
  }[]
}

export interface LogicLesson {
  id: string
  step: number
  title: string
  subtitle: string
  coreInsight: string
  cnVsEn: {
    cnThinking: string
    wrongLiteral: string
    nativeWay: string
    why: string
  }[]
  interactiveType?: 'tense-grid' | 'preposition-space' | 'lego-expander' | 'modal-meter' | 'none'
  keyPatterns: {
    formula: string
    meaning: string
    example: string
    exampleZh: string
    breakdown: string
  }[]
  practiceSentences: {
    cnPrompt: string
    hint: string
    chunks: string[]
    answer: string
    logicNote: string
  }[]
}

export interface RootFamily {
  id: string
  root: string
  origin: 'Latin' | 'Greek' | 'Old English'
  coreMeaning: string
  imageHook: string
  members: {
    word: string
    formula: string
    ipa: string
    zh: string
    example: string
  }[]
}

export interface ShadowingDialogue {
  id: string
  level: CefrLevel
  category: 'daily' | 'logic' | 'story' | 'debate' | 'literary'
  title: string
  titleZh: string
  focusTip: string // 连读/弱读/重音观察点
  lines: {
    speaker?: string
    text: string
    connectedText: string // 标出连读弧线 ‿ 和重读大写/斜体提示
    zh: string
    rhythmNote: string
  }[]
}

export interface PoemShowcase {
  id: string
  title: string
  author: string
  year: string
  form: string
  level: CefrLevel
  whyGreat: string
  lines: {
    en: string
    zh: string
    craftNote?: string
  }[]
}

export interface EssayPrompt {
  id: string
  level: CefrLevel
  title: string
  promptZh: string
  structure: {
    step: string
    label: string
    starter: string
    tip: string
  }[]
  modelText: string
  modelZh: string
  nativeUpgrades: { basic: string; native: string; why: string }[]
}

export interface SrsCard {
  word: string
  addedAt: number
  dueAt: number
  intervalDays: number
  ease: number
  reps: number
  lapses: number
  customZh?: string
  customNote?: string
}

export interface NotebookWork {
  id: string
  type: 'essay' | 'poem' | 'journal'
  title: string
  content: string
  poetryForm?: 'free' | 'haiku' | 'quatrain' | 'iambic'
  createdAt: number
  updatedAt: number
}

export interface UserSettings {
  theme: ThemeMode
  accent: AccentPref
  voiceURI: string
  speechRate: number
  ambient: AmbientSound
  chimeEnabled: boolean
  dailyGoalCards: number
  relaxBreathPrompt: boolean
}

export type FocusGoal = 'phonics' | 'accent' | 'logic' | 'speaking' | 'essay' | 'poetry'
export type WeakSpot = 'vowels' | 'ending-e' | 'th-v-r' | 'chinglish' | 'articles-tense' | 'long-sentences'

export interface LearningProfile {
  startLevel: 'alphabet' | 'basic-words' | 'simple-sentences'
  focusGoals: FocusGoal[]
  weakSpots: WeakSpot[]
  dailyMinutes: 5 | 10 | 20
}

export interface CustomPassage {
  id: string
  title: string
  text: string
  createdAt: number
}

export interface UserProgress {
  completedPhonics: string[]
  completedLogic: string[]
  completedShadowing: string[]
  completedRehab: string[]
  reviewedToday: number
  lastStudyDate: string // YYYY-MM-DD
  totalReviews: number
  totalWordsDecoded: number
  studyDays: string[] // unique YYYY-MM-DD dates (no streak guilt!)
  srsDeck: Record<string, SrsCard>
  notebook: NotebookWork[]
  customPassages: CustomPassage[]
  profile: LearningProfile
  settings: UserSettings
}
