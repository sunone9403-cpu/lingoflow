import { useEffect, useMemo, useState } from 'react'
import {
  X,
  ArrowLeft,
  ArrowRight,
  Volume2,
  Check,
  Eye,
  EyeOff,
  BookmarkPlus,
  RotateCcw,
  HelpCircle,
} from 'lucide-react'
import type {
  GuidedWriteStep,
  MasterLesson,
  MasterStep,
  NotebookWork,
  PrincipleCardStep,
  RootDissectStep,
  RuleDeduceStep,
  SyllableCutStep,
  SyntaxBuildStep,
  UserSettings,
} from '../types'
import { LESSON_TUTOR_PACKS } from '../data/deepTutorBank'
import { playGentleChime, speakText, stopSpeaking } from '../utils/audio'
import { analyzeWriting } from '../utils/writingAnalyzer'
import { scanPoetryLine } from '../utils/phonicsEngine'
import { SceneArt } from './SceneArt'
import { ShadowingRecorder } from './ShadowingRecorder'
import { LessonTutorWorkshop } from './DeepTutorWorkshop'
import { ClickableText } from './ClickableText'

interface LessonPlayerProps {
  lesson: MasterLesson
  initialStepIdx: number
  settings: UserSettings
  cmuMap: Map<string, string> | null
  onSaveCheckpoint: (lessonId: string, stepIdx: number) => void
  onRecordConfusion: (branchId: string, lessonId: string, title: string, resolved: boolean) => void
  onComplete: (lesson: MasterLesson) => void
  onClose: () => void
  onSaveWork: (work: Omit<NotebookWork, 'id' | 'createdAt' | 'updatedAt'>) => void
}

