import { useState } from 'react'
import {
  X,
  Volume2,
  ArrowRight,
  Check,
  HelpCircle,
  FlaskConical,
  Target,
  Sparkles,
  RotateCcw,
} from 'lucide-react'
import type { LessonTutorPack, SoundBox, TutorBranch, UserSettings } from '../types'
import { buildPlainWordWalkthrough } from '../data/deepTutorBank'
import { InteractiveConceptLab } from './InteractiveConceptLabs'
import { SoundBoxesRow, SoundBoxSpellDrill } from './SoundBoxesRow'
import { ClickableText } from './ClickableText'
import { playGentleChime, speakText, stopSpeaking } from '../utils/audio'

// ============================================================
// 1. Full-Screen Lesson Deep Tutor Workshop
// Never assumes "you already understand"!
// 3 Stages: ① 大白话细讲原理 + 换例子  ② 动手交互实验室  ③ 专项特训（错题自动重练）
// ============================================================

interface LessonTutorWorkshopProps {
  pack: LessonTutorPack
  lessonTitle: string
  settings: UserSettings
  onRecordConfusion: (branchId: string, title: string, resolved: boolean) => void
  onClose: () => void
}

export function LessonTutorWorkshop({
  pack,
  lessonTitle,
  settings,
  onRecordConfusion,
  onClose,
}: LessonTutorWorkshopProps) {
  const [branchIdx, setBranchIdx] = useState(0)
  const [tab, setTab] = useState<'explain' | 'lab' | 'drill'>('explain')
  const [showExtraExample, setShowExtraExample] = useState(false)

  // Progressive mastery drill with auto-retry on wrong answers!
  const activeBranch: TutorBranch = pack.branches[branchIdx] ?? pack.branches[0]
  const [drillQueue, setDrillQueue] = useState<number[]>(() =>
    activeBranch.miniDrill.map((_, i) => i)
  )
  const [pickedOpt, setPickedOpt] = useState<number | null>(null)
  const [drillCompleted, setDrillCompleted] = useState(false)

  const switchBranch = (idx: number) => {
    const b = pack.branches[idx]
    setBranchIdx(idx)
    setTab('explain')
    setShowExtraExample(false)
    setDrillQueue(b.miniDrill.map((_, i) => i))
    setPickedOpt(null)
    setDrillCompleted(false)
    onRecordConfusion(b.id, b.symptom, false)
  }

  const currentDrillIdx = drillQueue[0]
  const currentDrill =
    currentDrillIdx !== undefined ? activeBranch.miniDrill[currentDrillIdx] : undefined
  const chosenOption =
    currentDrill && pickedOpt !== null ? currentDrill.options[pickedOpt] : undefined

  const handleAdvanceDrill = () => {
    if (!chosenOption || currentDrillIdx === undefined) return
    setPickedOpt(null)
    if (!chosenOption.correct) {
      // Auto-requeue missed question so learner truly masters it!
      setDrillQueue([...drillQueue.slice(1), currentDrillIdx])
      return
    }
    const rest = drillQueue.slice(1)
    if (rest.length === 0) {
      setDrillCompleted(true)
      playGentleChime('complete', settings.chimeEnabled)
      onRecordConfusion(activeBranch.id, activeBranch.symptom, true)
    } else {
      setDrillQueue(rest)
    }
  }

  const handleExit = () => {
    stopSpeaking()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg)] overflow-y-auto safe-top safe-bottom">
      <div className="max-w-md mx-auto px-5 py-4 pb-10 space-y-4">
        {/* Top bar */}
        <header className="flex items-start justify-between gap-2">
          <div>
            <p className="eyebrow text-[var(--warm)]">DEEP TUTOR WORKSHOP · 不懂就讲透</p>
            <h1 className="text-[19px] font-semibold text-[var(--ink)] leading-snug mt-0.5">
              {lessonTitle}
            </h1>
          </div>
          <button
            type="button"
            onClick={handleExit}
            aria-label="返回原课"
            className="w-9 h-9 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--ink-muted)] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* Branch Selector: "你具体卡在哪个点？" */}
        <div className="space-y-2">
          <div className="text-[12px] text-[var(--ink-muted)]">{pack.introPrompt}</div>
          <div className="space-y-1.5">
            {pack.branches.map((b, idx) => (
              <button
                key={b.id}
                type="button"
                onClick={() => switchBranch(idx)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-[13px] font-medium transition-all ${
                  branchIdx === idx
                    ? 'border-[var(--warm)] bg-[var(--warm-soft)] text-[var(--ink)]'
                    : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink-muted)]'
                }`}
              >
                {b.symptom}
              </button>
            ))}
          </div>
        </div>

        {/* 3-Stage Mastery Switcher: Explain -> Hands-on Lab -> Auto-retry Drill */}
        <div className="p-1 rounded-2xl bg-[var(--bg-subtle)] grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => setTab('explain')}
            className={`h-9 rounded-xl text-[12.5px] font-medium inline-flex items-center justify-center gap-1 ${
              tab === 'explain' ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm' : 'text-[var(--ink-muted)]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            1 细讲原理
          </button>
          <button
            type="button"
            onClick={() => setTab('lab')}
            className={`h-9 rounded-xl text-[12.5px] font-medium inline-flex items-center justify-center gap-1 ${
              tab === 'lab' ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm' : 'text-[var(--ink-muted)]'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            2 动手实验
          </button>
          <button
            type="button"
            onClick={() => setTab('drill')}
            className={`h-9 rounded-xl text-[12.5px] font-medium inline-flex items-center justify-center gap-1 ${
              tab === 'drill' ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm' : 'text-[var(--ink-muted)]'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            3 转向特训
          </button>
        </div>

        {/* STAGE 1: Plain Analogy + Step-by-Step + Extra Example + Audio Contrast */}
        {tab === 'explain' && (
          <div className="space-y-3.5">
            <div className="card-surface p-4 border-l-4 border-l-[var(--warm)] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[var(--warm)]">抛开术语 · 大白话生活类比</span>
                <span className="text-[10.5px] text-[var(--ink-faint)]">点英文词即朗读</span>
              </div>
              <p className="text-[13.5px] text-[var(--ink)] leading-relaxed">
                <ClickableText
                  text={activeBranch.plainAnalogy}
                  accent={settings.accent}
                  voiceURI={settings.voiceURI}
                  rate={settings.speechRate}
                />
              </p>
            </div>

            <div className="card-surface p-4 space-y-3">
              <div className="text-[12px] font-semibold text-[var(--accent)]">一步步剥开因果（慢读，不会念的词直接点它）</div>
              <div className="space-y-2.5">
                {activeBranch.stepByStep.map((line, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-[13px] text-[var(--ink)] leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="flex-1 whitespace-pre-line">
                      <ClickableText
                        text={line}
                        accent={settings.accent}
                        voiceURI={settings.voiceURI}
                        rate={settings.speechRate}
                      />
                    </span>
                  </div>
                ))}
              </div>

              {/* Extra worked example on demand ("还是不够直观？再换个例子！") */}
              {activeBranch.extraExample && (
                <div className="pt-2 border-t border-[var(--border)]">
                  {!showExtraExample ? (
                    <button
                      type="button"
                      onClick={() => setShowExtraExample(true)}
                      className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--warm)]"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      还是有点抽象？再换一个具体例子讲透
                    </button>
                  ) : (
                    <div className="soft-surface p-3.5 space-y-1">
                      <div className="text-[11px] font-semibold text-[var(--warm)]">补充具体实例</div>
                      <p className="text-[12.5px] text-[var(--ink)] leading-relaxed whitespace-pre-line">
                        <ClickableText
                          text={activeBranch.extraExample}
                          accent={settings.accent}
                          voiceURI={settings.voiceURI}
                          rate={settings.speechRate}
                        />
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Interactive audio contrast cards */}
            {activeBranch.audioContrasts && activeBranch.audioContrasts.length > 0 && (
              <div className="card-surface p-4 space-y-2.5">
                <div className="text-[12px] font-semibold text-[var(--ink)]">用耳朵直接听出区别（比看文字管用十倍）</div>
                {activeBranch.audioContrasts.map((ac, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() =>
                      speakText(ac.speak, { rate: 0.76, accent: settings.accent, voiceURI: settings.voiceURI })
                    }
                    className="w-full p-3 rounded-xl bg-[var(--card-soft)] flex items-center justify-between text-left active:scale-[0.99] transition-transform"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-[13.5px] font-semibold text-[var(--ink)]">{ac.label}</div>
                      <div className="text-[12px] text-[var(--ink-muted)] mt-0.5">{ac.tip}</div>
                    </div>
                    <Volume2 className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setTab(activeBranch.labId ? 'lab' : 'drill')}
              className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[14.5px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              {activeBranch.labId ? '光看文字不够？去动手实验室亲手试一试' : '去做转向微训练验证一下'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STAGE 2: Interactive Hands-on Visual Simulator */}
        {tab === 'lab' && (
          <div className="space-y-4">
            {activeBranch.labId ? (
              <InteractiveConceptLab labId={activeBranch.labId} settings={settings} />
            ) : (
              <div className="card-surface p-5 text-center space-y-2">
                <div className="text-[14px] font-semibold text-[var(--ink)]">直接进入本节专项对比特训</div>
                <p className="text-[12.5px] text-[var(--ink-muted)]">
                  本知识点最适合通过真实语境对比与错题重练来内化，点下方立刻开始专项训练！
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setTab('drill')}
              className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[14.5px] font-medium flex items-center justify-center gap-2"
            >
              动手试明白了，去做转向特训锁定感觉
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STAGE 3: Auto-Retry Remediation Mini-Drill */}
        {tab === 'drill' && (
          <div className="space-y-4">
            {drillCompleted ? (
              <div className="card-surface p-6 text-center space-y-4">
                <div className="w-11 h-11 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center mx-auto">
                  <Check className="w-5 h-5" />
                </div>
                <h2 className="text-[18px] font-semibold text-[var(--ink)]">这个卡点你已经彻底打通了！</h2>
                <p className="text-[13px] text-[var(--ink-muted)] leading-relaxed">
                  已为你自动标记为「已搞懂」。现在可以安心回到刚才停下的那一节继续前进，或再练一遍巩固。
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDrillQueue(activeBranch.miniDrill.map((_, i) => i))
                      setPickedOpt(null)
                      setDrillCompleted(false)
                    }}
                    className="h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--card)] text-[13.5px] font-medium text-[var(--ink)] inline-flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" />
                    再刷一遍
                  </button>
                  <button
                    type="button"
                    onClick={handleExit}
                    className="h-11 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[14px] font-medium"
                  >
                    回到原课继续
                  </button>
                </div>
              </div>
            ) : (
              currentDrill && (
                <div className="card-surface p-5 space-y-4">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-semibold text-[var(--warm)]">
                      专项特训 · 还剩 {drillQueue.length} 题（答错自动重练）
                    </span>
                    {currentDrill.speak && (
                      <button
                        type="button"
                        onClick={() =>
                          speakText(currentDrill.speak!, {
                            rate: 0.78,
                            accent: settings.accent,
                            voiceURI: settings.voiceURI,
                          })
                        }
                        className="inline-flex items-center gap-1 text-[var(--accent)] font-medium"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        听音频
                      </button>
                    )}
                  </div>

                  <div className="text-[15px] font-medium text-[var(--ink)] leading-relaxed">
                    <ClickableText
                      text={currentDrill.prompt}
                      accent={settings.accent}
                      voiceURI={settings.voiceURI}
                      rate={settings.speechRate}
                    />
                  </div>

                  <div className="space-y-2.5">
                    {currentDrill.options.map((opt, oIdx) => {
                      const sel = pickedOpt === oIdx
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => {
                            setPickedOpt(oIdx)
                            playGentleChime(opt.correct ? 'ok' : 'soft-no', settings.chimeEnabled)
                            if (opt.correct && currentDrill.speak) {
                              speakText(currentDrill.speak, {
                                rate: 0.82,
                                accent: settings.accent,
                                voiceURI: settings.voiceURI,
                              })
                            }
                          }}
                          className={`w-full p-3.5 rounded-xl border text-left transition-all ${
                            sel
                              ? opt.correct
                                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                                : 'border-[var(--danger)] bg-[var(--danger-soft)]'
                              : 'border-[var(--border-strong)] bg-[var(--card)]'
                          }`}
                        >
                          <div className="text-[13.5px] font-medium text-[var(--ink)] leading-relaxed">
                            <ClickableText
                              text={opt.text}
                              accent={settings.accent}
                              voiceURI={settings.voiceURI}
                              rate={settings.speechRate}
                            />
                          </div>
                          {sel && (
                            <p className="mt-2 pt-2 border-t border-[var(--border)] text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
                              <ClickableText
                                text={opt.explain}
                                accent={settings.accent}
                                voiceURI={settings.voiceURI}
                                rate={settings.speechRate}
                              />
                            </p>
                          )}
                        </button>
                      )
                    })}
                  </div>

                  {chosenOption && (
                    <button
                      type="button"
                      onClick={handleAdvanceDrill}
                      className="w-full h-11 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[14px] font-medium"
                    >
                      {chosenOption.correct
                        ? drillQueue.length === 1
                          ? '彻底通关，完成特训！'
                          : '做对了，下一题 →'
                        : '看懂原因了，这题放回末尾再练一次'}
                    </button>
                  )}
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// 2. Single-Word Deep Walkthrough Modal (For 百词 & 解词)
// Opens right in place without losing your exact word cursor!
// ============================================================

interface WordDeepTutorModalProps {
  word: string
  ipa: string
  zh: string
  syllables: string[]
  boxes: SoundBox[]
  rootHint?: string
  settings: UserSettings
  onClose: () => void
}

export function WordDeepTutorModal({
  word,
  ipa,
  zh,
  syllables,
  boxes,
  rootHint,
  settings,
  onClose,
}: WordDeepTutorModalProps) {
  const [practiceOpen, setPracticeOpen] = useState(false)
  const steps = buildPlainWordWalkthrough(word, syllables, boxes, zh, rootHint)

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[var(--bg)] border-t sm:border border-[var(--border-strong)] rounded-t-3xl sm:rounded-3xl max-h-[88vh] overflow-y-auto p-5 safe-bottom space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="eyebrow text-[var(--warm)]">STEP-BY-STEP WORD TUTOR</p>
            <h2 className="font-serif-en text-[28px] font-semibold text-[var(--ink)] leading-tight mt-0.5">
              {word} <span className="font-sans text-[14px] font-normal text-[var(--warm)]">{ipa}</span>
            </h2>
            {zh && <div className="text-[14px] font-medium text-[var(--ink-muted)] mt-0.5">{zh}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭单字深讲"
            className="w-9 h-9 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--ink-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Sound Boxes */}
        <div className="card-surface p-4">
          <SoundBoxesRow
            boxes={boxes}
            word={word}
            accent={settings.accent}
            voiceURI={settings.voiceURI}
            chimeEnabled={settings.chimeEnabled}
          />
        </div>

        {/* Plain 3-step walkthrough */}
        <div className="card-surface p-4 space-y-2.5">
          <div className="text-[12px] font-semibold text-[var(--accent)]">一步步白话讲透这个词（点英文即读）</div>
          {steps.map((s, i) => (
            <p key={i} className="text-[13px] text-[var(--ink)] leading-relaxed">
              <ClickableText text={s} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
            </p>
          ))}
        </div>

        {/* Optional 2-stage hands-on spelling lock */}
        <div className="card-surface p-4 space-y-3">
          <button
            type="button"
            onClick={() => setPracticeOpen((v) => !v)}
            className="w-full h-10 rounded-xl bg-[var(--ink)] text-[var(--bg)] text-[13.5px] font-medium"
          >
            {practiceOpen ? '收起音盒拼写特训' : '亲手用音盒拼一遍把它锁死'}
          </button>
          {practiceOpen && (
            <SoundBoxSpellDrill
              word={word}
              zh={zh || word}
              ipa={ipa}
              boxes={boxes}
              accent={settings.accent}
              voiceURI={settings.voiceURI}
              chimeEnabled={settings.chimeEnabled}
              compact
            />
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full h-11 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[14.5px] font-medium"
        >
          彻底懂了，回到原位置继续
        </button>
      </div>
    </div>
  )
}
