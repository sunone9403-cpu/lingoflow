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
// Orthographic Mapping (Speech-to-Print Sound-Grapheme Boxes)
// ============================================================

export type SoundBoxKind =
  | 'consonant'
  | 'vowel'
  | 'digraph'
  | 'r-vowel'
  | 'silent'
  | 'chunk'

export interface SoundBox {
  grapheme: string        // exact letters from word, e.g. "igh", "sh", "t", "e"
  ipa: string             // e.g. "/aɪ/", "/ʃ/", "/t/", "哑音"
  speakCue: string        // clean TTS carrier sound (avoids reading letter names like "see-ay-tee")
  kind: SoundBoxKind
  hint: string            // short 1-line Chinese cue
  magicLinkTo?: number    // index of lengthened vowel when this is a trailing Magic-E
  syllableIndex: number   // 0-based syllable index
  stressed?: boolean      // true if in primary stressed syllable
}

export interface BoxSpellCheck {
  index: number
  expected: string
  actual: string
  ok: boolean
  ipa: string
  hint: string
}

// ============================================================
// 12-Unit Progressive Interactive Curriculum (v2)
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

export interface TargetWordCard {
  word: string
  zh: string
  coreImage: string
  ipa: string
  boxes: { grapheme: string; ipa: string; speakCue: string; kind: SoundBoxKind; hint: string; magicLinkTo?: number }[]
  example: string
  exampleZh: string
}

export interface PhonemeDiscoverStep {
  type: 'phoneme-discover'
  label: string
  title: string
  insight: string
  cards: {
    grapheme: string
    ipa: string
    speakCue: string
    cueZh: string
    sampleWord: string
    sampleZh: string
    contrastWord?: string
    contrastZh?: string
  }[]
}

export interface WordChainStep {
  type: 'word-chain'
  label: string
  title: string
  insight: string
  links: {
    word: string
    zh: string
    ipa: string
    slots: string[]            // e.g. ['c', 'a', 't'] or ['l', 'igh', 't']
    changedSlotIndex?: number  // index swapped from previous word
    promptZh?: string          // e.g. "换掉开头，拼出「帽子」"
    options?: string[]         // tile choices for changedSlotIndex
  }[]
}

export interface SoundSpellStep {
  type: 'sound-spell'
  label: string
  title: string
  insight: string
  words: TargetWordCard[]
}

export interface MorphemeLegoStep {
  type: 'morpheme-lego'
  label: string
  title: string
  insight: string
  mode: 'slice' | 'snap'
  // For 'slice' mode: tap split boundary in long words
  sliceItems?: {
    word: string
    ipa: string
    zh: string
    parts: string[] // e.g. ['na', 'ture']
    tip: string
  }[]
  // For 'snap' mode: combine prefix + root -> word
  snapItems?: {
    root: string
    rootZh: string
    prefix: string
    prefixZh: string
    resultWord: string
    resultZh: string
    ipa: string
    options: { prefix: string; zh: string }[]
    memoryHook: string
  }[]
}

export interface StoryAcquireStep {
  type: 'story-acquire'
  label: string
  title: string
  scene: SceneArtId
  insight: string
  lines: {
    en: string
    zh: string
    targetWord: string // word inside `en` to highlight and blank out in cloze phase
  }[]
  words: {
    word: string
    zh: string
    coreImage: string
    ipa: string
  }[]
}

export interface ChoiceCompareStep {
  type: 'choice-compare'
  label: string
  title: string
  insight: string
  items: {
    promptZh: string
    visualCue: string
    options: { text: string; note: string; correct: boolean }[]
    speakAnswer?: string
  }[]
}

export interface SentenceBuildStep {
  type: 'sentence-build'
  label: string
  title: string
  insight: string
  rounds: {
    cnPrompt: string
    hint: string
    chunks: string[]       // in correct order
    distractors?: string[] // optional 1 distractor
    connectedView?: string // optional connected speech notation
  }[]
}

export interface FranklinWriteStep {
  type: 'franklin-write'
  label: string
  title: string
  insight: string
  mode: 'prose' | 'haiku'
  modelTitle: string
  modelText: string
  modelZh: string
  cuesZh: string[]
  starterHint: string
}

export type LessonStep =
  | PhonemeDiscoverStep
  | WordChainStep
  | SoundSpellStep
  | MorphemeLegoStep
  | StoryAcquireStep
  | ChoiceCompareStep
  | SentenceBuildStep
  | FranklinWriteStep

export interface CurriculumUnit {
  id: string
  number: number
  stage: 1 | 2 | 3 | 4
  stageName: string
  title: string
  subtitle: string
  methodTag: string
  minutes: number
  scene: SceneArtId
  keyWords: TargetWordCard[]
  steps: LessonStep[]
}

// ============================================================
// SRS, Notebook & Settings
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
  type: 'essay' | 'poem'
  title: string
  content: string
  poetryForm?: 'free' | 'haiku' | 'quatrain'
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
}

export interface UserProgress {
  completedUnits: string[]
  reviewedToday: number
  lastStudyDate: string
  totalReviews: number
  totalWordsDecoded: number
  studyDays: string[]
  srsDeck: Record<string, SrsCard>
  notebook: NotebookWork[]
  settings: UserSettings
}