export function LessonPlayer({
  lesson,
  initialStepIdx,
  settings,
  cmuMap,
  onSaveCheckpoint,
  onRecordConfusion,
  onComplete,
  onClose,
  onSaveWork,
}: LessonPlayerProps) {
  const safeStart = Math.max(0, Math.min(initialStepIdx, lesson.steps.length - 1))
  const [stepIdx, setStepIdx] = useState(safeStart)
  const [finished, setFinished] = useState(false)
  const [tutorOpen, setTutorOpen] = useState(false)

  const tutorPack = LESSON_TUTOR_PACKS[lesson.id]

  // Persist exact checkpoint immediately whenever step changes — ZERO lost progress!
  useEffect(() => {
    if (!finished) {
      onSaveCheckpoint(lesson.id, stepIdx)
    }
  }, [lesson.id, stepIdx, finished, onSaveCheckpoint])

  const totalSteps = lesson.steps.length
  const currentStep = lesson.steps[stepIdx]

  const handleNext = () => {
    stopSpeaking()
    if (stepIdx + 1 < totalSteps) {
      playGentleChime('tap', settings.chimeEnabled)
      setStepIdx((i) => i + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      playGentleChime('complete', settings.chimeEnabled)
      onComplete(lesson)
      setFinished(true)
    }
  }

  const handlePrev = () => {
    stopSpeaking()
    if (stepIdx > 0) {
      setStepIdx((i) => i - 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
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

        <div className="my-auto card-surface p-6 text-center space-y-4">
          <SceneArt scene={lesson.scene} className="w-full h-24" />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[12px] font-medium">
            <Check className="w-3.5 h-3.5" />
            第 {lesson.number} 课已完成并存档
          </div>
          <h2 className="text-[20px] font-semibold text-[var(--ink)] leading-snug">{lesson.title}</h2>
          <p className="text-[13px] text-[var(--ink-muted)] leading-relaxed">
            底层原理已经打通。接下来建议去「百词」完成今日 100 词微循环，或继续推进下一课。
          </p>
        </div>

        <button
          type="button"
          onClick={handleExit}
          className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium active:scale-[0.98] transition-transform"
        >
          返回主线路线
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-full flex flex-col max-w-md mx-auto px-5 safe-top safe-bottom">
      {/* Slim focus top bar with auto-save indicator */}
      <header className="flex items-center gap-2.5 py-3">
        <button
          type="button"
          onClick={handleExit}
          aria-label="退出并保存进度"
          className="w-9 h-9 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--ink-muted)] shrink-0"
        >
          <X className="w-4 h-4" />
        </button>

        {stepIdx > 0 && (
          <button
            type="button"
            onClick={handlePrev}
            aria-label="返回上一节"
            className="w-9 h-9 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--ink-muted)] shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}

        <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
            style={{ width: `${Math.round(((stepIdx + 1) / totalSteps) * 100)}%` }}
          />
        </div>

        <span className="text-[11.5px] font-medium text-[var(--ink-faint)] tabular-nums shrink-0">
          {stepIdx + 1}/{totalSteps}
        </span>

        {tutorPack && (
          <button
            type="button"
            onClick={() => {
              stopSpeaking()
              setTutorOpen(true)
              if (tutorPack.branches[0]) {
                onRecordConfusion(tutorPack.branches[0].id, lesson.id, tutorPack.branches[0].symptom, false)
              }
            }}
            className="h-9 px-3 rounded-full bg-[var(--warm-soft)] text-[var(--warm)] text-[12px] font-semibold inline-flex items-center gap-1 shrink-0 active:scale-95 transition-transform"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            没懂
          </button>
        )}
      </header>

      <main className="flex-1 py-2 pb-8 space-y-4">
        <StepDispatcher
          key={`${lesson.id}-${stepIdx}`}
          step={currentStep}
          settings={settings}
          cmuMap={cmuMap}
          onNext={handleNext}
          onOpenTutor={() => {
            stopSpeaking()
            if (tutorPack) {
              setTutorOpen(true)
              if (tutorPack.branches[0]) {
                onRecordConfusion(tutorPack.branches[0].id, lesson.id, tutorPack.branches[0].symptom, false)
              }
            }
          }}
          isLast={stepIdx + 1 === totalSteps}
          onSaveWork={onSaveWork}
        />

        {tutorPack && (
          <button
            type="button"
            onClick={() => {
              stopSpeaking()
              setTutorOpen(true)
              if (tutorPack.branches[0]) {
                onRecordConfusion(tutorPack.branches[0].id, lesson.id, tutorPack.branches[0].symptom, false)
              }
            }}
            className="w-full h-11 rounded-xl border border-[var(--warm)]/45 bg-[var(--warm-soft)]/70 text-[var(--warm)] text-[13.5px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
          >
            <HelpCircle className="w-4 h-4" />
            这里没太懂 · 进入大白话深讲 / 动手实验 / 转向特训
          </button>
        )}
      </main>

      {tutorOpen && tutorPack && (
        <LessonTutorWorkshop
          pack={tutorPack}
          lessonTitle={`第 ${lesson.number} 课 · ${lesson.title}`}
          settings={settings}
          onRecordConfusion={(branchId, title, resolved) =>
            onRecordConfusion(branchId, lesson.id, title, resolved)
          }
          onClose={() => setTutorOpen(false)}
        />
      )}
    </div>
  )
}

function StepDispatcher({
  step,
  settings,
  cmuMap,
  onNext,
  onOpenTutor,
  isLast,
  onSaveWork,
}: {
  step: MasterStep
  settings: UserSettings
  cmuMap: Map<string, string> | null
  onNext: () => void
  onOpenTutor: () => void
  isLast: boolean
  onSaveWork: (work: Omit<NotebookWork, 'id' | 'createdAt' | 'updatedAt'>) => void
}) {
  switch (step.type) {
    case 'principle':
      return <PrincipleStepView step={step} settings={settings} onNext={onNext} isLast={isLast} />
    case 'rule-deduce':
      return (
        <RuleDeduceView
          step={step}
          settings={settings}
          onNext={onNext}
          onOpenTutor={onOpenTutor}
          isLast={isLast}
        />
      )
    case 'syllable-cut':
      return <SyllableCutView step={step} settings={settings} onNext={onNext} isLast={isLast} />
    case 'root-dissect':
      return <RootDissectView step={step} settings={settings} onNext={onNext} isLast={isLast} />
    case 'syntax-build':
      return <SyntaxBuildView step={step} settings={settings} onNext={onNext} isLast={isLast} />
    case 'guided-write':
      return (
        <GuidedWriteView
          step={step}
          settings={settings}
          cmuMap={cmuMap}
          onNext={onNext}
          isLast={isLast}
          onSaveWork={onSaveWork}
        />
      )
  }
}

// ============================================================
// 1. First-Principles Theory Step (Crystal Clear "WHY")
// ============================================================
function PrincipleStepView({
  step,
  settings,
  onNext,
  isLast,
}: {
  step: PrincipleCardStep
  settings: UserSettings
  onNext: () => void
  isLast: boolean
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[var(--warm)]">{step.label}</span>
          <span className="text-[11px] text-[var(--ink-faint)]">{step.masterRef}</span>
        </div>
        <h2 className="text-[20px] font-semibold text-[var(--ink)] leading-snug">{step.title}</h2>
      </div>

      {/* Core WHY highlight card */}
      <div className="card-surface p-4 border-l-4 border-l-[var(--accent)] space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-wide text-[var(--accent)]">底层原理 · 为什么</span>
          <span className="text-[10.5px] text-[var(--ink-faint)]">轻点任意英文词即朗读</span>
        </div>
        <p className="text-[13.5px] text-[var(--ink)] leading-relaxed">
          <ClickableText
            text={step.coreWhy}
            accent={settings.accent}
            voiceURI={settings.voiceURI}
            rate={settings.speechRate}
          />
        </p>
      </div>

      {/* Cross-domain "一通百通" synthesis banner */}
      {step.crossDomainLink && (
        <div className="p-3.5 rounded-2xl border border-[var(--warm)]/35 bg-[var(--warm-soft)]/55 space-y-1">
          <div className="text-[11px] font-semibold tracking-wide text-[var(--warm)]">
            一通百通 · 横向贯通
          </div>
          <p className="text-[12.5px] text-[var(--ink)] leading-relaxed">
            <ClickableText
              text={step.crossDomainLink}
              accent={settings.accent}
              voiceURI={settings.voiceURI}
              rate={settings.speechRate}
            />
          </p>
        </div>
      )}

      {/* Optional crisp side-by-side comparison table */}
      {step.comparison && (
        <div className="card-surface overflow-hidden">
          <div className="grid grid-cols-2 bg-[var(--card-soft)] border-b border-[var(--border)] text-[11.5px] font-semibold text-[var(--ink-muted)]">
            <div className="px-3.5 py-2.5 border-r border-[var(--border)]">{step.comparison.leftTitle}</div>
            <div className="px-3.5 py-2.5 text-[var(--accent)]">{step.comparison.rightTitle}</div>
          </div>
          <div className="divide-y divide-[var(--border)] text-[12.5px]">
            {step.comparison.rows.map(([left, right], idx) => (
              <div key={idx} className="grid grid-cols-2">
                <div className="px-3.5 py-2.5 border-r border-[var(--border)] text-[var(--ink-muted)] leading-relaxed">
                  <ClickableText text={left} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                </div>
                <div className="px-3.5 py-2.5 text-[var(--ink)] leading-relaxed">
                  <ClickableText text={right} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key principle breakdowns */}
      <div className="space-y-3">
        {step.keyPoints.map((kp, idx) => (
          <div key={idx} className="card-surface p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[14.5px] font-semibold text-[var(--ink)] leading-snug">
                <ClickableText text={kp.head} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
              </h3>
              {kp.speak && (
                <button
                  type="button"
                  onClick={() =>
                    speakText(kp.speak!, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11.5px] font-medium shrink-0 active:scale-95 transition-transform"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  听原声
                </button>
              )}
            </div>
            <p className="text-[13px] text-[var(--ink-muted)] leading-relaxed whitespace-pre-line">
              <ClickableText text={kp.body} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
            </p>
            {kp.example && (
              <div className="soft-surface px-3 py-2 font-serif-en text-[13.5px] text-[var(--accent)] whitespace-pre-line">
                <ClickableText text={kp.example} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onNext}
        className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
      >
        {isLast ? '完成本课' : '看透原理了，验证一下'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ============================================================
// 2. Rule Deduction Step (Verify First Principles Actively)
// ============================================================
function RuleDeduceView({
  step,
  settings,
  onNext,
  onOpenTutor,
  isLast,
}: {
  step: RuleDeduceStep
  settings: UserSettings
  onNext: () => void
  onOpenTutor: () => void
  isLast: boolean
}) {
  const [idx, setIdx] = useState(0)
  const [pickedIdx, setPickedIdx] = useState<number | null>(null)

  const cur = step.items[idx]
  const picked = pickedIdx !== null ? cur.options[pickedIdx] : null
  const ok = Boolean(picked?.correct)
  const isEnd = idx + 1 === step.items.length && ok

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <div className="text-[11px] font-semibold text-[var(--warm)]">{step.label}</div>
        <h2 className="text-[20px] font-semibold text-[var(--ink)] leading-snug">{step.title}</h2>
        <p className="text-[13px] text-[var(--ink-muted)]">
          <ClickableText text={step.insight} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
        </p>
      </div>

      <div className="card-surface p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11.5px] font-medium text-[var(--ink-faint)]">
            推演题 {idx + 1} / {step.items.length}
          </span>
          {cur.speakPrompt && (
            <button
              type="button"
              onClick={() =>
                speakText(cur.speakPrompt!, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--card-soft)] text-[12px] text-[var(--accent)]"
            >
              <Volume2 className="w-3.5 h-3.5" />
              听例词/例句
            </button>
          )}
        </div>

        <div className="text-[15.5px] font-medium text-[var(--ink)] leading-relaxed">
          <ClickableText text={cur.question} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
        </div>
        <div className="soft-surface px-3 py-2 text-[12px] text-[var(--warm)]">
          提示：<ClickableText text={cur.hint} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
        </div>

        <div className="space-y-2.5">
          {cur.options.map((opt, oIdx) => {
            const selected = pickedIdx === oIdx
            return (
              <button
                key={oIdx}
                type="button"
                onClick={() => {
                  setPickedIdx(oIdx)
                  playGentleChime(opt.correct ? 'ok' : 'soft-no', settings.chimeEnabled)
                  if (opt.correct && cur.speakPrompt) {
                    speakText(cur.speakPrompt, { rate: 0.85, accent: settings.accent, voiceURI: settings.voiceURI })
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
                <div className="text-[14px] font-medium text-[var(--ink)] leading-relaxed">
                  <ClickableText text={opt.text} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                </div>
                {selected && (
                  <div className="mt-2 pt-2 border-t border-[var(--border)] space-y-2">
                    <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
                      <ClickableText text={opt.why} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                    </p>
                    {!opt.correct && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onOpenTutor()
                        }}
                        className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--warm)] underline underline-offset-4"
                      >
                        这里卡住了？点此进入动手实验室与大白话特训 →
                      </button>
                    )}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <button
        type="button"
        disabled={!ok}
        onClick={() => {
          if (isEnd) onNext()
          else {
            setIdx((i) => i + 1)
            setPickedIdx(null)
          }
        }}
        className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 disabled:opacity-35 active:scale-[0.98] transition-transform"
      >
        {isEnd ? (isLast ? '完成本课' : '推演完成，下一步') : '下一题'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ============================================================
// 3. Syllable Cut Step (Explicit Law Name + WHY It Cuts Here)
// ============================================================
function SyllableCutView({
  step,
  settings,
  onNext,
  isLast,
}: {
  step: SyllableCutStep
  settings: UserSettings
  onNext: () => void
  isLast: boolean
}) {
  const [idx, setIdx] = useState(0)
  const [cut, setCut] = useState(false)

  const cur = step.items[idx]
  const isEnd = idx + 1 === step.items.length && cut

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <div className="text-[11px] font-semibold text-[var(--warm)]">{step.label}</div>
        <h2 className="text-[20px] font-semibold text-[var(--ink)] leading-snug">{step.title}</h2>
        <p className="text-[13px] text-[var(--ink-muted)]">
          <ClickableText text={step.insight} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
        </p>
      </div>

      <div className="card-surface p-5 text-center space-y-4">
        <div className="text-[12px] text-[var(--ink-faint)]">
          长词切分 {idx + 1} / {step.items.length} · {cur.zh}
        </div>

        {!cut ? (
          <button
            type="button"
            onClick={() => {
              setCut(true)
              playGentleChime('ok', settings.chimeEnabled)
              speakText(cur.word, { rate: 0.78, accent: settings.accent, voiceURI: settings.voiceURI })
            }}
            className="mx-auto px-7 py-4 rounded-2xl bg-[var(--card-soft)] border border-[var(--border-strong)] active:scale-95 transition-transform"
          >
            <div className="font-serif-en text-[32px] font-semibold text-[var(--ink)]">{cur.word}</div>
            <div className="mt-1.5 text-[12px] text-[var(--warm)] font-medium">轻点切开，查看背后的切割铁律</div>
          </button>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2">
              {cur.parts.map((p, pIdx) => (
                <div key={pIdx} className="flex items-center gap-2">
                  {pIdx > 0 && <span className="text-[var(--warm)] font-semibold text-[20px]">|</span>}
                  <span
                    className={`px-4 py-2 rounded-xl font-serif-en text-[26px] font-semibold ${
                      pIdx === 0
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/35'
                        : 'bg-[var(--warm-soft)] text-[var(--warm)] border border-[var(--warm)]/35'
                    }`}
                  >
                    {p}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-[13px] text-[var(--ink-muted)]">{cur.ipa}</div>
            <div className="soft-surface p-3.5 text-left space-y-1">
              <div className="text-[12px] font-semibold text-[var(--accent)]">{cur.lawName}</div>
              <p className="text-[13px] text-[var(--ink-muted)] leading-relaxed">
                <ClickableText text={cur.whySplit} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
              </p>
            </div>
            <button
              type="button"
              onClick={() => speakText(cur.word, { rate: 0.78, accent: settings.accent, voiceURI: settings.voiceURI })}
              className="inline-flex items-center gap-1.5 text-[13px] text-[var(--accent)] font-medium"
            >
              <Volume2 className="w-4 h-4" />
              慢速再听一遍
            </button>
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={!cut}
        onClick={() => {
          if (isEnd) onNext()
          else {
            setIdx((i) => i + 1)
            setCut(false)
          }
        }}
        className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 disabled:opacity-35 active:scale-[0.98] transition-transform"
      >
        {isEnd ? (isLast ? '完成本课' : '切词铁律已掌握，下一步') : '切下一个长词'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ============================================================
// 4. Root Dissect Step (Latin/Greek Morphology Deduction)
// ============================================================
function RootDissectView({
  step,
  settings,
  onNext,
  isLast,
}: {
  step: RootDissectStep
  settings: UserSettings
  onNext: () => void
  isLast: boolean
}) {
  const [idx, setIdx] = useState(0)
  const [ok, setOk] = useState(false)
  const [wrong, setWrong] = useState<string | null>(null)

  const cur = step.items[idx]
  const isEnd = idx + 1 === step.items.length && ok

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <div className="text-[11px] font-semibold text-[var(--warm)]">{step.label}</div>
        <h2 className="text-[20px] font-semibold text-[var(--ink)] leading-snug">{step.title}</h2>
        <p className="text-[13px] text-[var(--ink-muted)]">
          <ClickableText text={step.insight} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
        </p>
      </div>

      <div className="card-surface p-5 space-y-4">
        <div className="text-center space-y-1">
          <div className="text-[11.5px] text-[var(--ink-faint)]">
            词源推导 {idx + 1} / {step.items.length} · {cur.origin}
          </div>
          <div className="text-[16px] font-semibold text-[var(--ink)]">
            用哪个方向前缀 + 词根 <span className="font-serif-en text-[var(--accent)]">{cur.root}</span>（{cur.rootMeaning}），得到「{cur.zh}」？
          </div>
        </div>

        <div className="flex items-center justify-center gap-2">
          <div
            className={`min-w-[82px] h-14 px-3 rounded-xl border flex flex-col items-center justify-center ${
              ok
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-dashed border-[var(--warm)] bg-[var(--warm-soft)]/50 text-[var(--warm)]'
            }`}
          >
            <span className="font-serif-en text-[20px] font-semibold">{ok ? cur.prefix : '?'}</span>
            {ok && <span className="text-[10px]">{cur.prefixMeaning}</span>}
          </div>
          <span className="text-[var(--ink-faint)]">+</span>
          <div className="min-w-[100px] h-14 px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--card-soft)] flex flex-col items-center justify-center">
            <span className="font-serif-en text-[20px] font-semibold text-[var(--ink)]">{cur.root}</span>
            <span className="text-[10px] text-[var(--ink-muted)]">{cur.rootMeaning}</span>
          </div>
        </div>

        {!ok ? (
          <div className="grid grid-cols-3 gap-2">
            {cur.options.map((opt) => (
              <button
                key={opt.prefix}
                type="button"
                onClick={() => {
                  if (opt.prefix === cur.prefix) {
                    setOk(true)
                    setWrong(null)
                    playGentleChime('ok', settings.chimeEnabled)
                    speakText(cur.word, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })
                  } else {
                    setWrong(opt.prefix)
                    playGentleChime('soft-no', settings.chimeEnabled)
                  }
                }}
                className={`py-3 px-2 rounded-xl border text-center active:scale-95 transition-all ${
                  wrong === opt.prefix
                    ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                    : 'border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)]'
                }`}
              >
                <div className="font-serif-en text-[18px] font-semibold">{opt.prefix}</div>
                <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">{opt.meaning}</div>
              </button>
            ))}
          </div>
        ) : (
          <div className="soft-surface p-4 space-y-1.5 text-left">
            <div className="flex items-center justify-between">
              <span className="font-serif-en text-[22px] font-semibold text-[var(--accent)]">
                {cur.word} <span className="font-sans text-[12px] font-normal text-[var(--ink-muted)]">{cur.ipa}</span>
              </span>
              <button
                type="button"
                onClick={() => speakText(cur.word, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })}
                className="text-[var(--accent)]"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] text-[var(--ink-muted)] leading-relaxed">
              <ClickableText text={cur.whyMeaning} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
            </p>
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={!ok}
        onClick={() => {
          if (isEnd) onNext()
          else {
            setIdx((i) => i + 1)
            setOk(false)
            setWrong(null)
          }
        }}
        className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 disabled:opacity-35 active:scale-[0.98] transition-transform"
      >
        {isEnd ? (isLast ? '完成本课' : '词源逻辑打通，下一步') : '推导下一个词'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ============================================================
// 5. Syntax Build Step (ONLY unlocked in Stage 2+ AFTER Grammar!)
// ============================================================
function SyntaxBuildView({
  step,
  settings,
  onNext,
  isLast,
}: {
  step: SyntaxBuildStep
  settings: UserSettings
  onNext: () => void
  isLast: boolean
}) {
  const [rIdx, setRIdx] = useState(0)
  const [selected, setSelected] = useState<string[]>([])
  const [wrong, setWrong] = useState(false)

  const round = step.rounds[rIdx]
  const pool = useMemo(() => {
    return round.chunks
      .map((text, i) => ({ text, key: `${i}-${text}`, sort: (i * 5 + 2) % round.chunks.length }))
      .sort((a, b) => a.sort - b.sort)
  }, [round])

  const built = selected.length === round.chunks.length
  const fullSentence = round.chunks.join(' ') + '.'
  const isEnd = rIdx + 1 === step.rounds.length && built

  const tapChunk = (chunk: string) => {
    const expected = round.chunks[selected.length]
    if (chunk === expected) {
      playGentleChime('tap', settings.chimeEnabled)
      setWrong(false)
      const next = [...selected, chunk]
      setSelected(next)
      if (next.length === round.chunks.length) {
        playGentleChime('ok', settings.chimeEnabled)
        speakText(fullSentence, { rate: 0.85, accent: settings.accent, voiceURI: settings.voiceURI })
      }
    } else {
      playGentleChime('soft-no', settings.chimeEnabled)
      setWrong(true)
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <div className="text-[11px] font-semibold text-[var(--warm)]">{step.label}</div>
        <h2 className="text-[20px] font-semibold text-[var(--ink)] leading-snug">{step.title}</h2>
        <p className="text-[13px] text-[var(--ink-muted)]">
          <ClickableText text={step.insight} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
        </p>
      </div>

      <div className="soft-surface px-3.5 py-2 text-[12.5px] font-medium text-[var(--accent)] text-center">
        {step.formulaBanner}
      </div>

      <div className="card-surface p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[11.5px] text-[var(--ink-faint)]">
            句法组装 {rIdx + 1} / {step.rounds.length}
          </span>
          <button
            type="button"
            onClick={() => {
              setSelected([])
              setWrong(false)
            }}
            className="inline-flex items-center gap-1 text-[12px] text-[var(--ink-faint)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            重排
          </button>
        </div>

        <div className="space-y-1">
          <div className="text-[16.5px] font-semibold text-[var(--ink)]">{round.cnPrompt}</div>
          <div className="text-[12.5px] text-[var(--warm)]">
            <ClickableText text={round.structureTip} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
          </div>
        </div>

        <div className="min-h-[60px] p-3 rounded-xl bg-[var(--card-soft)] border border-[var(--border)] flex flex-wrap gap-2 items-center">
          {selected.length === 0 ? (
            <span className="text-[13px] text-[var(--ink-faint)]">按上面句法骨架顺序点选积木块…</span>
          ) : (
            selected.map((c, i) => (
              <button
                key={i}
                type="button"
                onClick={() => speakText(c, { rate: 0.85, accent: settings.accent, voiceURI: settings.voiceURI })}
                className="px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-serif-en text-[16px] font-semibold active:scale-95 transition-transform"
              >
                {c}
              </button>
            ))
          )}
        </div>

        {wrong && (
          <p className="text-[12px] text-[var(--danger)]">
            按骨架顺序，这一位应先放「{round.chunks[selected.length]}」
          </p>
        )}

        {!built ? (
          <div className="flex flex-wrap gap-2">
            {pool.map((item) => {
              const used = selected.includes(item.text)
              return (
                <button
                  key={item.key}
                  type="button"
                  disabled={used}
                  onClick={() => tapChunk(item.text)}
                  className={`px-3.5 py-2.5 rounded-xl border font-serif-en text-[15.5px] font-medium active:scale-95 transition-all ${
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
          <div className="space-y-3">
            <div className="soft-surface p-3 text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
              <strong className="text-[var(--accent)]">语序解析：</strong>
              <ClickableText text={round.whyOrder} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
            </div>
            <ShadowingRecorder
              referenceText={fullSentence}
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
        disabled={!built}
        onClick={() => {
          if (isEnd) onNext()
          else {
            setRIdx((i) => i + 1)
            setSelected([])
            setWrong(false)
          }
        }}
        className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 disabled:opacity-35 active:scale-[0.98] transition-transform"
      >
        {isEnd ? (isLast ? '完成本课' : '句法组装通关，下一步') : '组装下一句'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ============================================================
// 6. Guided Write Step (Letter / Prose / Poem Franklin Method)
// ============================================================
function GuidedWriteView({
  step,
  settings,
  cmuMap,
  onNext,
  isLast,
  onSaveWork,
}: {
  step: GuidedWriteStep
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

  const proseReport = useMemo(() => (step.mode !== 'poem' ? analyzeWriting(draft) : null), [step.mode, draft])
  const poemScans = useMemo(() => {
    if (step.mode !== 'poem' || !draft.trim()) return []
    return draft
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => scanPoetryLine(l, cmuMap))
  }, [step.mode, draft, cmuMap])

  const handleSave = () => {
    if (!draft.trim()) return
    onSaveWork({
      type: step.mode === 'letter' ? 'letter' : step.mode === 'poem' ? 'poem' : 'essay',
      title: `${step.modelTitle} · 我的版本`,
      content: draft.trim(),
    })
    setSaved(true)
    playGentleChime('ok', settings.chimeEnabled)
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <div className="text-[11px] font-semibold text-[var(--warm)]">{step.label}</div>
        <h2 className="text-[20px] font-semibold text-[var(--ink)] leading-snug">{step.title}</h2>
        <p className="text-[13px] text-[var(--ink-muted)]">
          <ClickableText text={step.insight} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
        </p>
      </div>

      {/* Model Card */}
      <div className="card-surface p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-[var(--ink)]">{step.modelTitle}</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                speakText(step.modelText, { rate: 0.85, accent: settings.accent, voiceURI: settings.voiceURI })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--card-soft)] text-[12px] text-[var(--accent)]"
            >
              <Volume2 className="w-3.5 h-3.5" />
              朗读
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
          <div className="space-y-2.5">
            <p className="font-serif-en text-[15px] leading-relaxed text-[var(--ink)] whitespace-pre-line">
              <ClickableText text={step.modelText} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
            </p>
            <p className="text-[12px] text-[var(--ink-muted)] leading-relaxed whitespace-pre-line">{step.modelZh}</p>
            <div className="soft-surface p-3 space-y-1">
              <div className="text-[11px] font-semibold text-[var(--accent)]">为什么这样写才地道（点任意英文词可单读）</div>
              {step.architectureNotes.map((n, i) => (
                <div key={i} className="text-[12px] text-[var(--ink-muted)] leading-relaxed">
                  · <ClickableText text={n} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="soft-surface p-3.5 space-y-1.5">
            <div className="text-[11px] font-semibold text-[var(--warm)]">原文已盖住 · 按结构线索重写</div>
            {step.cuesZh.map((c, i) => (
              <div key={i} className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
                {i + 1}. {c}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Editor */}
      <div className="card-surface p-4 space-y-3">
        <textarea
          rows={6}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value)
            setSaved(false)
          }}
          placeholder={step.starterHint}
          className="w-full bg-transparent font-serif-en text-[15.5px] leading-relaxed text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none resize-y"
        />

        {step.mode !== 'poem' && proseReport && proseReport.wordCount > 0 && (
          <div className="pt-2 border-t border-[var(--border)] space-y-1 text-[12px] text-[var(--ink-muted)]">
            <div className="flex items-center justify-between">
              <span>{proseReport.wordCount} 词 · {proseReport.sentenceCount} 句</span>
              <span className="text-[var(--accent)] font-medium">{proseReport.cadenceLabel}</span>
            </div>
            {proseReport.issues.slice(0, 2).map((iss, i) => (
              <div key={i} className="text-[var(--warm)]">
                建议把「{iss.match}」改写为 {iss.suggestion}
              </div>
            ))}
          </div>
        )}

        {step.mode === 'poem' && poemScans.length > 0 && (
          <div className="pt-2 border-t border-[var(--border)] space-y-1 text-[12px]">
            {poemScans.map((s, i) => (
              <div key={i} className="flex items-center justify-between text-[var(--ink-muted)]">
                <span className="truncate max-w-[65%] font-serif-en">{s.line}</span>
                <span className="text-[var(--accent)] font-medium">
                  {s.syllables} 音节 · {s.beats}
                </span>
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
        {isLast ? '完成本课' : '继续下一步'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}
