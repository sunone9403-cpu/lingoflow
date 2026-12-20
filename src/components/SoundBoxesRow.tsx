import { useMemo, useState } from 'react'
import { Volume2, Check, RotateCcw, ArrowRight } from 'lucide-react'
import type { AccentPref, BoxSpellCheck, SoundBox } from '../types'
import { buildSoundBoxTilePool, evaluateBoxSpelling } from '../utils/orthographicEngine'
import { playGentleChime, speakText } from '../utils/audio'

// ============================================================
// 1. Visual Elkonin Sound-Grapheme Boxes (Orthographic Mapping)
// ============================================================

interface SoundBoxesRowProps {
  boxes: SoundBox[]
  word: string
  accent: AccentPref
  voiceURI: string
  chimeEnabled?: boolean
  interactive?: boolean
}

export function SoundBoxesRow({
  boxes,
  word,
  accent,
  voiceURI,
  chimeEnabled = true,
  interactive = true,
}: SoundBoxesRowProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  const handleTapBox = (box: SoundBox, idx: number) => {
    if (!interactive) return
    setActiveIdx(idx)
    playGentleChime('tap', chimeEnabled)
    if (box.speakCue) {
      speakText(box.speakCue, { rate: 0.95, accent, voiceURI })
    } else {
      // Silent letter like Magic-E: speak full word to hear its lengthening effect
      speakText(word, { rate: 0.82, accent, voiceURI })
    }
  }

  // Group boxes by syllable if multi-syllable
  const hasMultiSyllables = boxes.some((b) => b.syllableIndex > 0)
  const magicBox = boxes.find((b) => typeof b.magicLinkTo === 'number')

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-center gap-1.5">
        {boxes.map((box, idx) => {
          const prevSyl = idx > 0 ? boxes[idx - 1].syllableIndex : box.syllableIndex
          const showSylDot = hasMultiSyllables && idx > 0 && box.syllableIndex !== prevSyl
          const isActive = activeIdx === idx
          const isMagicTarget = magicBox?.magicLinkTo === idx
          const isMagicE = typeof box.magicLinkTo === 'number'

          const boxStyle =
            box.kind === 'silent'
              ? 'border-dashed border-[var(--border-strong)] bg-transparent text-[var(--ink-faint)]'
              : box.kind === 'digraph' || box.kind === 'chunk'
                ? 'border-[var(--accent)]/35 bg-[var(--accent-soft)] text-[var(--accent)]'
                : box.kind === 'vowel' || box.kind === 'r-vowel'
                  ? 'border-[var(--warm)]/35 bg-[var(--warm-soft)] text-[var(--warm)]'
                  : 'border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)]'

          return (
            <div key={`${idx}-${box.grapheme}`} className="flex items-center gap-1.5">
              {showSylDot && (
                <span className="text-[var(--ink-faint)] text-lg font-light select-none px-0.5">·</span>
              )}
              <button
                type="button"
                onClick={() => handleTapBox(box, idx)}
                className={`relative min-w-[46px] px-3 py-2.5 rounded-xl border transition-all active:scale-95 flex flex-col items-center justify-center ${boxStyle} ${
                  isActive ? 'ring-2 ring-[var(--accent)] ring-offset-1 ring-offset-[var(--bg)]' : ''
                }`}
              >
                {hasMultiSyllables && box.stressed && (idx === 0 || boxes[idx - 1].syllableIndex !== box.syllableIndex) && (
                  <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[var(--warm)]" />
                )}
                <span className="font-serif-en text-[22px] leading-none font-semibold tracking-tight">
                  {box.grapheme}
                </span>
                <span className="mt-1.5 text-[11px] font-medium opacity-80 leading-none">
                  {box.ipa}
                </span>
                {(isMagicTarget || isMagicE) && (
                  <span className="mt-1 text-[9px] tracking-wide text-[var(--warm)] font-medium leading-none">
                    {isMagicE ? '←拉长' : '长音'}
                  </span>
                )}
              </button>
            </div>
          )
        })}
      </div>

      {/* Selected box concise Chinese explanation */}
      {activeIdx !== null && boxes[activeIdx] ? (
        <div className="soft-surface px-3.5 py-2.5 text-[13px] text-[var(--ink-muted)] text-center leading-relaxed">
          <span className="font-serif-en font-semibold text-[var(--ink)] mr-1.5">
            {boxes[activeIdx].grapheme}
          </span>
          <span className="text-[var(--warm)] font-medium mr-1.5">{boxes[activeIdx].ipa}</span>
          <span>{boxes[activeIdx].hint}</span>
        </div>
      ) : (
        interactive && (
          <p className="text-center text-[12px] text-[var(--ink-faint)]">
            轻点任意音盒，听单个音块的读法与规律（共 {boxes.length} 个音盒）
          </p>
        )
      )}
    </div>
  )
}

