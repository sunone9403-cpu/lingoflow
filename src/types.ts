export type CefrLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'

export type ThemeMode = 'paper' | 'sage' | 'night'
export type AmbientSound = 'off' | 'rain' | 'ocean' | 'hum'
export type AccentPref = 'en-US' | 'en-GB'

export interface LexiconEntry {
  word: string
  ipa: string
  syllables: string[]
  stressIndex: number
  pos: string
  level: CefrLevel
  zh: string
  coreImage: string
  phonicsNote: string
  rootNote?: string
  example: string
  exampleZh: string
  collocations: string[]
  nuance?: string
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

// ============================================================
// Orthographic Mapping & First-Principles Explanations
// ============================================================

export type SoundBoxKind =
  | 'consonant'
  | 'vowel'
  | 'digraph'
  | 'r-vowel'
  | 'silent'
  | 'chunk'

export interface SoundBox {
  grapheme: string
  ipa: string
  speakCue: string
  kind: SoundBoxKind
  hint: string
  magicLinkTo?: number
  syllableIndex: number
  stressed?: boolean
}

export interface BoxSpellCheck {
  index: number
  expected: string
  actual: string
  ok: boolean
  ipa: string
  hint: string
}

export interface OrthographyPrinciple {
  title: string
  detail: string
}

// ============================================================
// 10,000-Word Offline Corpus & Yang Peng 17-Day Rolling Engine
// ============================================================

export interface VocabItem {
  index: number       // 0..9999
  word: string
  ipa: string
  zh: string
  band: 1 | 2 | 3 | 4 // 1:核心1000, 2:30天书信阅读3000, 3:六级原著6000, 4:专八文学10000
  tag: string
  rootHint: string
}

export type DailyVocabTarget = 100 | 150 | 200

export interface ListProgressRecord {
  listNumber: number           // 1-based List ID (each List = 100 words = 10 groups of 10)
  studyCursor: number          // 0..100 exact saved position in Pass 1 (resume instantly!)
  groupQuizPending: boolean    // true when 10-word micro-quiz is active
  halfQuizPending: boolean     // true when 50-word / 100-word 30-min recap is active
  hardWords: string[]          // words marked fuzzy/missed in this List
  knownWords: string[]         // words recognized cleanly in this List
  completedAt?: number         // timestamp when Pass 1 (all 100 words) finished
  ebbinghausStage: number      // 0=未完, 1=待12h乱序, 2=待1天, 3=待2天, 4=待4天, 5=待7天, 6=待15天, 7=已固化
  nextReviewAt?: number        // exact ms timestamp for next Ebbinghaus review
  reviewCursor?: number        // saved cursor during an in-progress review session
  reviewOrder?: string[]       // persisted shuffled word order for active review session
  updatedAt: number
}

export interface VocabEngineState {
  dailyTarget: DailyVocabTarget
  activeListNumber: number
  lists: Record<number, ListProgressRecord>
  masteredTotal: number
  todayStudiedCount: number
  todayReviewedCount: number
  lastVocabDate: string
}

// ============================================================
// 5-Stage 15-Lesson First-Principles Curriculum (Day 1 -> 180)
// ============================================================

export type SceneArtId =
  | 'morning-cat'
  | 'lamp-home'
  | 'star-night'
  | 'forest-path'
  | 'cup-rain'
  | 'prism-root'
  | 'camera-order'
  | 'bridge-space'
  | 'sound-wave'
  | 'river-prose'
  | 'arrow-essay'
  | 'moon-haiku'

export interface PrincipleCardStep {
  type: 'principle'
  label: string
  title: string
  coreWhy: string          // Clear first-principles explanation of WHY
  masterRef: string        // e.g. "赖世雄语音法 · 口腔物理" / "旋元佑《语法俱乐部》"
  crossDomainLink?: string // 一通百通横向贯通：这条原理同时打通英语的哪几个维度
  keyPoints: {
    head: string
    body: string
    example?: string
    speak?: string
  }[]
  comparison?: {
    leftTitle: string
    rightTitle: string
    rows: [string, string][]
  }
}

export interface RuleDeduceStep {
  type: 'rule-deduce'
  label: string
  title: string
  insight: string
  items: {
    question: string
    hint: string
    speakPrompt?: string
    options: { text: string; why: string; correct: boolean }[]
  }[]
}

export interface SyllableCutStep {
  type: 'syllable-cut'
  label: string
  title: string
  insight: string
  items: {
    word: string
    ipa: string
    zh: string
    parts: string[]
    lawName: string    // e.g. "铁律一：V·CV 开音节切法"
    whySplit: string   // Explicit explanation of WHY it cuts right here
  }[]
}

export interface RootDissectStep {
  type: 'root-dissect'
  label: string
  title: string
  insight: string
  items: {
    root: string
    origin: string
    rootMeaning: string
    prefix: string
    prefixMeaning: string
    word: string
    ipa: string
    zh: string
    options: { prefix: string; meaning: string }[]
    whyMeaning: string
  }[]
}

export interface SyntaxBuildStep {
  type: 'syntax-build'
  label: string
  title: string
  insight: string
  formulaBanner: string // e.g. "主干 [S + V + O] → 地点/方式 → 时间"
  rounds: {
    cnPrompt: string
    structureTip: string
    chunks: string[]
    whyOrder: string
  }[]
}

export interface GuidedWriteStep {
  type: 'guided-write'
  label: string
  title: string
  insight: string
  mode: 'letter' | 'prose' | 'poem'
  modelTitle: string
  modelText: string
  modelZh: string
  architectureNotes: string[]
  cuesZh: string[]
  starterHint: string
}

export type MasterStep =
  | PrincipleCardStep
  | RuleDeduceStep
  | SyllableCutStep
  | RootDissectStep
  | SyntaxBuildStep
  | GuidedWriteStep

export interface MasterLesson {
  id: string
  number: number
  stage: 1 | 2 | 3 | 4 | 5
  stageLabel: string
  dayRange: string        // e.g. "Day 1–2"
  masterMethod: string    // e.g. "赖世雄语音 + 口腔物理"
  title: string
  subtitle: string
  minutes: number
  scene: SceneArtId
  steps: MasterStep[]
}

export interface TutorAudioContrast {
  label: string
  speak: string
  tip: string
}

export interface TutorMiniDrill {
  prompt: string
  speak?: string
  options: { text: string; explain: string; correct: boolean }[]
}

export interface TutorBranch {
  id: string
  symptom: string            // 学习者真实困惑，例如："还是分不清字母名和字母音"
  plainAnalogy: string       // 零术语大白话生活类比
  extraExample?: string      // 点击「再换个例子讲透」时展开的补充实例！
  labId?: 'voicing-mouth' | 'magic-e-door' | 'soundbox-history' | 'syllable-scissors' | 'sentence-circuit' | 'tense-distance' | 'sentence-onion'
  stepByStep: string[]       // 3-4步剥洋葱因果链
  audioContrasts?: TutorAudioContrast[]
  miniDrill: TutorMiniDrill[]
}

export interface LessonTutorPack {
  lessonId: string
  introPrompt: string
  branches: TutorBranch[]
}

export interface ConfusedRecord {
  id: string                 // branch.id or word key
  lessonId?: string
  title: string
  resolved: boolean
  updatedAt: number
}

export interface LessonCheckpoint {
  stepIdx: number
  updatedAt: number
}

// ============================================================
// Literary Dissection & Chinese-English Comparative Aesthetics
// ============================================================

export interface LiterarySentence {
  en: string
  zh: string
  backbone: string        // 旋元佑主干透视: S + V + O
  modifiers: string       // 修饰层与从句逻辑
  aestheticWhy: string    // 为什么美 & 中英文美学差异
}

export interface LiteraryWork {
  id: string
  stageLabel: string      // e.g. "30天原版书入门" / "专八文学精读" / "母语美学对照"
  title: string
  author: string
  theme: string
  coreContrast: string    // 中英文底层逻辑与审美核心对比
  cnParallel?: {          // Optional classical Chinese parallel (e.g. Tang poem!)
    title: string
    text: string
    compareNote: string
  }
  sentences: LiterarySentence[]
}

// ============================================================
// Persistent User State (Zero Data Loss, Auto-Resume Everything)
// ============================================================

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
  customExample?: string
}

