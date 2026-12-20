import { useState } from 'react'
import { Volume2, ArrowRight, Compass, AlertTriangle, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react'
import { MASTERY_ROADMAP, METHOD_PILLARS, ROTE_TRAPS } from '../data/methodGuide'
import { speakText } from '../utils/audio'
import type { UserProgress } from '../types'

interface MethodViewProps {
  progress: UserProgress
  onJump: (target: { tab: 'decode' | 'learn' | 'write' | 'review'; sub?: string; word?: string }) => void
}

export function MethodView({ progress, onJump }: MethodViewProps) {
  const [openPillar, setOpenPillar] = useState<string>(METHOD_PILLARS[0].id)
  const [section, setSection] = useState<'methods' | 'roadmap' | 'traps'>('methods')
  const { accent, voiceURI, speechRate } = progress.settings

  return (
    <div className="space-y-3.5">
      {/* Intro Principle Card */}
      <div className="card-surface p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="eyebrow">LEARNING METHODOLOGY</span>
          <Lightbulb className="w-3.5 h-3.5" strokeWidth={1.6} style={{ color: 'var(--accent)' }} />
        </div>
        <h2 className="text-sm font-semibold">先懂方法再动手：为什么以前学多年还是退化回 26 字母？</h2>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          不是你记性差，而是用错了<strong style={{ color: 'var(--ink)' }}>「背汉字的办法」去硬背英语</strong>。英语底层是一套讲逻辑的
          <strong style={{ color: 'var(--ink)' }}>「声音密码 + 空间画面 + 乐高语序」</strong>
          。按下面 5 个方法每天轻松 10 分钟，稳步走向母语级。
        </p>
      </div>

      {/* Sub-section switch */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl" style={{ backgroundColor: 'var(--card-soft)' }}>
        {(
          [
            ['methods', '5 大核心方法'],
            ['roadmap', '母语级路线图'],
            ['traps', '避开 6 个死背坑'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className="py-2 rounded-xl text-xs font-semibold"
            style={{
              backgroundColor: section === id ? 'var(--card)' : 'transparent',
              color: section === id ? 'var(--accent)' : 'var(--ink-muted)',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 1. FIVE ANTI-ROTE METHODS */}
      {section === 'methods' && (
        <div className="space-y-2.5">
          {METHOD_PILLARS.map((m) => {
            const open = openPillar === m.id
            return (
              <div key={m.id} className="card-surface overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenPillar(open ? '' : m.id)}
                  className="w-full p-4 text-left flex items-start justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
                      >
                        {m.index}
                      </span>
                      <span className="text-[11px]" style={{ color: 'var(--accent)' }}>
                        {m.tagline}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold leading-snug">{m.title}</h3>
                  </div>
                  {open ? (
                    <ChevronUp className="w-4 h-4 shrink-0 mt-1" style={{ color: 'var(--ink-muted)' }} />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0 mt-1" style={{ color: 'var(--ink-muted)' }} />
                  )}
                </button>

                {open && (
                  <div className="px-4 pb-4 space-y-3 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                    <div
                      className="p-3 rounded-xl text-xs leading-relaxed"
                      style={{ backgroundColor: 'var(--danger-soft)' }}
                    >
                      <strong style={{ color: 'var(--danger)' }}>为什么死背不管用：</strong>
                      <span style={{ color: 'var(--ink)' }}>{m.whyOldWayFails}</span>
                    </div>

                    <div className="soft-surface p-3 text-xs leading-relaxed">
                      <strong style={{ color: 'var(--accent)' }}>正确心法：</strong>
                      {m.theMethod}
                    </div>

                    {/* Concrete actionable steps */}
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                        具体怎么练（一步步照做）：
                      </p>
                      {m.steps.map((s) => (
                        <div key={s.step} className="soft-surface p-2.5 text-xs leading-relaxed">
                          <strong style={{ color: 'var(--accent)' }}>{s.step}：</strong>
                          <span style={{ color: 'var(--ink-muted)' }}>{s.detail}</span>
                        </div>
                      ))}
                    </div>

                    {/* Live Audio Before/After Demo */}
                    <div
                      className="p-3.5 rounded-2xl space-y-2"
                      style={{ backgroundColor: 'var(--accent-soft)' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                          {m.demoTitle}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            speakText(m.demoExample.audioText, { rate: speechRate, accent, voiceURI })
                          }
                          className="pill-btn shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                        >
                          <Volume2 className="w-3 h-3" /> 听示范
                        </button>
                      </div>
                      <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                        {m.demoExample.before}
                      </p>
                      <p className="text-xs font-semibold leading-relaxed" style={{ color: 'var(--ink)' }}>
                        {m.demoExample.after}
                      </p>
                      <p className="text-[11px] leading-relaxed" style={{ color: 'var(--accent)' }}>
                        {m.demoExample.takeaway}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onJump(m.actionTarget)}
                      className="pill-btn w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      {m.actionLabel}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* 2. 4-STAGE NATIVE MASTERY ROADMAP */}
      {section === 'roadmap' && (
        <div className="space-y-3">
          <div className="soft-surface p-3 flex items-start gap-2 text-xs" style={{ color: 'var(--ink-muted)' }}>
            <Compass className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
            <span>
              从 26 字母走到能读原版、能写文章和英文诗的母语级，拆成 4 个清晰阶段——每个阶段只做对的事，绝不越级硬啃。
            </span>
          </div>

          {MASTERY_ROADMAP.map((st, idx) => (
            <div key={st.stage} className="card-surface p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  {st.stage}
                </span>
                <span className="text-[11px] font-medium" style={{ color: 'var(--warm)' }}>
                  0{idx + 1}
                </span>
              </div>
              <h3 className="text-sm font-semibold">{st.period}</h3>
              <div className="space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                <p>
                  <strong style={{ color: 'var(--ink)' }}>阶段目标：</strong>
                  {st.goal}
                </p>
                <p>
                  <strong style={{ color: 'var(--ink)' }}>每天怎么练：</strong>
                  {st.dailyRoutine}
                </p>
                <p style={{ color: 'var(--accent)' }}>
                  <strong>通关信号：</strong>
                  {st.graduationSign}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJump(st.jump)}
                className="pill-btn inline-flex items-center gap-1 text-xs font-semibold pt-0.5"
                style={{ color: 'var(--accent)' }}
              >
                进入本阶段主战场 <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 3. ANTI-ROTE TRAPS CHECKLIST */}
      {section === 'traps' && (
        <div className="space-y-2.5">
          <div className="soft-surface p-3 flex items-start gap-2 text-xs" style={{ color: 'var(--ink-muted)' }}>
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--warm)' }} />
            <span>避开下面 6 个传统死背坑，学习效率立刻翻倍，而且完全不会焦虑。</span>
          </div>
          {ROTE_TRAPS.map((item, idx) => (
            <div key={idx} className="card-surface p-4 space-y-1.5 text-xs leading-relaxed">
              <p className="font-semibold" style={{ color: 'var(--danger)' }}>
                {item.trap}
              </p>
              <p style={{ color: 'var(--ink-muted)' }}>原因：{item.whyBad}</p>
              <p className="font-medium pt-0.5" style={{ color: 'var(--accent)' }}>
                {item.doInstead}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