// ============================================================
// 2. Two-Stage Orthographic Spelling Drill (Reusable Everywhere!)
// Stage A: Tap Sound-Box Tiles (Orthographic Mapping)
// Stage B: Audio-Only Blind Spell + Box-by-Box Diff (LS-CWC)
// ============================================================

interface SoundBoxSpellDrillProps {
  word: string
  zh: string
  ipa: string
  boxes: SoundBox[]
  accent: AccentPref
  voiceURI: string
  chimeEnabled: boolean
  onMastered?: () => void
  compact?: boolean
}

export function SoundBoxSpellDrill({
  word,
  zh,
  ipa,
  boxes,
  accent,
  voiceURI,
  chimeEnabled,
  onMastered,
  compact = false,
}: SoundBoxSpellDrillProps) {
  const [stage, setStage] = useState<'tiles' | 'blind' | 'done'>('tiles')
  const [picked, setPicked] = useState<{ id: string; text: string }[]>([])
  const [tileError, setTileError] = useState(false)

  const [typed, setTyped] = useState('')
  const [checks, setChecks] = useState<BoxSpellCheck[] | null>(null)
  const [showPeek, setShowPeek] = useState(false)

  const tilePool = useMemo(() => buildSoundBoxTilePool(boxes), [boxes])

  const speakWord = (rate = 0.84) => {
    speakText(word, { rate, accent, voiceURI })
  }

  const handlePickTile = (tile: { id: string; text: string }) => {
    if (picked.some((p) => p.id === tile.id)) return
    const nextIdx = picked.length
    if (nextIdx >= boxes.length) return

    const expected = boxes[nextIdx].grapheme
    if (tile.text === expected) {
      playGentleChime('tap', chimeEnabled)
      setTileError(false)
      const next = [...picked, tile]
      setPicked(next)
      if (next.length === boxes.length) {
        playGentleChime('ok', chimeEnabled)
        speakWord(0.84)
        window.setTimeout(() => {
          setStage('blind')
        }, 650)
      }
    } else {
      playGentleChime('soft-no', chimeEnabled)
      setTileError(true)
      // Play hint sound of the expected slot
      const targetBox = boxes[nextIdx]
      if (targetBox.speakCue) {
        speakText(targetBox.speakCue, { rate: 0.95, accent, voiceURI })
      }
    }
  }

  const handleCheckBlind = () => {
    const res = evaluateBoxSpelling(typed, boxes)
    setChecks(res.checks)
    if (res.allCorrect) {
      playGentleChime('complete', chimeEnabled)
      speakWord(0.86)
      setStage('done')
      onMastered?.()
    } else {
      playGentleChime('soft-no', chimeEnabled)
    }
  }

  const resetAll = () => {
    setStage('tiles')
    setPicked([])
    setTileError(false)
    setTyped('')
    setChecks(null)
    setShowPeek(false)
  }

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* Stage indicator */}
      <div className="flex items-center justify-between text-[12px]">
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-full font-medium ${
              stage === 'tiles'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : 'bg-[var(--accent-soft)] text-[var(--accent)]'
            }`}
          >
            1 音块拼盒
          </span>
          <span className="text-[var(--ink-faint)]">→</span>
          <span
            className={`px-2.5 py-1 rounded-full font-medium ${
              stage === 'blind'
                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                : stage === 'done'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'bg-[var(--card-soft)] text-[var(--ink-faint)]'
            }`}
          >
            2 听音盲拼
          </span>
        </div>
        <button
          type="button"
          onClick={() => speakWord(0.8)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--card-soft)] text-[var(--ink)] text-[12px] font-medium active:scale-95 transition-transform"
        >
          <Volume2 className="w-3.5 h-3.5 text-[var(--accent)]" />
          听读音
        </button>
      </div>

      {/* Meaning + IPA header */}
      <div className="text-center space-y-1">
        <div className="text-[16px] font-medium text-[var(--ink)]">{zh}</div>
        <div className="text-[13px] text-[var(--ink-muted)]">{ipa} · {boxes.length} 个音盒</div>
      </div>

      {/* STAGE A: Sound-Box Tile Assembly */}
      {stage === 'tiles' && (
        <div className="space-y-5">
          {/* Empty / filled sound boxes */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {boxes.map((box, idx) => {
              const filled = picked[idx]
              const isCurrent = idx === picked.length
              return (
                <div
                  key={idx}
                  className={`min-w-[54px] h-[62px] px-3 rounded-xl border flex flex-col items-center justify-center transition-all ${
                    filled
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : isCurrent
                        ? 'border-[var(--warm)] bg-[var(--warm-soft)]/50 text-[var(--warm)] ring-2 ring-[var(--warm)]/25'
                        : 'border-dashed border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink-faint)]'
                  }`}
                >
                  <span className="font-serif-en text-[22px] font-semibold leading-none">
                    {filled ? filled.text : '?'}
                  </span>
                  <span className="mt-1.5 text-[11px] opacity-80 leading-none">{box.ipa}</span>
                </div>
              )
            })}
          </div>

          {tileError && picked.length < boxes.length && (
            <p className="text-center text-[12px] text-[var(--warm)]">
              提示：第 {picked.length + 1} 格发 {boxes[picked.length].ipa} — {boxes[picked.length].hint}
            </p>
          )}

          {/* Shuffled grapheme tiles */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {tilePool.map((tile) => {
              const used = picked.some((p) => p.id === tile.id)
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={used}
                  onClick={() => handlePickTile(tile)}
                  className={`min-w-[52px] h-12 px-4 rounded-xl border font-serif-en text-[20px] font-medium transition-all active:scale-95 ${
                    used
                      ? 'opacity-25 border-[var(--border)] bg-[var(--card-soft)] text-[var(--ink-faint)]'
                      : 'border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)] shadow-sm hover:border-[var(--accent)]'
                  }`}
                >
                  {tile.text}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* STAGE B: Audio-Only Blind Spell + Box-by-Box Diff */}
      {stage === 'blind' && (
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2">
            {boxes.map((box, idx) => (
              <div
                key={idx}
                className="min-w-[44px] px-2.5 py-2 rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--card-soft)] text-center"
              >
                <div className="text-[11px] text-[var(--ink-muted)]">{box.ipa}</div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={typed}
              onChange={(e) => {
                setTyped(e.target.value)
                if (checks) setChecks(null)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && typed.trim()) handleCheckBlind()
              }}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="听音输入完整拼写…"
              className="flex-1 h-12 px-4 rounded-xl bg-[var(--card)] border border-[var(--border-strong)] text-[18px] font-serif-en text-[var(--ink)] placeholder:text-[var(--ink-faint)] placeholder:font-sans placeholder:text-[14px] focus:outline-none focus:border-[var(--accent)]"
            />
            <button
              type="button"
              disabled={!typed.trim()}
              onClick={handleCheckBlind}
              className="h-12 px-5 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[14px] font-medium disabled:opacity-35 active:scale-95 transition-transform"
            >
              核对
            </button>
          </div>

          {/* Box-by-box orthographic error feedback */}
          {checks && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {checks.map((c) => (
                  <div
                    key={c.index}
                    className={`px-3 py-2 rounded-xl border text-center min-w-[50px] ${
                      c.ok
                        ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--danger)]/45 bg-[var(--danger-soft)] text-[var(--danger)]'
                    }`}
                  >
                    <div className="font-serif-en text-[18px] font-semibold leading-none">
                      {c.ok ? c.expected : c.actual}
                    </div>
                    <div className="mt-1 text-[10px] leading-none">
                      {c.ok ? '准确' : `应为 ${c.expected}`}
                    </div>
                  </div>
                ))}
              </div>
              {checks.find((c) => !c.ok) && (
                <p className="text-center text-[12px] text-[var(--ink-muted)]">
                  卡在「{checks.find((c) => !c.ok)!.expected}」音盒：{checks.find((c) => !c.ok)!.hint}
                </p>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setShowPeek((v) => !v)}
              className="text-[12px] text-[var(--ink-muted)] underline underline-offset-4"
            >
              {showPeek ? `拼写：${word}` : '瞄一眼音盒'}
            </button>
            <button
              type="button"
              onClick={() => {
                setStage('done')
                onMastered?.()
              }}
              className="inline-flex items-center gap-1 text-[12px] text-[var(--ink-faint)]"
            >
              先跳过
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* STAGE DONE */}
      {stage === 'done' && (
        <div className="soft-surface p-4 text-center space-y-2.5">
          <div className="inline-flex items-center gap-1.5 text-[var(--accent)] text-[13px] font-medium">
            <Check className="w-4 h-4" />
            音盒拼写已锁定
          </div>
          <div className="font-serif-en text-[28px] font-semibold text-[var(--ink)]">{word}</div>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 text-[12px] text-[var(--ink-muted)] pt-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            再练一次
          </button>
        </div>
      )}
    </div>
  )
}
