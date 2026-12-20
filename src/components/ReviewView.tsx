import { useMemo, useState } from 'react'
import {
  Volume2,
  CheckCircle2,
  Plus,
  BookOpen,
  Sparkles,
  RotateCw,
} from 'lucide-react'
import { CORE_LEXICON } from '../data/coreLexicon'
import { RICH_LEXICON_MAP } from '../data/lexiconIndex'
import { decodeWord } from '../utils/phonicsEngine'
import { getDueCards, previewNextIntervalLabel, type ReviewRating } from '../utils/srs'
import { playGentleChime, speakText } from '../utils/audio'
import type { CefrLevel, UserProgress } from '../types'
import { ShadowingRecorder } from './ShadowingRecorder'

type ReviewMode = 'decode' | 'spell' | 'context' | 'speak'

interface ReviewViewProps {
  cmuMap: Map<string, string> | null
  progress: UserProgress
  onRateCard: (word: string, rating: ReviewRating) => void
  onBatchAddLevel: (level: CefrLevel) => number
  onOpenWordInDecoder: (word: string) => void
}

const LEVELS: { id: CefrLevel; label: string; desc: string }[] = [
  { id: 'A0', label: 'A0 启蒙', desc: '拼读直拼高频词' },
  { id: 'A1', label: 'A1 筑基', desc: '日常核心画面词' },
  { id: 'A2', label: 'A2 鲜活', desc: '生动动词与意象' },
  { id: 'B1', label: 'B1 逻辑', desc: '思考与随笔核心' },
  { id: 'B2', label: 'B2 地道', desc: '细腻层次与语感' },
  { id: 'C1', label: 'C1 文学', desc: '散文诗歌高阶精词' },
  { id: 'C2', label: 'C2 母语', desc: '诗意与凝练神韵' },
]

