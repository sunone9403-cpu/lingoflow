import { useState } from 'react'
import { X, Volume2, Sparkles } from 'lucide-react'
import {
  FOUR_GRAND_AXIOMS,
  GRIMM_BRIDGES,
  UNIVERSAL_PREFIXES,
} from '../data/unifiedSystem'
import type { UserSettings } from '../types'
import { speakText } from '../utils/audio'
import { InteractiveConceptLab, type ConceptLabId } from './InteractiveConceptLabs'
import { ClickableText } from './ClickableText'

const ALL_LABS: { id: ConceptLabId; name: string }[] = [
  { id: 'voicing-mouth', name: '口腔清浊' },
  { id: 'magic-e-door', name: '哑音e推门' },
  { id: 'soundbox-history', name: 'gh历史与保安' },
  { id: 'syllable-scissors', name: '长词切刀' },
  { id: 'sentence-circuit', name: '句子电路' },
  { id: 'tense-distance', name: '时态坐标' },
  { id: 'sentence-onion', name: '长句剥洋葱' },
]

interface GrandTheoryModalProps {
  open: boolean
  settings: UserSettings
  onClose: () => void
}

export function GrandTheoryModal({ open, settings, onClose }: GrandTheoryModalProps) {
  const [section, setSection] = useState<'axioms' | 'labs' | 'prefixes' | 'grimm'>('axioms')
  const [activeAxiomId, setActiveAxiomId] = useState(FOUR_GRAND_AXIOMS[0].id)
  const [activeLabId, setActiveLabId] = useState<ConceptLabId>('magic-e-door')

  if (!open) return null

  const activeAxiom = FOUR_GRAND_AXIOMS.find((a) => a.id === activeAxiomId) ?? FOUR_GRAND_AXIOMS[0]

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg)] overflow-y-auto safe-top safe-bottom">
      <div className="max-w-md mx-auto px-5 py-4 pb-10 space-y-5">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-2">
          <div>
            <p className="eyebrow">UNIFIED GRAND THEORY</p>
            <h1 className="text-[20px] font-semibold text-[var(--ink)]">英语一通百通 · 底层总纲</h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭总纲"
            className="w-9 h-9 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--ink-muted)] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* 4 Clean Pillars including Interactive Labs */}
        <div className="p-1 rounded-2xl bg-[var(--bg-subtle)] grid grid-cols-4 gap-1">
          {[
            { id: 'axioms' as const, label: '四大总律' },
            { id: 'labs' as const, label: '动手实验' },
            { id: 'prefixes' as const, label: '12 前缀' },
            { id: 'grimm' as const, label: '格林血缘' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSection(t.id)}
              className={`h-9 rounded-xl text-[12px] font-medium transition-all ${
                section === t.id
                  ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* SECTION LABS: 7 Hands-on Visual Concept Simulators */}
        {section === 'labs' && (
          <div className="space-y-3.5">
            <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
              光看文字不理解？选一个原理，亲手拨开关、推门、下刀切音节、接电路、剥长句，做一遍立刻彻底通透：
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ALL_LABS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setActiveLabId(l.id)}
                  className={`px-3 py-1.5 rounded-full text-[12px] font-medium ${
                    activeLabId === l.id
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-[var(--card)] border border-[var(--border)] text-[var(--ink-muted)]'
                  }`}
                >
                  {l.name}
                </button>
              ))}
            </div>
            <InteractiveConceptLab key={activeLabId} labId={activeLabId} settings={settings} />
          </div>
        )}

        {/* SECTION 1: Four Grand Axioms */}
        {section === 'axioms' && (
          <div className="space-y-4">
            <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
              学会古琴就会古筝，学会箫就会笛子——因为摸透了共通的乐理。点选任意一条总律，看它如何同时贯通英语的 4 个领域：
            </p>

            {/* 2x2 Axiom selector */}
            <div className="grid grid-cols-2 gap-2">
              {FOUR_GRAND_AXIOMS.map((ax) => {
                const active = ax.id === activeAxiom.id
                return (
                  <button
                    key={ax.id}
                    type="button"
                    onClick={() => setActiveAxiomId(ax.id)}
                    className={`p-3 rounded-2xl border text-left transition-all active:scale-[0.98] ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border)] bg-[var(--card)]'
                    }`}
                  >
                    <div className="text-[10.5px] font-semibold text-[var(--warm)]">{ax.number}</div>
                    <div className="text-[13.5px] font-semibold text-[var(--ink)] mt-0.5 leading-snug">
                      {ax.title.split('（')[0]}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Selected Axiom Cross-Domain Hub SVG + Breakdown */}
            <div className="card-surface p-5 space-y-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--warm)]">
                  <Sparkles className="w-3.5 h-3.5" />
                  {activeAxiom.metaphor}
                </div>
                <h2 className="text-[17.5px] font-semibold text-[var(--ink)]">{activeAxiom.title}</h2>
                <p className="text-[13px] text-[var(--ink-muted)] leading-relaxed">
                  <ClickableText text={activeAxiom.essence} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                </p>
              </div>

              {/* Clean SVG 1-to-4 radiation map */}
              <svg viewBox="0 0 320 96" className="w-full h-24" aria-hidden="true">
                <line x1="160" y1="22" x2="42" y2="74" stroke="var(--accent)" strokeWidth="1.3" opacity="0.45" />
                <line x1="160" y1="22" x2="120" y2="74" stroke="var(--accent)" strokeWidth="1.3" opacity="0.45" />
                <line x1="160" y1="22" x2="200" y2="74" stroke="var(--accent)" strokeWidth="1.3" opacity="0.45" />
                <line x1="160" y1="22" x2="278" y2="74" stroke="var(--accent)" strokeWidth="1.3" opacity="0.45" />
                <rect x="88" y="4" width="144" height="28" rx="14" fill="var(--accent)" />
                <text x="160" y="22" textAnchor="middle" fill="var(--accent-ink)" fontSize="11" fontWeight="600">
                  {activeAxiom.title.split('（')[0]}
                </text>
                {activeAxiom.unlocks.map((u, idx) => {
                  const cx = [42, 120, 200, 278][idx]
                  return (
                    <g key={u.domain}>
                      <rect
                        x={cx - 34}
                        y="62"
                        width="68"
                        height="26"
                        rx="10"
                        fill="var(--warm-soft)"
                        stroke="var(--warm)"
                        strokeWidth="1"
                      />
                      <text x={cx} y="79" textAnchor="middle" fill="var(--warm)" fontSize="10.5" fontWeight="600">
                        {u.domain}
                      </text>
                    </g>
                  )
                })}
              </svg>

              {/* 4 Connected Domains */}
              <div className="space-y-2.5">
                {activeAxiom.unlocks.map((u) => (
                  <div key={u.domain} className="soft-surface p-3.5 space-y-1">
                    <div className="flex items-start gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] text-[11px] font-semibold shrink-0 whitespace-nowrap mt-0.5">
                        {u.domain}
                      </span>
                      <span className="text-[13px] font-semibold text-[var(--ink)] leading-snug">
                        <ClickableText text={u.phenomenon} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
                      <ClickableText text={u.whySameLaw} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SECTION 2: 12 Universal Directional Prefixes */}
        {section === 'prefixes' && (
          <div className="space-y-3">
            <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
              拉丁词根的千变万化，核心只是给同一个画面动作加上这 12 个「三维空间方向箭头」。记住这 12 个方向，以后碰见任意母词根立刻一通百通：
            </p>
            <div className="space-y-2">
              {UNIVERSAL_PREFIXES.map((p) => (
                <div key={p.prefix} className="card-surface p-3.5 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif-en text-[18px] font-semibold text-[var(--accent)]">
                      {p.variants}
                    </span>
                    <span className="text-[12.5px] font-semibold text-[var(--warm)]">{p.direction}</span>
                  </div>
                  <div className="text-[12.5px] text-[var(--ink-muted)]">画面：{p.physicalImage}</div>
                  <div className="text-[12px] font-serif-en text-[var(--ink)] pt-0.5">
                    <ClickableText text={p.sample} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 3: Grimm's Law & Vowel Ablaut Bridges */}
        {section === 'grimm' && (
          <div className="space-y-3">
            <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
              格林定律（Grimm’s Law）与印欧元音变调，打通了你早已熟悉的古英语简单词（heart / foot / head / two / sing）与专八拉丁词之间的秘密血缘：
            </p>
            {GRIMM_BRIDGES.map((g, idx) => (
              <div key={idx} className="card-surface p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--warm-soft)] text-[var(--warm)] text-[11px] font-semibold">
                    {g.law}
                  </span>
                  <span className="text-[11.5px] text-[var(--ink-faint)]">{g.soundShift}</span>
                </div>

                <div className="soft-surface px-3.5 py-2.5 flex items-center justify-between text-[13.5px]">
                  <span className="font-semibold text-[var(--ink)]">{g.oldEnglish}</span>
                  <span className="text-[var(--warm)] font-semibold">↔</span>
                  <span className="font-serif-en font-semibold text-[var(--accent)]">{g.latinRoot}</span>
                </div>

                <div className="space-y-1.5">
                  {g.familyWords.map((fw) => (
                    <button
                      key={fw.word}
                      type="button"
                      onClick={() =>
                        speakText(fw.word.split('→')[0].trim(), {
                          rate: settings.speechRate,
                          accent: settings.accent,
                          voiceURI: settings.voiceURI,
                        })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[var(--card-soft)]/70 flex items-center justify-between text-left active:scale-[0.99] transition-transform"
                    >
                      <div className="min-w-0">
                        <span className="font-serif-en font-semibold text-[14.5px] text-[var(--ink)]">
                          {fw.word}
                        </span>
                        <span className="ml-2 text-[12px] text-[var(--accent)] font-medium">{fw.zh}</span>
                        <div className="text-[11.5px] text-[var(--ink-muted)] mt-0.5">{fw.formula}</div>
                      </div>
                      <Volume2 className="w-3.5 h-3.5 text-[var(--ink-faint)] shrink-0 ml-2" />
                    </button>
                  ))}
                </div>

                <p className="text-[12px] text-[var(--ink-muted)] leading-relaxed border-t border-[var(--border)] pt-2">
                  <ClickableText text={g.ahaNote} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
