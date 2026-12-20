import { Fragment } from 'react'
import type { AccentPref } from '../types'
import { speakText } from '../utils/audio'

// Skip pure grammar/diagram abbreviations so only real pronounceable English words are tappable
const SKIP_TOKENS = new Set([
  'SV', 'SVC', 'SVO', 'SVOO', 'SVOC', 'VCV', 'VCCV', 'CV', 'VC', 'CVC',
  'ABAB', 'AABB', 'PS', 'II', 'III', 'IV', 'TEM', 'GRE', 'CET', 'IPA', 'ABC',
  'CTRL',
])

interface ClickableTextProps {
  text: string
  accent?: AccentPref
  voiceURI?: string
  rate?: number
  className?: string
}

// Automatically turns every English word (2+ letters) inside mixed Chinese/English prose
// into a subtle tap-to-pronounce token (calls stopPropagation so it works safely inside option cards too!)
export function ClickableText({
  text,
  accent = 'en-US',
  voiceURI = '',
  rate = 0.85,
  className,
}: ClickableTextProps) {
  if (!text) return null

  // Match full English words & hyphenated compounds while skipping bound affix notations like re- / -tion / -igh-
  const parts = text.split(
    /(-?[A-Za-z]{2,}(?:-[A-Za-z]{2,})+(?:['’][A-Za-z]+)?|-?[A-Za-z]{2,}(?:['’][A-Za-z]+)?-?)/g
  )

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        const isBoundAffix = part.startsWith('-') || part.endsWith('-')
        if (idx % 2 === 1 && !isBoundAffix && !SKIP_TOKENS.has(part.toUpperCase())) {
          return (
            <span
              key={idx}
              role="button"
              tabIndex={0}
              title={`点击朗读 ${part}`}
              onClick={(e) => {
                e.stopPropagation()
                speakText(part, { rate, accent, voiceURI })
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.stopPropagation()
                  e.preventDefault()
                  speakText(part, { rate, accent, voiceURI })
                }
              }}
              className="font-serif-en underline decoration-dotted decoration-[var(--accent)]/45 underline-offset-4 cursor-pointer active:text-[var(--accent)] active:bg-[var(--accent-soft)] rounded px-0.5 transition-colors"
            >
              {part}
            </span>
          )
        }
        return <Fragment key={idx}>{part}</Fragment>
      })}
    </span>
  )
}