export function ReviewView({
  cmuMap,
  progress,
  onRateCard,
  onBatchAddLevel,
  onOpenWordInDecoder,
}: ReviewViewProps) {
  const [mode, setMode] = useState<ReviewMode>('decode')
  const [revealed, setRevealed] = useState(false)
  const [spellInput, setSpellInput] = useState('')
  const [spellFeedback, setSpellFeedback] = useState<'idle' | 'ok' | 'retry'>('idle')
  const [showDeckManager, setShowDeckManager] = useState(false)
  const [batchMsg, setBatchMsg] = useState('')

  const { accent, voiceURI, speechRate, chimeEnabled } = progress.settings

  const dueCards = useMemo(() => getDueCards(progress.srsDeck), [progress.srsDeck])
  const currentCard = dueCards[0] ?? null
  const decoded = useMemo(
    () => (currentCard ? decodeWord(currentCard.word, cmuMap, RICH_LEXICON_MAP) : null),
    [currentCard, cmuMap]
  )

  const totalDeckCount = Object.keys(progress.srsDeck).length
  const masteredCount = Object.values(progress.srsDeck).filter((c) => c.intervalDays >= 7).length

  const resetCardUi = () => {
    setRevealed(false)
    setSpellInput('')
    setSpellFeedback('idle')
  }

  const handleRate = (rating: ReviewRating) => {
    if (!currentCard) return
    onRateCard(currentCard.word, rating)
    playGentleChime(rating >= 3 ? 'ok' : 'tap', chimeEnabled)
    resetCardUi()
  }

  const checkSpelling = () => {
    if (!currentCard) return
    if (spellInput.trim().toLowerCase() === currentCard.word.toLowerCase()) {
      setSpellFeedback('ok')
      setRevealed(true)
      playGentleChime('ok', chimeEnabled)
    } else {
      setSpellFeedback('retry')
      playGentleChime('soft-no', chimeEnabled)
    }
  }

  const makeClozeSentence = (example: string, word: string) => {
    const re = new RegExp(`\\b${word}[a-z]*\\b`, 'i')
    return example.replace(re, '______')
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">遗忘曲线复习</h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
            待复习 {dueCards.length} 词 · 词本共 {totalDeckCount} 词 · 已稳固 {masteredCount} 词
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowDeckManager((v) => !v)}
          className="pill-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold"
          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          <Plus className="w-3.5 h-3.5" />
          {showDeckManager ? '返回复习' : '添加分级词包'}
        </button>
      </div>

      {/* Mode Switcher */}
      {!showDeckManager && (
        <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl" style={{ backgroundColor: 'var(--card-soft)' }}>
          {(
            [
              ['decode', '看词拆读'],
              ['spell', '听音盲拼'],
              ['context', '语境填空'],
              ['speak', '开口说'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMode(id)
                resetCardUi()
              }}
              className="py-2 rounded-xl text-xs font-semibold"
              style={{
                backgroundColor: mode === id ? 'var(--card)' : 'transparent',
                color: mode === id ? 'var(--accent)' : 'var(--ink-muted)',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Deck Manager View */}
      {showDeckManager ? (
        <div className="space-y-3">
          {batchMsg && (
            <div
              className="p-3 rounded-2xl text-xs font-medium"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              {batchMsg}
            </div>
          )}
          <div className="card-surface p-4 space-y-2.5">
            <h2 className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
              按阶段一键加入精编核心词（含音节、核心画面与地道例句）
            </h2>
            <div className="space-y-2">
              {LEVELS.map((lv) => {
                const count = CORE_LEXICON.filter((e) => e.level === lv.id).length
                const added = CORE_LEXICON.filter(
                  (e) => e.level === lv.id && Boolean(progress.srsDeck[e.word.toLowerCase()])
                ).length
                return (
                  <div
                    key={lv.id}
                    className="soft-surface p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-semibold">
                        {lv.label}{' '}
                        <span className="text-xs font-normal" style={{ color: 'var(--ink-muted)' }}>
                          ({added}/{count})
                        </span>
                      </div>
                      <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                        {lv.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const n = onBatchAddLevel(lv.id)
                        setBatchMsg(
                          n > 0 ? `已将 ${lv.label} 的 ${n} 个新词加入你的遗忘曲线词本！` : `${lv.label} 词包已经全部在你的词本里了。`
                        )
                        playGentleChime('ok', chimeEnabled)
                      }}
                      className="pill-btn px-3 py-1.5 rounded-full text-xs font-semibold shrink-0"
                      style={{
                        backgroundColor: added >= count ? 'var(--card)' : 'var(--accent)',
                        color: added >= count ? 'var(--ink-muted)' : 'var(--accent-ink)',
                      }}
                    >
                      {added >= count ? '已全加入' : '一键加入'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          {/* All cards in user's deck */}
          <div className="card-surface p-4 space-y-2.5">
            <h2 className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
              我的词本总览（点击词跳到拆读器）
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {Object.values(progress.srsDeck).map((c) => (
                <button
                  key={c.word}
                  type="button"
                  onClick={() => onOpenWordInDecoder(c.word)}
                  className="pill-btn px-2.5 py-1 rounded-xl text-xs"
                  style={{ backgroundColor: 'var(--card-soft)', color: 'var(--ink)' }}
                >
                  <span className="font-serif-en font-medium">{c.word}</span>
                  <span className="ml-1 text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                    {c.intervalDays >= 1 ? `${Math.round(c.intervalDays)}d` : '新'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : currentCard && decoded ? (
        /* Active Review Card */
        <div className="card-surface p-5 space-y-4">
          {/* Prompt Section by Mode */}
          {mode === 'decode' && (
            <div className="text-center space-y-3 py-2">
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                先试着自己按音节拼读出来，再点揭晓核对
              </p>
              <div className="font-serif-en text-4xl font-semibold tracking-tight">{decoded.word}</div>
              <div className="flex justify-center gap-1.5">
                {decoded.syllables.map((s, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg font-serif-en text-sm"
                    style={{
                      backgroundColor: i === decoded.primaryStressIndex ? 'var(--warm-soft)' : 'var(--card-soft)',
                      color: i === decoded.primaryStressIndex ? 'var(--warm)' : 'var(--ink-muted)',
                    }}
                  >
                    {s}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => speakText(decoded.word, { rate: speechRate, accent, voiceURI })}
                className="pill-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Volume2 className="w-4 h-4" />
                听发音 ({decoded.ipa})
              </button>
            </div>
          )}

          {mode === 'spell' && (
            <div className="space-y-3 py-1">
              <div className="text-center space-y-2">
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  听声音 + 看中文画面，拼出这个单词（练「能读就会写」）
                </p>
                <p className="text-lg font-semibold">
                  {currentCard.customZh || decoded.lexicon?.zh || '点击下方按钮听音拼写'}
                </p>
                <div className="flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakText(decoded.word, { rate: 0.72, accent, voiceURI })}
                    className="pill-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    <Volume2 className="w-4 h-4" /> 慢速听音
                  </button>
                  <button
                    type="button"
                    onClick={() => speakText(decoded.word, { rate: speechRate, accent, voiceURI })}
                    className="pill-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    正常语速
                  </button>
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={spellInput}
                  onChange={(e) => {
                    setSpellInput(e.target.value)
                    setSpellFeedback('idle')
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && checkSpelling()}
                  placeholder={`共 ${decoded.syllables.length} 音节 · ${decoded.word.length} 字母`}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="flex-1 px-3.5 py-2.5 rounded-xl text-base font-serif-en outline-none"
                  style={{
                    backgroundColor: 'var(--card-soft)',
                    border: '1px solid var(--border)',
                    color: 'var(--ink)',
                  }}
                />
                <button
                  type="button"
                  onClick={checkSpelling}
                  className="pill-btn px-4 py-2.5 rounded-xl text-xs font-semibold"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  核对
                </button>
              </div>
              {spellFeedback === 'ok' && (
                <p className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                  ✓ 拼写完全正确：{decoded.word}！
                </p>
              )}
              {spellFeedback === 'retry' && (
                <p className="text-xs" style={{ color: 'var(--warm)' }}>
                  提示首字母：{decoded.syllables.map((s) => `${s[0]}…`).join(' · ')}，再试一次或点下方揭晓。
                </p>
              )}
            </div>
          )}

          {mode === 'context' && (
            <div className="space-y-3 py-1">
              <p className="text-xs text-center" style={{ color: 'var(--ink-muted)' }}>
                在母语真实语境里想起这个词（不孤立背单词）
              </p>
              <div className="soft-surface p-4 space-y-2">
                <p className="font-serif-en text-base leading-relaxed">
                  {decoded.lexicon
                    ? makeClozeSentence(decoded.lexicon.example, decoded.word)
                    : `Think of the word meaning: ${currentCard.customZh || decoded.word}`}
                </p>
                {decoded.lexicon && (
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {decoded.lexicon.exampleZh}
                  </p>
                )}
              </div>
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() =>
                    speakText(decoded.lexicon?.example || decoded.word, {
                      rate: speechRate,
                      accent,
                      voiceURI,
                    })
                  }
                  className="pill-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <Volume2 className="w-4 h-4" /> 听整句语感
                </button>
              </div>
            </div>
          )}

          {mode === 'speak' && (
            <div className="space-y-3 py-1">
              <div className="text-center space-y-1.5">
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  看着中文意图，直接大声说出英文单词或整句话，再用录音比对原声！
                </p>
                <p className="text-lg font-semibold">
                  {currentCard.customZh || decoded.lexicon?.zh || decoded.word}
                </p>
                {decoded.lexicon && (
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    例句意图：{decoded.lexicon.exampleZh}
                  </p>
                )}
              </div>
              <ShadowingRecorder
                referenceText={decoded.lexicon?.example || decoded.word}
                accent={accent}
                voiceURI={voiceURI}
                rate={speechRate}
                compact
              />
            </div>
          )}

          {/* Reveal Answer or Rating Buttons */}
          {!revealed ? (
            <button
              type="button"
              onClick={() => {
                setRevealed(true)
                speakText(decoded.word, { rate: speechRate, accent, voiceURI })
              }}
              className="pill-btn w-full py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-1.5"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <RotateCw className="w-4 h-4" />
              揭晓答案与底层画面
            </button>
          ) : (
            <div className="space-y-3.5 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-serif-en text-2xl font-bold">{decoded.word}</span>
                  <span className="font-mono text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {decoded.ipa}
                  </span>
                </div>
                <p className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                  {currentCard.customZh || decoded.lexicon?.zh || '（自定义收藏词）'}
                </p>
                {decoded.lexicon && (
                  <>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                      画面：{decoded.lexicon.coreImage}
                    </p>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--warm)' }}>
                      拼读：{decoded.lexicon.phonicsNote}
                    </p>
                    <div className="soft-surface p-3 mt-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-serif-en text-sm">{decoded.lexicon.example}</p>
                        <button
                          type="button"
                          onClick={() =>
                            speakText(decoded.lexicon!.example, { rate: speechRate, accent, voiceURI })
                          }
                          className="pill-btn p-1 rounded-full shrink-0"
                          style={{ color: 'var(--accent)' }}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                        {decoded.lexicon.exampleZh}
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* 4 Gentle Spaced Repetition Rating Buttons */}
              <div className="space-y-1.5">
                <p className="text-[11px] text-center" style={{ color: 'var(--ink-muted)' }}>
                  凭感觉诚实选一个，遗忘曲线自动排下次见面时间：
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      [1, '还没印象', 'var(--danger-soft)', 'var(--danger)'],
                      [2, '有点模糊', 'var(--warm-soft)', 'var(--warm)'],
                      [3, '顺畅记住', 'var(--accent-soft)', 'var(--accent)'],
                      [4, '脱口而出', 'var(--accent)', 'var(--accent-ink)'],
                    ] as const
                  ).map(([rating, label, bg, fg]) => (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => handleRate(rating)}
                      className="pill-btn py-2.5 px-1 rounded-xl text-center space-y-0.5"
                      style={{ backgroundColor: bg, color: fg }}
                    >
                      <div className="text-xs font-semibold">{label}</div>
                      <div className="text-[10px] opacity-85">
                        {previewNextIntervalLabel(currentCard, rating)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* All Caught Up State */
        <div className="card-surface p-7 text-center space-y-3">
          <div
            className="w-12 h-12 mx-auto rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-base font-semibold">今日到期词卡全部复习完了！</h2>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            大脑在放松和睡眠时会自动巩固刚才的记忆。如果想继续扩词，可以按阶段加入下一批词包，或去读一首短诗。
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowDeckManager(true)}
              className="pill-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              添加新级别词包
            </button>
          </div>
        </div>
      )}

      {/* Helpful tip */}
      {!showDeckManager && (
        <div className="soft-surface p-3.5 flex items-start gap-2.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
          <BookOpen className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
          <p className="leading-relaxed">
            科学记忆秘诀：同一批词在「看词拆读 → 听音盲拼 → 语境填空 → 开口说」里走一遍，比死背中文翻译牢 5 倍。
          </p>
        </div>
      )}
    </div>
  )
}
