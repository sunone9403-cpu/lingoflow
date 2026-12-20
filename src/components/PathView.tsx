import { useState } from 'react'
import { ArrowRight, Check, ChevronDown, Clock, Sparkles } from 'lucide-react'
import type { CurriculumUnit, UserProgress } from '../types'
import { CURRICULUM_UNITS, STAGES } from '../data/curriculum'
import { SceneArt } from './SceneArt'

interface PathViewProps {
  progress: UserProgress
  onStartUnit: (unit: CurriculumUnit) => void
}

export function PathView({ progress, onStartUnit }: PathViewProps) {
  const [showMethod, setShowMethod] = useState(false)

  const completedSet = new Set(progress.completedUnits)
  const nextUnit =
    CURRICULUM_UNITS.find((u) => !completedSet.has(u.id)) ?? CURRICULUM_UNITS[CURRICULUM_UNITS.length - 1]
  const doneCount = progress.completedUnits.length
  const totalCount = CURRICULUM_UNITS.length

  return (
    <div className="space-y-6 pb-8">
      {/* Subtle editorial header */}
      <div className="flex items-end justify-between px-1">
        <div>
          <p className="eyebrow">PATH TO NATIVE</p>
          <h1 className="mt-1 text-[24px] font-semibold tracking-tight text-[var(--ink)]">
            {doneCount === 0 ? '从声音重新开始' : doneCount >= totalCount ? '全阶通关 · 自由精进' : '继续今天的 5 分钟'}
          </h1>
        </div>
        <div className="text-right">
          <div className="text-[13px] font-medium text-[var(--accent)]">
            {doneCount} / {totalCount} 关
          </div>
          <div className="text-[11px] text-[var(--ink-faint)]">
            {progress.studyDays.length > 0 ? `已坚持 ${progress.studyDays.length} 天` : '循序渐进'}
          </div>
        </div>
      </div>

      {/* Single-focus Hero Card: Next Recommended Unit */}
      <section className="card-surface overflow-hidden">
        <div className="px-5 pt-4 pb-2 bg-[var(--card-soft)]/55 border-b border-[var(--border)]">
          <SceneArt scene={nextUnit.scene} className="w-full h-28" />
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              第 {nextUnit.number} 关 · {nextUnit.stageName}
            </span>
            <span className="inline-flex items-center gap-1 text-[12px] text-[var(--ink-faint)]">
              <Clock className="w-3.5 h-3.5" />
              约 {nextUnit.minutes} 分钟
            </span>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-[19px] font-semibold text-[var(--ink)] leading-snug">
              {nextUnit.title}
            </h2>
            <p className="text-[13.5px] text-[var(--ink-muted)] leading-relaxed">
              {nextUnit.subtitle}
            </p>
          </div>

          {/* Preview of words unlocked in this unit */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[var(--ink-faint)] mr-1">本关带走：</span>
            {nextUnit.keyWords.map((w) => (
              <span
                key={w.word}
                className="font-serif-en text-[13px] px-2.5 py-0.5 rounded-md bg-[var(--card-soft)] text-[var(--ink)]"
              >
                {w.word}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onStartUnit(nextUnit)}
            className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
          >
            {completedSet.has(nextUnit.id) ? `重温第 ${nextUnit.number} 关` : `开始第 ${nextUnit.number} 关`}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Collapsible 3-line method card (ZERO walls of text by default) */}
      <div className="card-surface overflow-hidden">
        <button
          type="button"
          onClick={() => setShowMethod((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left"
        >
          <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ink)]">
            <Sparkles className="w-4 h-4 text-[var(--warm)]" />
            这套方法为什么不用死记硬背？
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[var(--ink-faint)] transition-transform ${showMethod ? 'rotate-180' : ''}`}
          />
        </button>
        {showMethod && (
          <div className="px-4 pb-4 pt-1 border-t border-[var(--border)] space-y-3 text-[13px] text-[var(--ink-muted)] leading-relaxed">
            <div>
              <span className="font-medium text-[var(--ink)]">1. 拼写靠「音素盒 + 换音链」</span>
              ：不背单个字母！把 light 拆成 3 个音盒 [l][igh][t]，换 1 个头立刻解锁 night / bright / flight。
            </div>
            <div>
              <span className="font-medium text-[var(--ink)]">2. 记词靠「画面 + 微故事挖空」</span>
              ：不背孤立词表！每个词先绑定一个物理画面，放进 4 句短故事里听懂，再把词从语境里拉回来。
            </div>
            <div>
              <span className="font-medium text-[var(--ink)]">3. 开口与写作靠「积木 + 富兰克林仿写」</span>
              ：零语法术语，按英文先主角后背景的顺序直接搭句子；高阶用盖住原文重建，自然长出母语语感与诗律。
            </div>
          </div>
        )}
      </div>

      {/* 4 Progressive Stages -> 12 Units */}
      <div className="space-y-5">
        {STAGES.map((stage) => {
          const stageUnits = CURRICULUM_UNITS.filter((u) => u.stage === stage.id)
          const stageDone = stageUnits.filter((u) => completedSet.has(u.id)).length
          return (
            <div key={stage.id} className="space-y-2.5">
              <div className="flex items-baseline justify-between px-1">
                <div>
                  <h3 className="text-[14px] font-semibold text-[var(--ink)]">{stage.name}</h3>
                  <p className="text-[12px] text-[var(--ink-faint)] mt-0.5">{stage.desc}</p>
                </div>
                <span className="text-[11px] font-medium text-[var(--ink-faint)]">
                  {stageDone}/{stageUnits.length}
                </span>
              </div>

              <div className="grouped-list divide-y divide-[var(--border)]">
                {stageUnits.map((unit) => {
                  const isDone = completedSet.has(unit.id)
                  const isNext = unit.id === nextUnit.id
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => onStartUnit(unit)}
                      className="w-full px-4 py-3.5 flex items-center gap-3.5 text-left active:bg-[var(--card-soft)] transition-colors"
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[13px] font-semibold ${
                          isDone
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : isNext
                              ? 'bg-[var(--warm-soft)] text-[var(--warm)] border border-[var(--warm)]/40'
                              : 'bg-[var(--card-soft)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {isDone ? <Check className="w-4 h-4" /> : unit.number}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="text-[14.5px] font-medium text-[var(--ink)] truncate">
                          {unit.title}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[12px] text-[var(--ink-faint)]">
                          <span>{unit.methodTag}</span>
                          <span>·</span>
                          <span>{unit.minutes} 分钟</span>
                        </div>
                      </div>

                      <ArrowRight className="w-4 h-4 text-[var(--ink-faint)] shrink-0" />
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
