import { useMemo, useState } from 'react'
import { X, Volume2, ArrowRight, Check, Eye, EyeOff, BookmarkPlus, RotateCcw } from 'lucide-react'
import type {
  ChoiceCompareStep,
  CurriculumUnit,
  FranklinWriteStep,
  LessonStep,
  MorphemeLegoStep,
  NotebookWork,
  PhonemeDiscoverStep,
  SentenceBuildStep,
  SoundBox,
  SoundSpellStep,
  StoryAcquireStep,
  UserSettings,
  WordChainStep,
} from '../types'
import { playGentleChime, speakText, stopSpeaking } from '../utils/audio'
import { analyzeWriting } from '../utils/writingAnalyzer'
import { scanPoetryLine } from '../utils/phonicsEngine'
import { SceneArt } from './SceneArt'
import { SoundBoxSpellDrill } from './SoundBoxesRow'
import { ShadowingRecorder } from './ShadowingRecorder'

interface LessonRunnerProps {
  unit: CurriculumUnit
  settings: UserSettings
  cmuMap: Map<string, string> | null
  onClose: () => void
  onComplete: (unit: CurriculumUnit) => void
  onSaveWork: (work: Omit<NotebookWork, 'id' | 'createdAt' | 'updatedAt'>) => void
}

export function LessonRunner({
  unit,
  settings,
  cmuMap,
  onClose,
  onComplete,
  onSaveWork,
}: LessonRunnerProps) {
  const [stepIdx, setStepIdx] = useState(0)
  const [finished, setFinished] = useState(false)

  const totalSteps = unit.steps.length
  const currentStep = unit.steps[stepIdx]

  const handleNextStep = () => {
    stopSpeaking()
    if (stepIdx + 1 < totalSteps) {
      playGentleChime('tap', settings.chimeEnabled)
      setStepIdx((i) => i + 1)
    } else {
      playGentleChime('complete', settings.chimeEnabled)
      onComplete(unit)
      setFinished(true)
    }
  }

  const handleExit = () => {
    stopSpeaking()
    onClose()
  }

  if (finished) {
    return (
      <div className="min-h-full flex flex-col justify-between px-5 safe-top safe-bottom py-6 max-w-md mx-auto">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleExit}
            aria-label="关闭"
            className="w-9 h-9 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--ink-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-auto space-y-6 py-6 text-center">
          <div className="card-surface p-6 space-y-4">
            <SceneArt scene={unit.scene} className="w-full h-28" />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[12px] font-medium">
              <Check className="w-3.5 h-3.5" />
              第 {unit.number} 关完成
            </div>
            <h2 className="text-[22px] font-semibold text-[var(--ink)]">{unit.title}</h2>
            <p className="text-[13.5px] text-[var(--ink-muted)] leading-relaxed">
              本关的 {unit.keyWords.length} 个核心词已自动收入「巩固 → 记忆复习」，之后会按遗忘曲线提醒你轻松回想。
            </p>
            <div className="grid grid-cols-2 gap-2 pt-2 text-left">
              {unit.keyWords.map((w) => (
                <button
                  key={w.word}
                  type="button"
                  onClick={() => speakText(w.word, { rate: 0.85, accent: settings.accent, voiceURI: settings.voiceURI })}
                  className="soft-surface px-3 py-2.5 flex items-center justify-between active:scale-95 transition-transform"
                >
                  <div>
                    <div className="font-serif-en text-[16px] font-semibold text-[var(--ink)]">{w.word}</div>
                    <div className="text-[11px] text-[var(--ink-muted)] truncate max-w-[100px]">{w.zh}</div>
                  </div>
                  <Volume2 className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExit}
          className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium active:scale-[0.98] transition-transform"
        >
          回到学习路线
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-full flex flex-col max-w-md mx-auto px-5 safe-top safe-bottom">
      {/* Slim focus top bar */}
      <header className="flex items-center gap-3 py-3">
        <button
          type="button"
          onClick={handleExit}
          aria-label="退出本关"
          className="w-9 h-9 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--ink-muted)] shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
            style={{ width: `${Math.round(((stepIdx + 1) / totalSteps) * 100)}%` }}
          />
        </div>
        <span className="text-[12px] font-medium text-[var(--ink-faint)] tabular-nums shrink-0">
          {stepIdx + 1} / {totalSteps}
        </span>
      </header>

      {/* Current single interactive step */}
      <main className="flex-1 py-2 pb-6">
        <StepBody
          key={`${unit.id}-${stepIdx}`}
          step={currentStep}
          settings={settings}
          cmuMap={cmuMap}
          onStepDone={handleNextStep}
          isLast={stepIdx + 1 === totalSteps}
          onSaveWork={onSaveWork}
        />
      </main>
    </div>
  )
}

// ============================================================
// Step Dispatcher & Dedicated Interactive Engines
// ============================================================

function StepBody({
  step,
  settings,
  cmuMap,
  onStepDone,
  isLast,
  onSaveWork,
}: {
  step: LessonStep
  settings: UserSettings
  cmuMap: Map<string, string> | null
  onStepDone: () => void
  isLast: boolean
  onSaveWork: (work: Omit<NotebookWork, 'id' | 'createdAt' | 'updatedAt'>) => void
}) {
  switch (step.type) {
    case 'phoneme-discover':
      return <PhonemeDiscoverView step={step} settings={settings} onNext={onStepDone} isLast={isLast} />
    case 'word-chain':
      return <WordChainView step={step} settings={settings} onNext={onStepDone} isLast={isLast} />
    case 'sound-spell':
      return <SoundSpellView step={step} settings={settings} onNext={onStepDone} isLast={isLast} />
    case 'morpheme-lego':
      return <MorphemeLegoView step={step} settings={settings} onNext={onStepDone} isLast={isLast} />
    case 'story-acquire':
      return <StoryAcquireView step={step} settings={settings} onNext={onStepDone} isLast={isLast} />
    case 'choice-compare':
      return <ChoiceCompareView step={step} settings={settings} onNext={onStepDone} isLast={isLast} />
    case 'sentence-build':
      return <SentenceBuildView step={step} settings={settings} onNext={onStepDone} isLast={isLast} />
    case 'franklin-write':
      return (
        <FranklinWriteView
          step={step}
          settings={settings}
          cmuMap={cmuMap}
          onNext={onStepDone}
          isLast={isLast}
          onSaveWork={onSaveWork}
        />
      )
  }
}

function StepHeader({ label, title, insight }: { label: string; title: string; insight: string }) {
  return (
    <div className="space-y-1.5 mb-5">
      <div className="text-[11px] font-semibold tracking-wide text-[var(--warm)]">{label}</div>
      <h2 className="text-[20px] font-semibold text-[var(--ink)] leading-snug">{title}</h2>
      <p className="text-[13.5px] text-[var(--ink-muted)] leading-relaxed">{insight}</p>
    </div>
  )
}

// ------------------------------------------------------------
// 1. Phoneme Discover (Tap to Hear Pure Sounds & Contrasts)
// ------------------------------------------------------------
function PhonemeDiscoverView({
  step,
  settings,
  onNext,
  isLast,
}: {
  step: PhonemeDiscoverStep
  settings: UserSettings
  onNext: () => void
  isLast: boolean
}) {
  const [heard, setHeard] = useState<Set<number>>(new Set())

  const tapCard = (idx: number, textToSpeak: string) => {
    playGentleChime('tap', settings.chimeEnabled)
    speakText(textToSpeak, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })
    setHeard((prev) => new Set(prev).add(idx))
  }

  return (
    <div className="space-y-5">
      <StepHeader label={step.label} title={step.title} insight={step.insight} />

      <div className="grid grid-cols-2 gap-3">
        {step.cards.map((c, idx) => {
          const played = heard.has(idx)
          return (
            <div
              key={c.grapheme}
              className={`card-surface p-4 flex flex-col justify-between gap-2.5 transition-all ${
                played ? 'border-[var(--accent)]/40' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => tapCard(idx, `${c.speakCue}. ${c.sampleWord}`)}
                className="text-left space-y-1 active:scale-[0.98] transition-transform"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif-en text-[24px] font-semibold text-[var(--accent)] leading-none">
                    {c.grapheme}
                  </span>
                  <Volume2 className={`w-4 h-4 ${played ? 'text-[var(--accent)]' : 'text-[var(--ink-faint)]'}`} />
                </div>
                <div className="text-[12px] font-medium text-[var(--warm)]">{c.ipa}</div>
                <div className="text-[12px] text-[var(--ink-muted)]">{c.cueZh}</div>
              </button>

              <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between gap-1 text-[12px]">
                {c.contrastWord ? (
                  <button
                    type="button"
                    onClick={() => tapCard(idx, `${c.contrastWord}. ${c.sampleWord}`)}
                    className="w-full flex items-center justify-between text-left"
                  >
                    <span className="font-serif-en text-[var(--ink-muted)]">
                      {c.contrastWord} → <strong className="text-[var(--ink)]">{c.sampleWord}</strong>
                    </span>
                    <span className="text-[11px] text-[var(--ink-faint)]">{c.sampleZh}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => tapCard(idx, c.sampleWord)}
                    className="w-full flex items-center justify-between text-left"
                  >
                    <span className="font-serif-en font-semibold text-[var(--ink)]">{c.sampleWord}</span>
                    <span className="text-[11px] text-[var(--ink-faint)]">{c.sampleZh}</span>
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <button
        type="button"
        onClick={onNext}
        className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
      >
        {isLast ? '完成本关' : '听清楚了，下一步'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ------------------------------------------------------------
// 2. Word Chaining (Orton-Gillingham: Swap 1 Sound -> 5 Words!)
// ------------------------------------------------------------
function WordChainView({
  step,
  settings,
  onNext,
  isLast,
}: {
  step: WordChainStep
  settings: UserSettings
  onNext: () => void
  isLast: boolean
}) {
  // Link 0 is the anchor word; interactive swaps start at link 1
  const [linkIdx, setLinkIdx] = useState(1)
  const [wrongOpt, setWrongOpt] = useState<string | null>(null)
  const [chainDone, setChainDone] = useState(step.links.length <= 1)

  const currentTarget = step.links[Math.min(linkIdx, step.links.length - 1)]
  const unlocked = step.links.slice(0, chainDone ? step.links.length : linkIdx)

  const handleChoose = (opt: string) => {
    const slotIdx = currentTarget.changedSlotIndex ?? 0
    const expected = currentTarget.slots[slotIdx]
    if (opt === expected) {
      playGentleChime('ok', settings.chimeEnabled)
      setWrongOpt(null)
      speakText(currentTarget.word, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })
      if (linkIdx + 1 < step.links.length) {
        setLinkIdx((i) => i + 1)
      } else {
        setChainDone(true)
      }
    } else {
      playGentleChime('soft-no', settings.chimeEnabled)
      setWrongOpt(opt)
    }
  }

  return (
    <div className="space-y-5">
      <StepHeader label={step.label} title={step.title} insight={step.insight} />

      {/* Unlocked chain trail */}
      <div className="flex flex-wrap items-center gap-1.5">
        {unlocked.map((item, idx) => (
          <button
            key={item.word}
            type="button"
            onClick={() => speakText(item.word, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[13px] active:scale-95 transition-transform"
          >
            {idx > 0 && <span className="opacity-50 text-[11px]">→</span>}
            <span className="font-serif-en font-semibold">{item.word}</span>
            <span className="text-[11px] opacity-80">{item.zh}</span>
          </button>
        ))}
      </div>

      {!chainDone ? (
        <div className="card-surface p-5 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[var(--ink)]">{currentTarget.promptZh}</span>
            <button
              type="button"
              onClick={() => speakText(currentTarget.word, { rate: 0.8, accent: settings.accent, voiceURI: settings.voiceURI })}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--card-soft)] text-[12px] text-[var(--accent)]"
            >
              <Volume2 className="w-3.5 h-3.5" />
              听目标词
            </button>
          </div>

          {/* Sound boxes with 1 active swap slot */}
          <div className="flex items-center justify-center gap-2">
            {currentTarget.slots.map((slot, sIdx) => {
              const isSwapping = sIdx === (currentTarget.changedSlotIndex ?? 0)
              return (
                <div
                  key={sIdx}
                  className={`min-w-[58px] h-[64px] px-3 rounded-xl border flex items-center justify-center font-serif-en text-[26px] font-semibold ${
                    isSwapping
                      ? 'border-[var(--warm)] bg-[var(--warm-soft)] text-[var(--warm)] ring-2 ring-[var(--warm)]/25'
                      : 'border-[var(--border-strong)] bg-[var(--card-soft)] text-[var(--ink)]'
                  }`}
                >
                  {isSwapping ? '?' : slot}
                </div>
              )
            })}
          </div>

          {/* 3 tile choices */}
          <div className="grid grid-cols-3 gap-2.5">
            {(currentTarget.options ?? []).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleChoose(opt)}
                className={`h-13 rounded-xl border font-serif-en text-[22px] font-semibold active:scale-95 transition-all ${
                  wrongOpt === opt
                    ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                    : 'border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--accent)]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="card-surface p-5 text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 text-[var(--accent)] text-[13px] font-medium">
            <Check className="w-4 h-4" />
            一口气解锁 {step.links.length} 个同族词！
          </div>
          <p className="text-[13px] text-[var(--ink-muted)]">
            轻点上方任意词片再听一遍，感受它们共享同一个拼读底盘。
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={onNext}
        disabled={!chainDone}
        className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 disabled:opacity-35 active:scale-[0.98] transition-transform"
      >
        {isLast ? '完成本关' : '继续下一步'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ------------------------------------------------------------
// 3. Sound-Box Spelling Step (Progressive Fading for 2-3 Words)
// ------------------------------------------------------------
function SoundSpellView({
  step,
  settings,
  onNext,
  isLast,
}: {
  step: SoundSpellStep
  settings: UserSettings
  onNext: () => void
  isLast: boolean
}) {
  const [wordIdx, setWordIdx] = useState(0)
  const [masteredSet, setMasteredSet] = useState<Set<number>>(new Set())

  const cur = step.words[wordIdx]
  const boxes: SoundBox[] = useMemo(
    () =>
      cur.boxes.map((b) => ({
        ...b,
        syllableIndex: 0,
        stressed: true,
      })),
    [cur]
  )

  const allDone = masteredSet.size >= step.words.length

  return (
    <div className="space-y-5">
      <StepHeader label={step.label} title={step.title} insight={step.insight} />

      {/* Word selector pills */}
      <div className="flex items-center justify-center gap-2">
        {step.words.map((w, idx) => {
          const done = masteredSet.has(idx)
          const active = idx === wordIdx
          return (
            <button
              key={w.word}
              type="button"
              onClick={() => setWordIdx(idx)}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium flex items-center gap-1 transition-all ${
                active
                  ? 'bg-[var(--ink)] text-[var(--bg)]'
                  : done
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'bg-[var(--card)] border border-[var(--border)] text-[var(--ink-muted)]'
              }`}
            >
              {done && <Check className="w-3.5 h-3.5" />}
              词 {idx + 1}
            </button>
          )
        })}
      </div>

      <div className="card-surface p-5">
        <SoundBoxSpellDrill
          key={cur.word}
          word={cur.word}
          zh={cur.zh}
          ipa={cur.ipa}
          boxes={boxes}
          accent={settings.accent}
          voiceURI={settings.voiceURI}
          chimeEnabled={settings.chimeEnabled}
          onMastered={() => {
            setMasteredSet((prev) => new Set(prev).add(wordIdx))
            if (wordIdx + 1 < step.words.length) {
              window.setTimeout(() => setWordIdx(wordIdx + 1), 900)
            }
          }}
        />
      </div>

      <button
        type="button"
        onClick={onNext}
        className={`w-full h-12 rounded-xl text-[15px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-all ${
          allDone
            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
            : 'bg-[var(--card)] border border-[var(--border-strong)] text-[var(--ink-muted)]'
        }`}
      >
        {allDone ? (isLast ? '完成本关' : '全部拼牢了，下一步') : '进入下一步'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ------------------------------------------------------------
// 4. Morpheme Lego (Syllable Scissor OR Prefix+Root Snapper)
// ------------------------------------------------------------
function MorphemeLegoView({
  step,
  settings,
  onNext,
  isLast,
}: {
  step: MorphemeLegoStep
  settings: UserSettings
  onNext: () => void
  isLast: boolean
}) {
  const [idx, setIdx] = useState(0)
  const [sliced, setSliced] = useState(false)
  const [snappedOk, setSnappedOk] = useState(false)
  const [wrongPref, setWrongPref] = useState<string | null>(null)

  if (step.mode === 'slice' && step.sliceItems) {
    const item = step.sliceItems[idx]
    const total = step.sliceItems.length
    const isEnd = idx + 1 === total && sliced

    return (
      <div className="space-y-5">
        <StepHeader label={step.label} title={step.title} insight={step.insight} />

        <div className="card-surface p-6 text-center space-y-5">
          <div className="text-[12px] text-[var(--ink-faint)]">
            {idx + 1} / {total} · {item.zh}
          </div>

          {!sliced ? (
            <button
              type="button"
              onClick={() => {
                setSliced(true)
                playGentleChime('ok', settings.chimeEnabled)
                speakText(item.word, { rate: 0.78, accent: settings.accent, voiceURI: settings.voiceURI })
              }}
              className="mx-auto px-6 py-4 rounded-2xl bg-[var(--card-soft)] border border-[var(--border-strong)] active:scale-95 transition-transform"
            >
              <div className="font-serif-en text-[32px] font-semibold text-[var(--ink)] tracking-wide">
                {item.word}
              </div>
              <div className="mt-1.5 text-[12px] text-[var(--warm)] font-medium">
                轻点一下，切开音节读出来
              </div>
            </button>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2.5">
                {item.parts.map((part, pIdx) => (
                  <div key={pIdx} className="flex items-center gap-2.5">
                    {pIdx > 0 && <span className="text-[var(--warm)] font-semibold text-[20px]">|</span>}
                    <span
                      className={`px-4 py-2.5 rounded-xl font-serif-en text-[28px] font-semibold ${
                        pIdx === 0
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/35'
                          : 'bg-[var(--warm-soft)] text-[var(--warm)] border border-[var(--warm)]/35'
                      }`}
                    >
                      {part}
                    </span>
                  </div>
                ))}
              </div>
              <div className="text-[13px] text-[var(--ink-muted)]">{item.ipa}</div>
              <p className="soft-surface px-4 py-2.5 text-[13px] text-[var(--ink)] leading-relaxed">
                {item.tip}
              </p>
              <button
                type="button"
                onClick={() => speakText(item.word, { rate: 0.78, accent: settings.accent, voiceURI: settings.voiceURI })}
                className="inline-flex items-center gap-1.5 text-[13px] text-[var(--accent)] font-medium"
              >
                <Volume2 className="w-4 h-4" />
                再听一遍
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={!sliced}
          onClick={() => {
            if (isEnd) onNext()
            else {
              setIdx((i) => i + 1)
              setSliced(false)
            }
          }}
          className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 disabled:opacity-35 active:scale-[0.98] transition-transform"
        >
          {isEnd ? (isLast ? '完成本关' : '切词掌握，下一步') : '切下一个词'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    )
  }

  // Snap mode: Prefix + Root Lego
  const items = step.snapItems ?? []
  const cur = items[idx]
  const isEnd = idx + 1 === items.length && snappedOk

  return (
    <div className="space-y-5">
      <StepHeader label={step.label} title={step.title} insight={step.insight} />

      {cur && (
        <div className="card-surface p-5 space-y-5">
          <div className="text-center space-y-1">
            <div className="text-[12px] text-[var(--ink-faint)]">
              词根乐高 {idx + 1} / {items.length}
            </div>
            <div className="text-[16px] font-medium text-[var(--ink)]">
              拼出「<span className="text-[var(--accent)]">{cur.resultZh}</span>」
            </div>
          </div>

          <div className="flex items-center justify-center gap-2">
            <div
              className={`min-w-[82px] h-14 px-3 rounded-xl border flex flex-col items-center justify-center ${
                snappedOk
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'border-dashed border-[var(--warm)] bg-[var(--warm-soft)]/50 text-[var(--warm)]'
              }`}
            >
              <span className="font-serif-en text-[20px] font-semibold">
                {snappedOk ? `${cur.prefix}-` : '选前缀'}
              </span>
              {snappedOk && <span className="text-[10px]">{cur.prefixZh}</span>}
            </div>
            <span className="text-[var(--ink-faint)] text-lg">+</span>
            <div className="min-w-[96px] h-14 px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--card-soft)] flex flex-col items-center justify-center">
              <span className="font-serif-en text-[22px] font-semibold text-[var(--ink)]">{cur.root}</span>
              <span className="text-[10px] text-[var(--ink-muted)]">{cur.rootZh}</span>
            </div>
          </div>

          {!snappedOk ? (
            <div className="grid grid-cols-3 gap-2.5">
              {cur.options.map((opt) => (
                <button
                  key={opt.prefix}
                  type="button"
                  onClick={() => {
                    if (opt.prefix === cur.prefix) {
                      setSnappedOk(true)
                      setWrongPref(null)
                      playGentleChime('ok', settings.chimeEnabled)
                      speakText(cur.resultWord, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })
                    } else {
                      setWrongPref(opt.prefix)
                      playGentleChime('soft-no', settings.chimeEnabled)
                    }
                  }}
                  className={`py-3 px-2 rounded-xl border text-center active:scale-95 transition-all ${
                    wrongPref === opt.prefix
                      ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                      : 'border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)]'
                  }`}
                >
                  <div className="font-serif-en text-[18px] font-semibold">{opt.prefix}-</div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">{opt.zh}</div>
                </button>
              ))}
            </div>
          ) : (
            <div className="soft-surface p-4 text-center space-y-1.5">
              <div className="font-serif-en text-[24px] font-semibold text-[var(--accent)]">
                {cur.resultWord} <span className="text-[13px] font-sans font-normal text-[var(--ink-muted)]">{cur.ipa}</span>
              </div>
              <p className="text-[13px] text-[var(--ink-muted)]">{cur.memoryHook}</p>
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        disabled={!snappedOk}
        onClick={() => {
          if (isEnd) onNext()
          else {
            setIdx((i) => i + 1)
            setSnappedOk(false)
            setWrongPref(null)
          }
        }}
        className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 disabled:opacity-35 active:scale-[0.98] transition-transform"
      >
        {isEnd ? (isLast ? '完成本关' : '词根已打通，下一步') : '拼下一个词'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ------------------------------------------------------------
// 5. Story Acquire (Krashen i+1 + Dual Coding + Context Cloze)
// ------------------------------------------------------------
function StoryAcquireView({
  step,
  settings,
  onNext,
  isLast,
}: {
  step: StoryAcquireStep
  settings: UserSettings
  onNext: () => void
  isLast: boolean
}) {
  const [phase, setPhase] = useState<'read' | 'cloze'>('read')
  const [peekWord, setPeekWord] = useState<string | null>(null)
  const [filledLines, setFilledLines] = useState<Record<number, string>>({})
  const [activeBlank, setActiveBlank] = useState<number>(0)
  const [wrongChoice, setWrongChoice] = useState<string | null>(null)

  const shuffledBank = useMemo(() => {
    const arr = [...step.words]
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (i * 7 + 3) % (i + 1)
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }, [step.words])

  const allRestored = Object.keys(filledLines).length >= step.lines.length

  const speakStory = () => {
    const full = step.lines.map((l) => l.en).join(' ')
    speakText(full, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })
  }

  const handleChooseWord = (word: string) => {
    const expected = step.lines[activeBlank]?.targetWord.toLowerCase()
    if (word.toLowerCase() === expected) {
      playGentleChime('ok', settings.chimeEnabled)
      setWrongChoice(null)
      speakText(step.lines[activeBlank].en, { rate: 0.86, accent: settings.accent, voiceURI: settings.voiceURI })
      const nextFilled = { ...filledLines, [activeBlank]: word }
      setFilledLines(nextFilled)
      const nextEmpty = step.lines.findIndex((_, idx) => !nextFilled[idx])
      if (nextEmpty >= 0) setActiveBlank(nextEmpty)
    } else {
      playGentleChime('soft-no', settings.chimeEnabled)
      setWrongChoice(word)
    }
  }

  const peekMeta = step.words.find((w) => w.word.toLowerCase() === peekWord?.toLowerCase())

  return (
    <div className="space-y-4">
      <StepHeader label={step.label} title={step.title} insight={step.insight} />

      <div className="card-surface overflow-hidden">
        <div className="px-4 pt-3 pb-2 bg-[var(--card-soft)]/55 border-b border-[var(--border)] flex items-center justify-between gap-2">
          <SceneArt scene={step.scene} className="w-40 h-16" />
          <button
            type="button"
            onClick={speakStory}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--card)] border border-[var(--border-strong)] text-[12.5px] font-medium text-[var(--accent)] active:scale-95 transition-transform shrink-0"
          >
            <Volume2 className="w-4 h-4" />
            朗读故事
          </button>
        </div>

        <div className="p-4 space-y-3.5">
          {step.lines.map((line, idx) => {
            const re = new RegExp(`(\\b${line.targetWord}\\b)`, 'i')
            const parts = line.en.split(re)
            const restored = filledLines[idx]
            const isActiveBlank = phase === 'cloze' && !restored && idx === activeBlank

            return (
              <div
                key={idx}
                onClick={() => {
                  if (phase === 'cloze' && !restored) setActiveBlank(idx)
                }}
                className={`rounded-xl px-3 py-2 transition-colors ${
                  isActiveBlank ? 'bg-[var(--warm-soft)]/60 ring-1 ring-[var(--warm)]/40' : ''
                }`}
              >
                <div className="font-serif-en text-[17px] leading-relaxed text-[var(--ink)]">
                  {parts.map((part, pIdx) => {
                    if (part.toLowerCase() !== line.targetWord.toLowerCase()) {
                      return <span key={pIdx}>{part}</span>
                    }
                    if (phase === 'read') {
                      return (
                        <button
                          key={pIdx}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setPeekWord(line.targetWord)
                            speakText(line.targetWord, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })
                          }}
                          className="mx-0.5 px-1.5 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] font-semibold underline decoration-[var(--accent)]/40 underline-offset-4"
                        >
                          {part}
                        </button>
                      )
                    }
                    return (
                      <span
                        key={pIdx}
                        className={`inline-block mx-1 px-2.5 py-0.5 rounded-md font-semibold ${
                          restored
                            ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                            : 'border border-dashed border-[var(--warm)] bg-[var(--card)] text-[var(--warm)] min-w-[68px] text-center'
                        }`}
                      >
                        {restored ? part : '______'}
                      </span>
                    )
                  })}
                </div>
                <div className="text-[12.5px] text-[var(--ink-muted)] mt-0.5">{line.zh}</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Phase A: Peek Core Image or Start Cloze */}
      {phase === 'read' && (
        <div className="space-y-3">
          {peekMeta ? (
            <div className="soft-surface px-4 py-3 text-[13px] space-y-0.5">
              <div className="flex items-center justify-between">
                <span className="font-serif-en font-semibold text-[16px] text-[var(--accent)]">
                  {peekMeta.word} <span className="font-sans text-[12px] font-normal text-[var(--ink-muted)]">{peekMeta.ipa}</span>
                </span>
                <span className="font-medium text-[var(--ink)]">{peekMeta.zh}</span>
              </div>
              <div className="text-[var(--ink-muted)]">画面钩子：{peekMeta.coreImage}</div>
            </div>
          ) : (
            <p className="text-center text-[12px] text-[var(--ink-faint)]">
              轻点任意高亮词看它的「画面钩子」，读懂后开始语境回想
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              playGentleChime('tap', settings.chimeEnabled)
              setPhase('cloze')
            }}
            className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
          >
            藏起这 4 个词，开始语境回想
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Phase B: Cloze Active Retrieval Bank */}
      {phase === 'cloze' && (
        <div className="space-y-4">
          {!allRestored ? (
            <div className="grid grid-cols-2 gap-2.5">
              {shuffledBank.map((w) => {
                const used = Object.values(filledLines).some((v) => v.toLowerCase() === w.word.toLowerCase())
                return (
                  <button
                    key={w.word}
                    type="button"
                    disabled={used}
                    onClick={() => handleChooseWord(w.word)}
                    className={`py-3 px-3 rounded-xl border text-center transition-all active:scale-95 ${
                      used
                        ? 'opacity-30 border-[var(--border)] bg-[var(--card-soft)] text-[var(--ink-faint)]'
                        : wrongChoice === w.word
                          ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                          : 'border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)]'
                    }`}
                  >
                    <div className="font-serif-en text-[18px] font-semibold">{w.word}</div>
                    <div className="text-[11px] text-[var(--ink-faint)]">{w.ipa}</div>
                  </button>
                )
              })}
            </div>
          ) : (
            <button
              type="button"
              onClick={onNext}
              className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              {isLast ? '完成本关' : '画面词义全记住，下一步'}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ------------------------------------------------------------
// 6. Choice Compare (Mental Image, Camera Order, Space, Meter)
// ------------------------------------------------------------
function ChoiceCompareView({
  step,
  settings,
  onNext,
  isLast,
}: {
  step: ChoiceCompareStep
  settings: UserSettings
  onNext: () => void
  isLast: boolean
}) {
  const [itemIdx, setItemIdx] = useState(0)
  const [pickedIdx, setPickedIdx] = useState<number | null>(null)

  const cur = step.items[itemIdx]
  const picked = pickedIdx !== null ? cur.options[pickedIdx] : null
  const isCorrect = Boolean(picked?.correct)
  const isEnd = itemIdx + 1 === step.items.length && isCorrect

  return (
    <div className="space-y-5">
      <StepHeader label={step.label} title={step.title} insight={step.insight} />

      <div className="card-surface p-5 space-y-4">
        <div className="text-[11px] font-medium text-[var(--ink-faint)]">
          直觉体验 {itemIdx + 1} / {step.items.length}
        </div>
        <div className="text-[15.5px] font-medium text-[var(--ink)] leading-relaxed">{cur.promptZh}</div>
        <div className="soft-surface px-3.5 py-2 text-[12.5px] text-[var(--warm)]">{cur.visualCue}</div>

        <div className="space-y-2.5 pt-1">
          {cur.options.map((opt, oIdx) => {
            const selected = pickedIdx === oIdx
            return (
              <button
                key={oIdx}
                type="button"
                onClick={() => {
                  setPickedIdx(oIdx)
                  if (opt.correct) {
                    playGentleChime('ok', settings.chimeEnabled)
                    if (cur.speakAnswer) {
                      speakText(cur.speakAnswer, { rate: 0.85, accent: settings.accent, voiceURI: settings.voiceURI })
                    }
                  } else {
                    playGentleChime('soft-no', settings.chimeEnabled)
                  }
                }}
                className={`w-full p-4 rounded-xl border text-left transition-all active:scale-[0.99] ${
                  selected
                    ? opt.correct
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                      : 'border-[var(--danger)] bg-[var(--danger-soft)]'
                    : 'border-[var(--border-strong)] bg-[var(--card)]'
                }`}
              >
                <div className="font-serif-en text-[16px] font-medium text-[var(--ink)] leading-snug">
                  {opt.text}
                </div>
                {selected && (
                  <p className="mt-2 text-[12.5px] text-[var(--ink-muted)] leading-relaxed">{opt.note}</p>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <button
        type="button"
        disabled={!isCorrect}
        onClick={() => {
          if (isEnd) onNext()
          else {
            setItemIdx((i) => i + 1)
            setPickedIdx(null)
          }
        }}
        className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 disabled:opacity-35 active:scale-[0.98] transition-transform"
      >
        {isEnd ? (isLast ? '完成本关' : '秒懂，继续下一步') : '下一题'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ------------------------------------------------------------
// 7. Sentence Build (Michel Thomas Live Construction + Shadowing)
// ------------------------------------------------------------
function SentenceBuildView({
  step,
  settings,
  onNext,
  isLast,
}: {
  step: SentenceBuildStep
  settings: UserSettings
  onNext: () => void
  isLast: boolean
}) {
  const [roundIdx, setRoundIdx] = useState(0)
  const [selected, setSelected] = useState<string[]>([])
  const [wrong, setWrong] = useState(false)

  const round = step.rounds[roundIdx]
  const pool = useMemo(() => {
    const items = [...round.chunks, ...(round.distractors ?? [])]
    // Deterministic shuffle so chunks aren't trivially in order
    return items
      .map((text, i) => ({ text, key: `${i}-${text}`, sort: (i * 5 + 2) % items.length }))
      .sort((a, b) => a.sort - b.sort)
  }, [round])

  const targetSentence = round.chunks.join(' ') + '.'
  const builtCorrect = selected.length === round.chunks.length
  const isEnd = roundIdx + 1 === step.rounds.length && builtCorrect

  const handleTapChunk = (chunk: string) => {
    const expected = round.chunks[selected.length]
    if (chunk === expected) {
      playGentleChime('tap', settings.chimeEnabled)
      setWrong(false)
      const next = [...selected, chunk]
      setSelected(next)
      if (next.length === round.chunks.length) {
        playGentleChime('ok', settings.chimeEnabled)
        speakText(targetSentence, { rate: 0.85, accent: settings.accent, voiceURI: settings.voiceURI })
      }
    } else {
      playGentleChime('soft-no', settings.chimeEnabled)
      setWrong(true)
    }
  }

  return (
    <div className="space-y-5">
      <StepHeader label={step.label} title={step.title} insight={step.insight} />

      <div className="card-surface p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-[var(--ink-faint)]">
            积木扩句 {roundIdx + 1} / {step.rounds.length}
          </span>
          <button
            type="button"
            onClick={() => setSelected([])}
            className="inline-flex items-center gap-1 text-[12px] text-[var(--ink-faint)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            重搭
          </button>
        </div>

        <div className="space-y-1">
          <div className="text-[17px] font-semibold text-[var(--ink)]">{round.cnPrompt}</div>
          <div className="text-[12.5px] text-[var(--warm)]">{round.hint}</div>
        </div>

        {/* Construction zone */}
        <div className="min-h-[64px] p-3.5 rounded-xl bg-[var(--card-soft)] border border-[var(--border)] flex flex-wrap items-center gap-2">
          {selected.length === 0 ? (
            <span className="text-[13px] text-[var(--ink-faint)]">按英文语序轻点下方积木块…</span>
          ) : (
            selected.map((c, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-serif-en text-[17px] font-semibold"
              >
                {c}
              </span>
            ))
          )}
        </div>

        {wrong && (
          <p className="text-[12px] text-[var(--danger)]">
            顺序再想想：下一步该接「{round.chunks[selected.length]}」——先主角动作，再往后补细节。
          </p>
        )}

        {!builtCorrect ? (
          <div className="flex flex-wrap gap-2">
            {pool.map((item) => {
              const used = selected.includes(item.text)
              return (
                <button
                  key={item.key}
                  type="button"
                  disabled={used}
                  onClick={() => handleTapChunk(item.text)}
                  className={`px-3.5 py-2.5 rounded-xl border font-serif-en text-[16px] font-medium active:scale-95 transition-all ${
                    used
                      ? 'opacity-25 border-[var(--border)] bg-[var(--card-soft)]'
                      : 'border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)]'
                  }`}
                >
                  {item.text}
                </button>
              )
            })}
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {round.connectedView && (
              <div className="soft-surface px-3.5 py-2.5 text-center font-serif-en text-[14px] text-[var(--accent)]">
                连读重音：{round.connectedView}
              </div>
            )}
            <ShadowingRecorder
              referenceText={targetSentence}
              accent={settings.accent}
              voiceURI={settings.voiceURI}
              rate={0.85}
              compact
            />
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={!builtCorrect}
        onClick={() => {
          if (isEnd) onNext()
          else {
            setRoundIdx((i) => i + 1)
            setSelected([])
            setWrong(false)
          }
        }}
        className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 disabled:opacity-35 active:scale-[0.98] transition-transform"
      >
        {isEnd ? (isLast ? '完成本关' : '说得很顺，下一步') : '加长一句继续说'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ------------------------------------------------------------
// 8. Franklin Write (Benjamin Franklin Cover & Reconstruct + Poetry)
// ------------------------------------------------------------
function FranklinWriteView({
  step,
  settings,
  cmuMap,
  onNext,
  isLast,
  onSaveWork,
}: {
  step: FranklinWriteStep
  settings: UserSettings
  cmuMap: Map<string, string> | null
  onNext: () => void
  isLast: boolean
  onSaveWork: (work: Omit<NotebookWork, 'id' | 'createdAt' | 'updatedAt'>) => void
}) {
  const [hidden, setHidden] = useState(false)
  const [draft, setDraft] = useState('')
  const [comparing, setComparing] = useState(false)
  const [saved, setSaved] = useState(false)

  const proseReport = useMemo(() => (step.mode === 'prose' ? analyzeWriting(draft) : null), [step.mode, draft])
  const poemScans = useMemo(() => {
    if (step.mode !== 'haiku') return []
    return draft.split('\n').map((line) => scanPoetryLine(line, cmuMap))
  }, [step.mode, draft, cmuMap])

  const handleSave = () => {
    if (!draft.trim()) return
    onSaveWork({
      type: step.mode === 'haiku' ? 'poem' : 'essay',
      poetryForm: step.mode === 'haiku' ? 'haiku' : 'free',
      title: `${step.modelTitle} · 我的版本`,
      content: draft.trim(),
    })
    setSaved(true)
    playGentleChime('ok', settings.chimeEnabled)
  }

  return (
    <div className="space-y-4">
      <StepHeader label={step.label} title={step.title} insight={step.insight} />

      {/* Master Model Card (can be covered for Franklin reconstruction!) */}
      <div className="card-surface p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[12.5px] font-semibold text-[var(--ink)]">{step.modelTitle}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakText(step.modelText, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--card-soft)] text-[12px] text-[var(--accent)]"
            >
              <Volume2 className="w-3.5 h-3.5" />
              听范文
            </button>
            <button
              type="button"
              onClick={() => setHidden((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--warm-soft)] text-[12px] text-[var(--warm)] font-medium"
            >
              {hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {hidden ? '看原文' : '盖住重写'}
            </button>
          </div>
        </div>

        {!hidden || comparing ? (
          <div className="space-y-1.5">
            <p className="font-serif-en text-[16.5px] leading-relaxed text-[var(--ink)] whitespace-pre-line">
              {step.modelText}
            </p>
            <p className="text-[12.5px] text-[var(--ink-muted)] whitespace-pre-line">{step.modelZh}</p>
          </div>
        ) : (
          <div className="soft-surface p-3.5 space-y-1.5">
            <div className="text-[11px] font-medium text-[var(--warm)]">原文已盖住 · 按下面意象线索重写</div>
            {step.cuesZh.map((cue, idx) => (
              <div key={idx} className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
                {cue}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reconstruction editor */}
      <div className="card-surface p-4 space-y-3">
        <textarea
          rows={step.mode === 'haiku' ? 4 : 4}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value)
            setSaved(false)
          }}
          placeholder={step.starterHint}
          className="w-full bg-transparent font-serif-en text-[16px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none resize-none"
        />

        {/* Live offline feedback */}
        {step.mode === 'haiku' && draft.trim() && (
          <div className="pt-2 border-t border-[var(--border)] space-y-1.5">
            {[0, 1, 2].map((lineNo) => {
              const target = lineNo === 1 ? 7 : 5
              const scan = poemScans[lineNo]
              const count = scan?.syllables ?? 0
              const hit = count === target
              return (
                <div key={lineNo} className="flex items-center justify-between text-[12px]">
                  <span className="text-[var(--ink-muted)]">第 {lineNo + 1} 行（目标 {target} 音节）</span>
                  <span className={hit ? 'text-[var(--accent)] font-semibold' : 'text-[var(--warm)]'}>
                    当前 {count} 音节 {hit ? '· 刚刚好' : ''}
                  </span>
                </div>
              )
            })}
          </div>
        )}

        {step.mode === 'prose' && proseReport && proseReport.wordCount > 0 && (
          <div className="pt-2 border-t border-[var(--border)] space-y-1 text-[12px] text-[var(--ink-muted)]">
            <div className="flex items-center justify-between">
              <span>{proseReport.wordCount} 词 · {proseReport.sentenceCount} 句</span>
              <span className="text-[var(--accent)] font-medium">{proseReport.cadenceLabel}</span>
            </div>
            {proseReport.issues.slice(0, 2).map((iss, i) => (
              <div key={i} className="text-[var(--warm)]">
                建议把「{iss.match}」换成 {iss.suggestion}
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
          <button
            type="button"
            disabled={!draft.trim()}
            onClick={() => setComparing((v) => !v)}
            className="text-[12.5px] text-[var(--accent)] font-medium disabled:opacity-35"
          >
            {comparing ? '收起对照' : '对照原文'}
          </button>
          <button
            type="button"
            disabled={!draft.trim() || saved}
            onClick={handleSave}
            className="inline-flex items-center gap-1 text-[12.5px] text-[var(--ink-muted)] disabled:opacity-40"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            {saved ? '已存入作品集' : '存入作品集'}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onNext}
        className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
      >
        {isLast ? '完成本关' : '继续下一步'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}
