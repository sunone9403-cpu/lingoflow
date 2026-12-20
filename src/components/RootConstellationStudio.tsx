import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Volume2,
  Sparkles,
  Network,
  BookmarkPlus,
} from 'lucide-react'
import {
  GRIMM_BRIDGES,
  ROOT_CONSTELLATIONS,
  getCorpusSiblingsForConstellation,
  type RootConstellation,
} from '../data/unifiedSystem'
import type { UserSettings, VocabItem } from '../types'
import { playGentleChime, speakText } from '../utils/audio'
import { ClickableText } from './ClickableText'

interface RootConstellationStudioProps {
  vocab10k: VocabItem[]
  masteredConstellations: string[]
  settings: UserSettings
  initialConstellationId?: string | null
  onClearInitial?: () => void
  onMarkConstellationMastered: (id: string) => void
  onAddFamilyToSrs: (items: { word: string; zh: string; note: string }[]) => void
}

export function RootConstellationStudio({
  vocab10k,
  masteredConstellations,
  settings,
  initialConstellationId,
  onClearInitial,
  onMarkConstellationMastered,
  onAddFamilyToSrs,
}: RootConstellationStudioProps) {
  const [selectedId, setSelectedId] = useState<string | null>(initialConstellationId ?? null)
  const [showGrimm, setShowGrimm] = useState(false)

  const masteredSet = new Set(masteredConstellations)
  const activeConstellation = selectedId
    ? ROOT_CONSTELLATIONS.find((c) => c.id === selectedId) ?? null
    : null

  if (activeConstellation) {
    return (
      <ConstellationDetail
        constellation={activeConstellation}
        vocab10k={vocab10k}
        isMastered={masteredSet.has(activeConstellation.id)}
        settings={settings}
        onBack={() => {
          setSelectedId(null)
          onClearInitial?.()
        }}
        onMastered={() => onMarkConstellationMastered(activeConstellation.id)}
        onAddFamilyToSrs={onAddFamilyToSrs}
      />
    )
  }

  return (
    <div className="space-y-4">
      {/* Intro synthesis banner */}
      <section className="card-surface p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--accent)]">
            <Network className="w-4 h-4" />
            词源星系 · 记 1 根通 20 词
          </span>
          <span className="text-[12px] font-semibold text-[var(--warm)] tabular-nums">
            已贯通 {masteredConstellations.length} / {ROOT_CONSTELLATIONS.length} 星系
          </span>
        </div>
        <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
          告别按字母表机械死背！点进任意一个母词根星系，先看懂核心物理画面，再用 12 个方向前缀直接「推导出」整片同源词（自动联动 10,000 词库全部亲戚词）。
        </p>

        {/* Toggle Grimm's Law mini showcase */}
        <button
          type="button"
          onClick={() => setShowGrimm((v) => !v)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--warm-soft)]/70 flex items-center justify-between text-left text-[12.5px] font-medium text-[var(--warm)]"
        >
          <span>暗道：格林定律与元音变调（heart↔cord · foot↔ped · sing→song）</span>
          <span>{showGrimm ? '收起' : '展开'}</span>
        </button>

        {showGrimm && (
          <div className="space-y-2 pt-1">
            {GRIMM_BRIDGES.map((g, i) => (
              <div key={i} className="soft-surface p-3 space-y-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-semibold text-[var(--ink)]">
                    {g.oldEnglish} ↔ <span className="font-serif-en text-[var(--accent)]">{g.latinRoot}</span>
                  </span>
                  <span className="text-[11px] text-[var(--warm)]">{g.law}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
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
                      className="px-2 py-0.5 rounded-md bg-[var(--card)] border border-[var(--border)] text-[11.5px] font-serif-en text-[var(--ink)]"
                    >
                      {fw.word} <span className="font-sans text-[10.5px] text-[var(--ink-muted)]">{fw.zh}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 24 Mother Root Constellations Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {ROOT_CONSTELLATIONS.map((c) => {
          const mastered = masteredSet.has(c.id)
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                playGentleChime('tap', settings.chimeEnabled)
                setSelectedId(c.id)
              }}
              className={`card-surface p-3.5 text-left space-y-2 active:scale-[0.98] transition-all ${
                mastered ? 'border-[var(--accent)]/50' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-serif-en text-[18px] font-semibold text-[var(--accent)] leading-none">
                  {c.root}
                </span>
                {mastered ? (
                  <span className="w-5 h-5 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" />
                  </span>
                ) : (
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--ink-faint)] shrink-0" />
                )}
              </div>
              <div className="text-[12px] text-[var(--ink)] font-medium leading-snug line-clamp-2">
                {c.coreImage}
              </div>
              <div className="flex flex-wrap gap-1 pt-0.5">
                {c.coreMembers.slice(0, 3).map((m) => (
                  <span
                    key={m.word}
                    className="font-serif-en text-[11px] px-1.5 py-0.5 rounded bg-[var(--card-soft)] text-[var(--ink-muted)]"
                  >
                    {m.word}
                  </span>
                ))}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ============================================================
// Interactive SVG Radial Constellation + Deduction Drill
// ============================================================

function ConstellationDetail({
  constellation,
  vocab10k,
  isMastered,
  settings,
  onBack,
  onMastered,
  onAddFamilyToSrs,
}: {
  constellation: RootConstellation
  vocab10k: VocabItem[]
  isMastered: boolean
  settings: UserSettings
  onBack: () => void
  onMastered: () => void
  onAddFamilyToSrs: (items: { word: string; zh: string; note: string }[]) => void
}) {
  const [selectedNodeIdx, setSelectedNodeIdx] = useState(0)
  const [deduceMode, setDeduceMode] = useState(false)
  const [deduceQueue, setDeduceQueue] = useState<number[]>([])
  const [deduceRevealed, setDeduceRevealed] = useState(false)
  const [deduceDeepExplain, setDeduceDeepExplain] = useState(false)
  const [addedToSrs, setAddedToSrs] = useState(false)

  const corpusSiblings = useMemo(
    () => getCorpusSiblingsForConstellation(constellation, vocab10k, 16),
    [constellation, vocab10k]
  )

  const members = constellation.coreMembers
  const activeMember = members[selectedNodeIdx] ?? members[0]
  const currentDeduceIdx = deduceQueue[0]
  const deduceTarget = currentDeduceIdx !== undefined ? members[currentDeduceIdx] : undefined

  const handleSelectNode = (idx: number) => {
    setSelectedNodeIdx(idx)
    playGentleChime('tap', settings.chimeEnabled)
    speakText(members[idx].word, {
      rate: settings.speechRate,
      accent: settings.accent,
      voiceURI: settings.voiceURI,
    })
  }

  const handlePushFamily = () => {
    onAddFamilyToSrs(
      members.map((m) => ({
        word: m.word,
        zh: m.zh,
        note: `${constellation.root}(${constellation.coreImage}) · ${m.formula}`,
      }))
    )
    setAddedToSrs(true)
    playGentleChime('ok', settings.chimeEnabled)
  }

  return (
    <div className="space-y-4">
      {/* Top back bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--ink-muted)]"
        >
          <ArrowLeft className="w-4 h-4" />
          返回 24 星系总图
        </button>
        {isMastered && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-[11.5px] font-medium">
            <Check className="w-3 h-3" />
            已贯通
          </span>
        )}
      </div>

      {/* Mother Root Header + Interactive SVG Radial Map */}
      <section className="card-surface p-4 space-y-4">
        <div className="space-y-1">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-serif-en text-[24px] font-semibold text-[var(--accent)]">
              {constellation.root}
            </h2>
            <span className="text-[11.5px] text-[var(--ink-faint)]">{constellation.origin}</span>
          </div>
          <div className="text-[14.5px] font-semibold text-[var(--ink)]">{constellation.coreImage}</div>
          {constellation.oldEnglishKin && (
            <div className="text-[12px] font-medium text-[var(--warm)]">
              <ClickableText text={constellation.oldEnglishKin} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
            </div>
          )}
          <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed pt-0.5">
            <ClickableText text={constellation.whyUnifies} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
          </p>
        </div>

        {/* Interactive Radial Constellation SVG */}
        <div className="soft-surface p-2">
          <svg viewBox="0 0 340 220" className="w-full h-52" role="img" aria-label={`${constellation.root} 词根星系图`}>
            {members.slice(0, 8).map((m, idx) => {
              const count = Math.min(members.length, 8)
              const angle = (idx / count) * Math.PI * 2 - Math.PI / 2
              const rx = 122
              const ry = 78
              const x = 170 + Math.cos(angle) * rx
              const y = 110 + Math.sin(angle) * ry
              const isSel = idx === selectedNodeIdx
              return (
                <g
                  key={m.word}
                  onClick={() => handleSelectNode(idx)}
                  className="cursor-pointer"
                >
                  <line
                    x1="170"
                    y1="110"
                    x2={x}
                    y2={y}
                    stroke={isSel ? 'var(--warm)' : 'var(--border-strong)'}
                    strokeWidth={isSel ? '1.8' : '1.1'}
                    strokeDasharray={isSel ? undefined : '3 3'}
                  />
                  <rect
                    x={x - 44}
                    y={y - 14}
                    width="88"
                    height="28"
                    rx="14"
                    fill={isSel ? 'var(--accent)' : 'var(--card)'}
                    stroke={isSel ? 'var(--accent)' : 'var(--border-strong)'}
                    strokeWidth="1.2"
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fill={isSel ? 'var(--accent-ink)' : 'var(--ink)'}
                    fontSize="11.5"
                    fontWeight="600"
                    fontFamily="Georgia, serif"
                  >
                    {m.word}
                  </text>
                </g>
              )
            })}

            {/* Glowing Center Mother Root */}
            <circle cx="170" cy="110" r="34" fill="var(--warm-soft)" stroke="var(--warm)" strokeWidth="1.6" />
            <text
              x="170"
              y="114"
              textAnchor="middle"
              fill="var(--warm)"
              fontSize="12.5"
              fontWeight="700"
              fontFamily="Georgia, serif"
            >
              {constellation.root.split('/')[0].trim()}
            </text>
          </svg>
        </div>

        {/* Active Node Equation Card */}
        {activeMember && !deduceMode && (
          <div className="p-3.5 rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]/50 space-y-1.5">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-serif-en text-[20px] font-semibold text-[var(--ink)]">
                  {activeMember.word}
                </span>
                <span className="ml-2 text-[14px] font-semibold text-[var(--accent)]">{activeMember.zh}</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  speakText(activeMember.word, {
                    rate: settings.speechRate,
                    accent: settings.accent,
                    voiceURI: settings.voiceURI,
                  })
                }
                className="w-8 h-8 rounded-full bg-[var(--card)] text-[var(--accent)] flex items-center justify-center"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            <div className="text-[12.5px] text-[var(--warm)] font-medium">
              <ClickableText text={activeMember.formula} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
            </div>
            <div className="text-[12.5px] text-[var(--ink-muted)]">
              <ClickableText text={activeMember.deducePrompt} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
            </div>
          </div>
        )}

        {/* Action bar: Deduction Challenge + Save Family */}
        {!deduceMode ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setDeduceMode(true)
                setDeduceQueue(members.map((_, i) => i))
                setDeduceRevealed(false)
                setDeduceDeepExplain(false)
              }}
              className="h-11 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
            >
              <Sparkles className="w-4 h-4" />
              举一反三推词检验
            </button>
            <button
              type="button"
              disabled={addedToSrs}
              onClick={handlePushFamily}
              className="h-11 rounded-xl border border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-50 active:scale-[0.98] transition-transform"
            >
              <BookmarkPlus className="w-4 h-4 text-[var(--warm)]" />
              {addedToSrs ? '整组已收藏' : '整组收入生词本'}
            </button>
          </div>
        ) : (
          /* Interactive Deduction Challenge (Understand -> Deduce, ZERO rote!) */
          deduceTarget && (
            <div className="p-4 rounded-2xl border border-[var(--warm)]/40 bg-[var(--warm-soft)]/35 space-y-3">
              <div className="flex items-center justify-between text-[12px]">
                <span className="font-semibold text-[var(--warm)]">
                  举一反三推词 · 剩余 {deduceQueue.length} 词
                </span>
                <button
                  type="button"
                  onClick={() => setDeduceMode(false)}
                  className="text-[var(--ink-faint)]"
                >
                  退出检验
                </button>
              </div>

              <div className="text-center space-y-1.5 py-1">
                <button
                  type="button"
                  onClick={() =>
                    speakText(deduceTarget.word, {
                      rate: settings.speechRate,
                      accent: settings.accent,
                      voiceURI: settings.voiceURI,
                    })
                  }
                  className="inline-flex items-center gap-1.5 font-serif-en text-[28px] font-semibold text-[var(--ink)] active:text-[var(--accent)]"
                >
                  {deduceTarget.word}
                  <Volume2 className="w-4 h-4 text-[var(--accent)]" />
                </button>
                <div className="text-[12.5px] text-[var(--ink-muted)]">
                  构词线索：<ClickableText text={deduceTarget.deducePrompt} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                </div>
              </div>

              {deduceRevealed ? (
                <div className="soft-surface p-3.5 text-left space-y-1.5">
                  <div className="text-center text-[16px] font-semibold text-[var(--accent)]">{deduceTarget.zh}</div>
                  <div className="text-center text-[12px] text-[var(--warm)] font-medium">{deduceTarget.formula}</div>
                  {deduceDeepExplain && (
                    <div className="mt-2 pt-2 border-t border-[var(--border)] text-[12.5px] text-[var(--ink)] leading-relaxed space-y-1">
                      <div>
                        <strong>第一步（找母根画面）：</strong>
                        核心是 <span className="font-serif-en font-semibold">{constellation.root}</span>（{constellation.coreImage}）。
                      </div>
                      <div>
                        <strong>第二步（套方向前缀）：</strong>
                        {deduceTarget.deducePrompt} → 把动作方向和画面一碰，自然引申出「{deduceTarget.zh}」。
                      </div>
                      <div className="text-[var(--warm)]">这个词已自动排到本轮末尾，待会儿再推一遍帮你彻底锁死！</div>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDeduceRevealed(true)
                    speakText(deduceTarget.word, {
                      rate: settings.speechRate,
                      accent: settings.accent,
                      voiceURI: settings.voiceURI,
                    })
                  }}
                  className="w-full h-10 rounded-xl bg-[var(--card)] border border-[var(--border-strong)] text-[13px] font-medium text-[var(--ink)]"
                >
                  心里推导出意思了（或没想出来），点此核对
                </button>
              )}

              {deduceRevealed && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!deduceDeepExplain) {
                        setDeduceDeepExplain(true)
                      } else {
                        // Put at back of queue to re-practice later
                        setDeduceQueue([...deduceQueue.slice(1), currentDeduceIdx])
                        setDeduceRevealed(false)
                        setDeduceDeepExplain(false)
                      }
                    }}
                    className="h-11 rounded-xl border border-[var(--warm)]/45 bg-[var(--card)] text-[var(--warm)] text-[13px] font-medium"
                  >
                    {deduceDeepExplain ? '放回末尾稍后重推' : '没懂怎么推的 · 拆细讲'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playGentleChime('ok', settings.chimeEnabled)
                      const rest = deduceQueue.slice(1)
                      if (rest.length > 0) {
                        setDeduceQueue(rest)
                        setDeduceRevealed(false)
                        setDeduceDeepExplain(false)
                      } else {
                        playGentleChime('complete', settings.chimeEnabled)
                        onMastered()
                        setDeduceMode(false)
                      }
                    }}
                    className="h-11 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[13.5px] font-medium flex items-center justify-center gap-1"
                  >
                    {deduceQueue.length > 1 ? '懂了，下一个' : '全部贯通！'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )
        )}
      </section>

      {/* Complete Member List */}
      <section className="card-surface p-4 space-y-2.5">
        <div className="text-[13px] font-semibold text-[var(--ink)]">核心推导词族（{members.length} 词）</div>
        <div className="divide-y divide-[var(--border)]">
          {members.map((m, idx) => (
            <button
              key={m.word}
              type="button"
              onClick={() => handleSelectNode(idx)}
              className="w-full py-2.5 flex items-center justify-between text-left"
            >
              <div className="min-w-0 pr-2">
                <span className="font-serif-en font-semibold text-[15.5px] text-[var(--ink)]">{m.word}</span>
                <span className="ml-2 text-[13px] text-[var(--accent)] font-medium">{m.zh}</span>
                <div className="text-[11.5px] text-[var(--ink-faint)] mt-0.5">{m.formula}</div>
              </div>
              <Volume2 className="w-3.5 h-3.5 text-[var(--ink-faint)] shrink-0" />
            </button>
          ))}
        </div>
      </section>

      {/* Dynamically pulled siblings from our 10,000-word offline corpus! */}
      {corpusSiblings.length > 0 && (
        <section className="card-surface p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[var(--ink)]">
              10,000 词库同源延伸（+{corpusSiblings.length} 词）
            </span>
            <span className="text-[11px] text-[var(--ink-faint)]">一理通，全看懂</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {corpusSiblings.map((item) => (
              <button
                key={item.word}
                type="button"
                onClick={() =>
                  speakText(item.word, {
                    rate: settings.speechRate,
                    accent: settings.accent,
                    voiceURI: settings.voiceURI,
                  })
                }
                className="px-2.5 py-1.5 rounded-xl bg-[var(--card-soft)] text-left active:scale-95 transition-transform"
              >
                <span className="font-serif-en font-semibold text-[13px] text-[var(--ink)]">{item.word}</span>
                <span className="ml-1.5 text-[11px] text-[var(--ink-muted)]">
                  {item.zh.split(/[；，,;]/)[0].slice(0, 10)}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