export interface NotebookWork {
  id: string
  type: 'letter' | 'essay' | 'poem'
  title: string
  content: string
  poetryForm?: 'free' | 'haiku' | 'quatrain'
  createdAt: number
  updatedAt: number
}

export interface EditorDraft {
  type: 'letter' | 'essay' | 'poem'
  title: string
  content: string
  editingId?: string
}

export interface UserSettings {
  theme: ThemeMode
  accent: AccentPref
  voiceURI: string
  speechRate: number
  ambient: AmbientSound
  chimeEnabled: boolean
}

export interface UserProgress {
  planStartDate: string                         // YYYY-MM-DD (computes Day 1..180!)
  completedLessons: string[]
  masteredConstellations: string[]              // Saved Root Constellations mastered via deduction!
  confusedRecords: Record<string, ConfusedRecord> // Tracks unresolved & mastered confusion points!
  lessonCheckpoints: Record<string, LessonCheckpoint> // Auto-saves exact step inside EVERY lesson!
  lastActiveLessonId: string | null
  vocab: VocabEngineState                       // Full 10,000-word Yang Peng 17-day rolling state!
  reviewedToday: number
  lastStudyDate: string
  totalReviews: number
  totalWordsDecoded: number
  studyDays: string[]
  srsDeck: Record<string, SrsCard>              // Personal collected/hard words from Decoder & Reading
  notebook: NotebookWork[]
  editorDraft: EditorDraft                      // Auto-saves unfinished writing draft!
  settings: UserSettings
}
