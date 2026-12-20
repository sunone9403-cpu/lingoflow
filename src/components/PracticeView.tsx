import { useMemo, useState } from 'react'
import { Volume2, Eye, EyeOff, Plus, Trash2, Check, Sparkles, Search, BookOpen } from 'lucide-react'
import type { NotebookWork, SrsCard, UserProgress } from '../types'
import { RICH_LEXICON_MAP } from '../data/lexiconIndex'
import { alignOrthographicBoxes } from '../utils/orthographicEngine'
import { findOfflineRhymes, scanPoetryLine, detectRhymeScheme } from '../utils/phonicsEngine'
import { analyzeWriting } from '../utils/writingAnalyzer'
import { getDueCards, previewNextIntervalLabel, type ReviewRating } from '../utils/srs'
import { playGentleChime, speakText } from '../utils/audio'
import { SoundBoxSpellDrill, SoundBoxesRow } from './SoundBoxesRow'
import { ShadowingRecorder } from './ShadowingRecorder'

interface PracticeViewProps {
  progress: UserProgress
  cmuMap: Map<string, string> | null
  onRateCard: (word: string, rating: ReviewRating) => void
  onAddSrsWord: (word: string, zh?: string, note?: string, example?: string) => void
  onRemoveSrsWord: (word: string) => void
  onSaveWork: (work: Omit<NotebookWork, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => void
  onDeleteWork: (id: string) => void
}

const FRANKLIN_MODELS = [
  {
    id: 'm-calm',
    type: 'essay' as const,
    title: '慢下来才学得深（3 句观点范例）',
    text: 'True fluency comes from quiet clarity, not frantic speed. When you listen closely to how five simple words breathe together, the language stops feeling like a puzzle. It becomes a natural habit.',
    zh: '真正的流利来自沉静的澄明，而非慌张赶速度。当你细听五个简单词如何一起呼吸，这门语言就不再像一道难题，而会变成自然的习惯。',
    cues: '1. 亮观点：流利靠清晰而非速度 · 2. 给画面：细听几个词如何共同呼吸 · 3. 短句落锤：它变成自然习惯。',
  },
  {
    id: 'm-haiku',
    type: 'poem' as const,
    title: '雨夜窗灯（5-7-5 俳句）',
    text: 'Warm lamp in the rain\nSilver shadows on the wall\nQuiet words awake',
    zh: '雨夜里的一盏暖灯\n墙上晃动着银色影子\n安静的词句悄然苏醒',
    cues: '第1行 5音节（雨夜暖灯）· 第2行 7音节（墙上银影）· 第3行 5音节（安静词句醒来）',
  },
  {
    id: 'm-quatrain',
    type: 'poem' as const,
    title: '夜行微光（ABAB 押韵四行诗）',
    text: 'The silver moon begins to rise,\nSoft shadows fold across the floor;\nA steady light within your eyes\nUnlocks a quiet, open door.',
    zh: '银月缓缓升起\n柔影折过地板\n你眼中那束安稳的微光\n推开了一扇安静敞开的门',
    cues: 'ABAB 押韵：rise / eyes（/aɪz/）与 floor / door（/ɔːr/），每行约 8 音节轻重交替。',
  },
]

export function PracticeView({
  progress,
  cmuMap,
  onRateCard,
  onAddSrsWord,
  onRemoveSrsWord,
  onSaveWork,
  onDeleteWork,
}: PracticeViewProps) {
  const [segment, setSegment] = useState<'review' | 'write'>('review')

  return (
    <div className="space-y-5 pb-8">
      {/* Clean iOS 2-Segment Control */}
      <div className="p-1 rounded-2xl bg-[var(--bg-subtle)] grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setSegment('review')}
          className={`h-10 rounded-xl text-[14px] font-medium transition-all ${
            segment === 'review'
              ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
              : 'text-[var(--ink-muted)]'
          }`}
        >
          记忆复习
        </button>
        <button
          type="button"
          onClick={() => setSegment('write')}
          className={`h-10 rounded-xl text-[14px] font-medium transition-all ${
            segment === 'write'
              ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
              : 'text-[var(--ink-muted)]'
          }`}
        >
          文章与诗
        </button>
      </div>

      {segment === 'review' ? (
        <ReviewSegment
          progress={progress}
          cmuMap={cmuMap}
          onRateCard={onRateCard}
          onAddSrsWord={onAddSrsWord}
          onRemoveSrsWord={onRemoveSrsWord}
        />
      ) : (
        <StudioSegment
          progress={progress}
          cmuMap={cmuMap}
          onSaveWork={onSaveWork}
          onDeleteWork={onDeleteWork}
        />
      )}
    </div>
  )
}

// ============================================================
// Segment 1: Active Retrieval SRS Review (NO Passive Flashcards!)
// ============================================================

function ReviewSegment({
  progress,
  cmuMap,
  onRateCard,
  onAddSrsWord,
  onRemoveSrsWord,
}: {
  progress: UserProgress
  cmuMap: Map<string, string> | null
  onRateCard: (word: string, rating: ReviewRating) => void
  onAddSrsWord: (word: string, zh?: string, note?: string, example?: string) => void
  onRemoveSrsWord: (word: string) => void
}) {
  const [mode, setMode] = useState<'context' | 'spell' | 'speak'>('context')
  const [revealed, setRevealed] = useState(false)
  const [showDeck, setShowDeck] = useState(false)
  const [newWord, setNewWord] = useState('')
  const [newZh, setNewZh] = useState('')

  const dueCards = useMemo(() => getDueCards(progress.srsDeck), [progress.srsDeck])
  const allCards = useMemo(
    () => Object.values(progress.srsDeck).sort((a, b) => b.addedAt - a.addedAt),
    [progress.srsDeck]
  )

  const currentCard: SrsCard | undefined = dueCards[0]
  const rich = currentCard ? RICH_LEXICON_MAP.get(currentCard.word) : undefined
  const boxes = useMemo(() => {
    if (!currentCard) return []
    return alignOrthographicBoxes(currentCard.word, cmuMap?.get(currentCard.word))
  }, [currentCard, cmuMap])

  const zhMeaning = currentCard?.customZh || rich?.zh || '（可先听音拼写，或点下方查看音盒）'
  const coreImage = rich?.coreImage || currentCard?.customNote || ''
  const exampleSentence = currentCard?.customExample || rich?.example || ''
  const clozeSentence = useMemo(() => {
    if (!currentCard || !exampleSentence) return ''
    const re = new RegExp(`\\b${currentCard.word}[a-z]*\\b`, 'i')
    return exampleSentence.replace(re, '______')
  }, [currentCard, exampleSentence])

  const handleRate = (rating: ReviewRating) => {
    if (!currentCard) return
    playGentleChime(rating >= 3 ? 'ok' : 'tap', progress.settings.chimeEnabled)
    onRateCard(currentCard.word, rating)
    setRevealed(false)
  }

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = newWord.trim().toLowerCase().replace(/[^a-z'-]/g, '')
    if (!clean) return
    onAddSrsWord(clean, newZh.trim() || undefined)
    setNewWord('')
    setNewZh('')
    playGentleChime('ok', progress.settings.chimeEnabled)
  }

  return (
    <div className="space-y-4">
      {/* Slim summary row */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h2 className="text-[19px] font-semibold text-[var(--ink)]">主动回想复习</h2>
          <p className="text-[12.5px] text-[var(--ink-muted)] mt-0.5">
            待复习 {dueCards.length} 词 · 今日已完成 {progress.reviewedToday} 次回想
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowDeck((v) => !v)}
          className="px-3 py-1.5 rounded-full bg-[var(--card)] border border-[var(--border)] text-[12px] text-[var(--ink-muted)]"
        >
          词本 ({allCards.length})
        </button>
      </div>

      {/* Active Review Mode Switcher (3 proven retrieval modes) */}
      {currentCard && (
        <div className="flex gap-2">
          {[
            { id: 'context' as const, label: '语境回想' },
            { id: 'spell' as const, label: '音盒听写' },
            { id: 'speak' as const, label: '看意开口' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id)
                setRevealed(false)
              }}
              className={`px-3 py-1.5 rounded-full text-[12.5px] font-medium transition-colors ${
                mode === m.id
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--card)] border border-[var(--border)] text-[var(--ink-muted)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}

      {/* Main Active Retrieval Card */}
      {!currentCard ? (
        <div className="card-surface p-7 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mx-auto">
            <Check className="w-5 h-5" />
          </div>
          <h3 className="text-[17px] font-semibold text-[var(--ink)]">今天的复习全部清空了</h3>
          <p className="text-[13px] text-[var(--ink-muted)] leading-relaxed">
            遗忘曲线会在最恰当的时刻提醒你回想。现在可以回「路线」推进下一关，或去「文章与诗」自由写两句。
          </p>
        </div>
      ) : (
        <div className="card-surface p-5 space-y-5">
          {/* Mode 1: Context Cloze + Core Image Retrieval */}
          {mode === 'context' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[var(--warm)]">先靠画面与语境在脑中想出它</span>
                <button
                  type="button"
                  onClick={() =>
                    speakText(currentCard.word, {
                      rate: 0.84,
                      accent: progress.settings.accent,
                      voiceURI: progress.settings.voiceURI,
                    })
                  }
                  className="inline-flex items-center gap-1 text-[12px] text-[var(--accent)]"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  听声音提示
                </button>
              </div>

              <div className="space-y-2 text-center py-2">
                <div className="text-[19px] font-semibold text-[var(--ink)]">{zhMeaning}</div>
                {coreImage && (
                  <p className="text-[13px] text-[var(--ink-muted)] leading-relaxed">{coreImage}</p>
                )}
                {clozeSentence && (
                  <div className="soft-surface px-4 py-3 mt-2 font-serif-en text-[16.5px] text-[var(--ink)]">
                    {revealed ? exampleSentence : clozeSentence}
                  </div>
                )}
              </div>

              {!revealed ? (
                <button
                  type="button"
                  onClick={() => {
                    setRevealed(true)
                    speakText(currentCard.word, {
                      rate: 0.85,
                      accent: progress.settings.accent,
                      voiceURI: progress.settings.voiceURI,
                    })
                  }}
                  className="w-full h-11 rounded-xl bg-[var(--ink)] text-[var(--bg)] text-[14px] font-medium active:scale-[0.98] transition-transform"
                >
                  想好了，核对音盒与拼写
                </button>
              ) : (
                <div className="space-y-4 pt-2 border-t border-[var(--border)]">
                  <div className="text-center">
                    <div className="font-serif-en text-[28px] font-semibold text-[var(--accent)]">
                      {currentCard.word}
                    </div>
                    {rich?.ipa && <div className="text-[13px] text-[var(--warm)]">{rich.ipa}</div>}
                  </div>
                  <SoundBoxesRow
                    key={`rev-box-${currentCard.word}`}
                    boxes={boxes}
                    word={currentCard.word}
                    accent={progress.settings.accent}
                    voiceURI={progress.settings.voiceURI}
                    chimeEnabled={progress.settings.chimeEnabled}
                  />
                </div>
              )}
            </div>
          )}

          {/* Mode 2: Orthographic Sound-Box Dictation */}
          {mode === 'spell' && (
            <SoundBoxSpellDrill
              key={`srs-spell-${currentCard.word}`}
              word={currentCard.word}
              zh={zhMeaning}
              ipa={rich?.ipa ?? `${boxes.length} 音盒`}
              boxes={boxes}
              accent={progress.settings.accent}
              voiceURI={progress.settings.voiceURI}
              chimeEnabled={progress.settings.chimeEnabled}
              onMastered={() => setRevealed(true)}
              compact
            />
          )}

          {/* Mode 3: Speak from Meaning + Mic Compare */}
          {mode === 'speak' && (
            <div className="space-y-4">
              <div className="text-center space-y-1.5 py-1">
                <div className="text-[11px] text-[var(--warm)] font-medium">看着意思直接说出口，录一遍对比原声</div>
                <div className="text-[19px] font-semibold text-[var(--ink)]">{zhMeaning}</div>
                {rich?.exampleZh && <div className="text-[13px] text-[var(--ink-muted)]">{rich.exampleZh}</div>}
              </div>

              <ShadowingRecorder
                referenceText={exampleSentence || currentCard.word}
                accent={progress.settings.accent}
                voiceURI={progress.settings.voiceURI}
                rate={0.85}
                compact
              />

              {!revealed ? (
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="w-full h-10 rounded-xl bg-[var(--card-soft)] text-[var(--ink)] text-[13.5px] font-medium"
                >
                  显示完整英文核对
                </button>
              ) : (
                <div className="soft-surface p-3.5 text-center space-y-1">
                  <div className="font-serif-en text-[22px] font-semibold text-[var(--accent)]">
                    {currentCard.word}
                  </div>
                  {exampleSentence && (
                    <div className="font-serif-en text-[15px] text-[var(--ink)]">{exampleSentence}</div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Honest Spaced Repetition Rating Buttons */}
          {(revealed || mode === 'spell') && (
            <div className="pt-3 border-t border-[var(--border)] space-y-2">
              <div className="text-center text-[11.5px] text-[var(--ink-faint)]">
                诚实选一下刚才的回想程度（自动安排下次复习时间）
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    { r: 1 as ReviewRating, label: '忘了', tone: 'text-[var(--danger)] bg-[var(--danger-soft)]' },
                    { r: 2 as ReviewRating, label: '模糊', tone: 'text-[var(--warm)] bg-[var(--warm-soft)]' },
                    { r: 3 as ReviewRating, label: '记住', tone: 'text-[var(--accent)] bg-[var(--accent-soft)]' },
                    { r: 4 as ReviewRating, label: '脱口', tone: 'text-[var(--accent-ink)] bg-[var(--accent)]' },
                  ]
                ).map((btn) => (
                  <button
                    key={btn.r}
                    type="button"
                    onClick={() => handleRate(btn.r)}
                    className={`py-2.5 px-1 rounded-xl text-center active:scale-95 transition-transform ${btn.tone}`}
                  >
                    <div className="text-[13px] font-semibold leading-none">{btn.label}</div>
                    <div className="mt-1 text-[10px] opacity-80 leading-none">
                      {previewNextIntervalLabel(currentCard, btn.r)}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Expandable Deck Manager */}
      {showDeck && (
        <section className="card-surface p-4 space-y-3.5">
          <form onSubmit={handleQuickAdd} className="flex gap-2">
            <input
              type="text"
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              placeholder="英文词"
              autoCapitalize="none"
              className="w-28 h-9 px-3 rounded-lg bg-[var(--card-soft)] border border-[var(--border)] text-[14px] font-serif-en focus:outline-none"
            />
            <input
              type="text"
              value={newZh}
              onChange={(e) => setNewZh(e.target.value)}
              placeholder="中文意思（可选）"
              className="flex-1 h-9 px-3 rounded-lg bg-[var(--card-soft)] border border-[var(--border)] text-[13px] focus:outline-none"
            />
            <button
              type="submit"
              className="h-9 px-3 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-[12.5px] font-medium inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              加入
            </button>
          </form>

          <div className="max-h-56 overflow-y-auto divide-y divide-[var(--border)]">
            {allCards.map((c) => {
              const info = RICH_LEXICON_MAP.get(c.word)
              return (
                <div key={c.word} className="py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-serif-en font-semibold text-[15px] text-[var(--ink)]">{c.word}</span>
                    <span className="ml-2 text-[12px] text-[var(--ink-muted)] truncate">
                      {c.customZh || info?.zh || ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveSrsWord(c.word)}
                    aria-label={`删除 ${c.word}`}
                    className="p-1.5 text-[var(--ink-faint)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

// ============================================================
// Segment 2: Clean Essay & Poetry Studio (Franklin + Rhyme + Meter)
// ============================================================

function StudioSegment({
  progress,
  cmuMap,
  onSaveWork,
  onDeleteWork,
}: {
  progress: UserProgress
  cmuMap: Map<string, string> | null
  onSaveWork: (work: Omit<NotebookWork, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => void
  onDeleteWork: (id: string) => void
}) {
  const [kind, setKind] = useState<'essay' | 'poem'>('essay')
  const [editingId, setEditingId] = useState<string | undefined>(undefined)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [savedNotice, setSavedNotice] = useState(false)

  // Franklin Model Drawer
  const [activeModelId, setActiveModelId] = useState<string | null>(null)
  const [hideModel, setHideModel] = useState(false)

  // Offline 117k Rhyme Lookup (for poem mode)
  const [rhymeInput, setRhymeInput] = useState('')
  const rhymeRes = useMemo(() => {
    if (!rhymeInput.trim()) return null
    return findOfflineRhymes(rhymeInput, cmuMap, RICH_LEXICON_MAP, 14)
  }, [rhymeInput, cmuMap])

  const proseReport = useMemo(() => (kind === 'essay' ? analyzeWriting(content) : null), [kind, content])
  const poemAnalysis = useMemo(() => {
    if (kind !== 'poem' || !content.trim()) return null
    const lines = content.split('\n').filter((l) => l.trim().length > 0)
    const scans = lines.map((l) => scanPoetryLine(l, cmuMap))
    const scheme = detectRhymeScheme(scans)
    return { scans, scheme }
  }, [kind, content, cmuMap])

  const activeModel = FRANKLIN_MODELS.find((m) => m.id === activeModelId)

  const handleSave = () => {
    if (!content.trim()) return
    onSaveWork(
      {
        type: kind,
        poetryForm: kind === 'poem' ? 'free' : undefined,
        title: title.trim() || (kind === 'poem' ? '无题英文诗' : '英文随笔'),
        content: content.trim(),
      },
      editingId
    )
    setSavedNotice(true)
    playGentleChime('ok', progress.settings.chimeEnabled)
    window.setTimeout(() => setSavedNotice(false), 1800)
  }

  const handleLoadWork = (w: NotebookWork) => {
    setKind(w.type)
    setEditingId(w.id)
    setTitle(w.title)
    setContent(w.content)
  }

  return (
    <div className="space-y-4">
      {/* Mode + Franklin Model bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setKind('essay')}
            className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium ${
              kind === 'essay'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'bg-[var(--card)] border border-[var(--border)] text-[var(--ink-muted)]'
            }`}
          >
            散文 / 文章
          </button>
          <button
            type="button"
            onClick={() => setKind('poem')}
            className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium ${
              kind === 'poem'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'bg-[var(--card)] border border-[var(--border)] text-[var(--ink-muted)]'
            }`}
          >
            英文诗
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (activeModelId) {
              setActiveModelId(null)
              setHideModel(false)
            } else {
              const first = FRANKLIN_MODELS.find((m) => m.type === kind) ?? FRANKLIN_MODELS[0]
              setActiveModelId(first.id)
            }
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--warm-soft)] text-[var(--warm)] text-[12px] font-medium"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {activeModelId ? '收起范文' : '富兰克林仿写'}
        </button>
      </div>

      {/* Optional Franklin Cover-and-Reconstruct Panel */}
      {activeModel && (
        <div className="card-surface p-4 space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {FRANKLIN_MODELS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setActiveModelId(m.id)
                  setKind(m.type)
                  setHideModel(false)
                }}
                className={`px-2.5 py-1 rounded-full text-[11.5px] shrink-0 ${
                  m.id === activeModel.id
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-[var(--card-soft)] text-[var(--ink-muted)]'
                }`}
              >
                {m.title}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                speakText(activeModel.text, {
                  rate: 0.84,
                  accent: progress.settings.accent,
                  voiceURI: progress.settings.voiceURI,
                })
              }
              className="inline-flex items-center gap-1 text-[12px] text-[var(--accent)] font-medium"
            >
              <Volume2 className="w-3.5 h-3.5" />
              朗读范文
            </button>
            <button
              type="button"
              onClick={() => setHideModel((v) => !v)}
              className="inline-flex items-center gap-1 text-[12px] text-[var(--warm)] font-medium"
            >
              {hideModel ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {hideModel ? '揭开对照' : '盖住原文重写'}
            </button>
          </div>

          {!hideModel ? (
            <div className="space-y-1">
              <p className="font-serif-en text-[15.5px] leading-relaxed text-[var(--ink)] whitespace-pre-line">
                {activeModel.text}
              </p>
              <p className="text-[12px] text-[var(--ink-muted)] whitespace-pre-line">{activeModel.zh}</p>
            </div>
          ) : (
            <div className="soft-surface p-3 text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
              线索：{activeModel.cues}
            </div>
          )}
        </div>
      )}

      {/* Editorial Writing Canvas */}
      <section className="card-surface p-4 space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={kind === 'poem' ? '诗题（如 Quiet Rain）' : '标题（可选）'}
          className="w-full bg-transparent text-[16px] font-semibold text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none border-b border-[var(--border)] pb-2"
        />

        <textarea
          rows={6}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={
            kind === 'poem'
              ? '写下你的英文诗句，每行一句…\n系统会在本地离线实时标注音节数、轻重节拍与韵脚。'
              : '自由写下几句英文随笔或观点…\n系统会在本地离线检查句长呼吸节奏、中式直译与母语级换词建议。'
          }
          className="w-full bg-transparent font-serif-en text-[16.5px] leading-relaxed text-[var(--ink)] placeholder:font-sans placeholder:text-[13.5px] placeholder:text-[var(--ink-faint)] focus:outline-none resize-y"
        />

        <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!content.trim()}
              onClick={() =>
                speakText(content, {
                  rate: progress.settings.speechRate,
                  accent: progress.settings.accent,
                  voiceURI: progress.settings.voiceURI,
                })
              }
              className="inline-flex items-center gap-1 text-[13px] text-[var(--accent)] font-medium disabled:opacity-35"
            >
              <Volume2 className="w-4 h-4" />
              朗读听节奏
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(undefined)
                  setTitle('')
                  setContent('')
                }}
                className="text-[12px] text-[var(--ink-faint)]"
              >
                新建空白
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={!content.trim()}
            onClick={handleSave}
            className="h-9 px-4 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[13px] font-medium disabled:opacity-35 active:scale-95 transition-transform"
          >
            {savedNotice ? '已保存' : editingId ? '更新作品' : '存入作品集'}
          </button>
        </div>
      </section>

      {/* Live Offline Essay Coach */}
      {kind === 'essay' && proseReport && proseReport.wordCount > 0 && (
        <section className="card-surface p-4 space-y-2.5 text-[13px]">
          <div className="flex items-center justify-between">
            <span className="font-medium text-[var(--ink)]">离线文风与节奏诊断</span>
            <span className="text-[12px] px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
              {proseReport.cadenceLabel}
            </span>
          </div>
          <p className="text-[var(--ink-muted)] leading-relaxed">
            {proseReport.wordCount} 词 · {proseReport.sentenceCount} 句（均长 {proseReport.avgSentenceLength} 词）— {proseReport.cadenceTip}
          </p>
          {proseReport.issues.length > 0 && (
            <div className="space-y-2 pt-1">
              {proseReport.issues.map((iss, idx) => (
                <div key={idx} className="soft-surface px-3 py-2 space-y-0.5">
                  <div>
                    <span className="text-[var(--danger)] line-through mr-2 font-serif-en">{iss.match}</span>
                    <span className="text-[var(--accent)] font-serif-en font-semibold">→ {iss.suggestion}</span>
                  </div>
                  <div className="text-[12px] text-[var(--ink-muted)]">{iss.reason}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Live Offline Poetry Scansion + 117k Rhyme Finder */}
      {kind === 'poem' && (
        <>
          {poemAnalysis && (
            <section className="card-surface p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-[var(--ink)]">实时音节与心跳节拍</span>
                <span className="text-[12px] text-[var(--warm)] font-medium">
                  韵式：{poemAnalysis.scheme.filter(Boolean).join(' ') || '自由体'}
                </span>
              </div>
              <div className="space-y-2">
                {poemAnalysis.scans.map((s, idx) => (
                  <div key={idx} className="soft-surface px-3 py-2 flex items-center justify-between gap-2 text-[12.5px]">
                    <div className="min-w-0">
                      <div className="font-serif-en text-[14px] text-[var(--ink)] truncate">{s.line}</div>
                      <div className="text-[11px] text-[var(--ink-faint)] tracking-widest mt-0.5">{s.beats}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                        {s.syllables} 音节
                      </span>
                      {poemAnalysis.scheme[idx] && (
                        <span className="ml-1.5 text-[11px] font-semibold text-[var(--warm)]">
                          {poemAnalysis.scheme[idx]}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Offline 117k Rhyme Finder */}
          <section className="card-surface p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-[var(--ink-faint)] shrink-0" />
              <input
                type="text"
                value={rhymeInput}
                onChange={(e) => setRhymeInput(e.target.value)}
                autoCapitalize="none"
                placeholder="查 11 万词离线押韵（如 light / rain / night）…"
                className="flex-1 bg-transparent text-[14px] font-serif-en text-[var(--ink)] placeholder:font-sans placeholder:text-[13px] placeholder:text-[var(--ink-faint)] focus:outline-none"
              />
            </div>

            {rhymeRes && rhymeRes.perfect.length > 0 && (
              <div className="space-y-2 pt-1 border-t border-[var(--border)]">
                <div className="text-[11.5px] text-[var(--ink-faint)]">
                  完美押韵（点词直接插入诗尾）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {rhymeRes.perfect.map((r) => (
                    <button
                      key={r.word}
                      type="button"
                      onClick={() => {
                        setContent((prev) => (prev ? `${prev} ${r.word}` : r.word))
                        speakText(r.word, { rate: 0.85, accent: progress.settings.accent, voiceURI: progress.settings.voiceURI })
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-serif-en text-[13.5px] active:scale-95 transition-transform"
                    >
                      {r.word}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </>
      )}

      {/* Local Saved Notebook */}
      {progress.notebook.length > 0 && (
        <section className="space-y-2">
          <div className="px-1 flex items-center gap-1.5 text-[13px] font-semibold text-[var(--ink)]">
            <BookOpen className="w-4 h-4 text-[var(--accent)]" />
            我的本地作品集（{progress.notebook.length}）
          </div>
          <div className="grouped-list divide-y divide-[var(--border)]">
            {progress.notebook.map((w) => (
              <div key={w.id} className="px-4 py-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleLoadWork(w)}
                  className="flex-1 min-w-0 text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[var(--card-soft)] text-[var(--ink-muted)]">
                      {w.type === 'poem' ? '诗' : '文'}
                    </span>
                    <span className="text-[14px] font-medium text-[var(--ink)] truncate">{w.title}</span>
                  </div>
                  <p className="mt-1 font-serif-en text-[12.5px] text-[var(--ink-faint)] truncate">
                    {w.content.replace(/\n/g, ' / ')}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteWork(w.id)}
                  aria-label="删除作品"
                  className="p-2 text-[var(--ink-faint)] hover:text-[var(--danger)]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
