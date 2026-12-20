import type { SceneArtId } from '../types'

interface SceneArtProps {
  scene: SceneArtId
  className?: string
}

// Bespoke minimalist editorial ink-line Dual-Coding illustrations
// Adapts automatically to Paper, Sage, and Night themes via CSS tokens
export function SceneArt({ scene, className = 'w-full h-36' }: SceneArtProps) {
  return (
    <svg
      viewBox="0 0 320 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {scene === 'morning-cat' && (
        <>
          <circle cx="246" cy="36" r="22" fill="var(--warm-soft)" stroke="var(--warm)" strokeWidth="1.4" />
          <path d="M246 8v6M246 58v6M218 36h6M268 36h6M226 16l4 4M262 52l4 4" stroke="var(--warm)" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="28" y1="102" x2="292" y2="102" stroke="var(--border-strong)" strokeWidth="1.2" />
          {/* Window sill light beam */}
          <path d="M210 56L138 102H214L254 64" fill="var(--warm-soft)" opacity="0.45" />
          {/* Minimal sleeping cat silhouette */}
          <path d="M104 102c0-18 14-30 32-30 14 0 24 8 28 18 4-2 10-3 15 0 5 3 7 12-4 12H104Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M112 78l-3-11 10 5M128 73l6-9 3 10" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M118 85c2 2 4 2 6 0M130 85c2 2 4 2 6 0" stroke="var(--accent)" strokeWidth="1.3" strokeLinecap="round" />
          {/* Folded map on table */}
          <path d="M46 102l10-16 14 5 12-12 10 23H46Z" stroke="var(--ink-muted)" strokeWidth="1.3" strokeLinejoin="round" />
        </>
      )}

      {scene === 'lamp-home' && (
        <>
          <line x1="36" y1="106" x2="284" y2="106" stroke="var(--border-strong)" strokeWidth="1.2" />
          {/* Minimal house outline */}
          <path d="M98 106V60l62-36 62 36v46" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Warm glowing window */}
          <rect x="142" y="64" width="36" height="42" rx="3" fill="var(--warm-soft)" stroke="var(--warm)" strokeWidth="1.4" />
          <line x1="160" y1="64" x2="160" y2="106" stroke="var(--warm)" strokeWidth="1.2" />
          <line x1="142" y1="84" x2="178" y2="84" stroke="var(--warm)" strokeWidth="1.2" />
          {/* Winding home path */}
          <path d="M160 106c-4 8-22 10-36 16" stroke="var(--ink-faint)" strokeWidth="1.2" strokeDasharray="3 3" />
          {/* Hanging evening moon */}
          <path d="M254 28a14 14 0 1 0 14 18 11 11 0 1 1-14-18Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.4" />
        </>
      )}

      {scene === 'star-night' && (
        <>
          <rect x="44" y="18" width="232" height="92" rx="12" fill="var(--accent-soft)" opacity="0.35" stroke="var(--border-strong)" strokeWidth="1.2" />
          {/* Bright four-point star */}
          <path d="M160 32l4 15 15 4-15 4-4 15-4-15-15-4 15-4 4-15Z" fill="var(--warm-soft)" stroke="var(--warm)" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Rays of light */}
          <path d="M160 76L108 110M160 76L212 110M160 76v34" stroke="var(--warm)" strokeWidth="1.1" strokeDasharray="3 4" opacity="0.7" />
          {/* Small distant stars */}
          <circle cx="88" cy="42" r="2.2" fill="var(--accent)" />
          <circle cx="228" cy="46" r="2.2" fill="var(--accent)" />
          <circle cx="116" cy="64" r="1.6" fill="var(--ink-faint)" />
          <circle cx="204" cy="34" r="1.6" fill="var(--ink-faint)" />
          {/* Horizon */}
          <path d="M44 96c36-10 74-6 116 0s80 8 116-4" stroke="var(--accent)" strokeWidth="1.4" />
        </>
      )}

      {scene === 'forest-path' && (
        <>
          <path d="M28 104c48-24 92-26 132-8s86 12 132-16" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" />
          {/* Three layered minimalist pines */}
          <path d="M92 86l16-42 16 42H92Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.4" strokeLinejoin="round" />
          <line x1="108" y1="86" x2="108" y2="98" stroke="var(--accent)" strokeWidth="1.4" />
          <path d="M196 92l20-54 20 54h-40Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.4" strokeLinejoin="round" />
          <line x1="216" y1="92" x2="216" y2="104" stroke="var(--accent)" strokeWidth="1.4" />
          {/* Sun / quiet moment circle */}
          <circle cx="160" cy="38" r="14" fill="var(--warm-soft)" stroke="var(--warm)" strokeWidth="1.4" />
        </>
      )}

      {scene === 'cup-rain' && (
        <>
          {/* Rain lines */}
          <path d="M62 18l-8 22M94 22l-8 22M234 18l-8 22M262 24l-8 22" stroke="var(--ink-faint)" strokeWidth="1.2" strokeLinecap="round" />
          {/* Warm cup */}
          <path d="M124 62h64v26a22 22 0 0 1-22 22h-20a22 22 0 0 1-22-22V62Z" fill="var(--warm-soft)" stroke="var(--warm)" strokeWidth="1.5" />
          <path d="M188 70h11a10 10 0 0 1 0 20h-11" stroke="var(--warm)" strokeWidth="1.5" />
          {/* Gentle steam */}
          <path d="M144 52c-3-8 4-12 1-20M162 52c-3-8 4-12 1-20" stroke="var(--accent)" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="88" y1="110" x2="232" y2="110" stroke="var(--border-strong)" strokeWidth="1.3" />
        </>
      )}

      {scene === 'prism-root' && (
        <>
          {/* Light beam entering prism & branching into 3 family words */}
          <line x1="32" y1="68" x2="118" y2="68" stroke="var(--warm)" strokeWidth="2" />
          <path d="M118 96l38-64 38 64h-76Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M174 58l92-24M182 68l88 0M176 78l90 24" stroke="var(--warm)" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="272" cy="34" r="4" fill="var(--accent)" />
          <circle cx="276" cy="68" r="4" fill="var(--warm)" />
          <circle cx="272" cy="102" r="4" fill="var(--accent)" />
        </>
      )}

      {scene === 'camera-order' && (
        <>
          {/* Focus lens (Subject + Verb close-up -> Zoom out background) */}
          <rect x="40" y="28" width="96" height="72" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.6" />
          <circle cx="88" cy="64" r="16" stroke="var(--accent)" strokeWidth="1.5" />
          <circle cx="88" cy="64" r="5" fill="var(--warm)" />
          {/* Expanding frames */}
          <path d="M150 64h26M168 56l8 8-8 8" stroke="var(--warm)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="190" y="22" width="90" height="84" rx="10" stroke="var(--border-strong)" strokeWidth="1.4" strokeDasharray="4 4" />
          <line x1="208" y1="50" x2="262" y2="50" stroke="var(--ink-muted)" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="208" y1="68" x2="250" y2="68" stroke="var(--ink-faint)" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="208" y1="86" x2="238" y2="86" stroke="var(--ink-faint)" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}

      {scene === 'bridge-space' && (
        <>
          {/* Timeline / spatial bridge */}
          <line x1="34" y1="92" x2="286" y2="92" stroke="var(--border-strong)" strokeWidth="1.4" />
          <path d="M74 92c28-56 144-56 172 0" fill="var(--accent-soft)" opacity="0.45" stroke="var(--accent)" strokeWidth="1.6" />
          <circle cx="74" cy="92" r="5" fill="var(--ink-muted)" />
          <circle cx="160" cy="44" r="6" fill="var(--warm-soft)" stroke="var(--warm)" strokeWidth="1.6" />
          <circle cx="246" cy="92" r="6" fill="var(--accent)" />
        </>
      )}

      {scene === 'sound-wave' && (
        <>
          {/* Stress-timed rhythm wave: soft-STRONG-soft-STRONG */}
          <path d="M28 68c14 0 18-12 28-12s14 24 26 24 18-52 34-52 20 68 34 68 18-24 28-24 18-42 32-42 18 58 32 58 18-20 28-20h22" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="116" cy="28" r="4.5" fill="var(--warm)" />
          <circle cx="210" cy="30" r="4.5" fill="var(--warm)" />
        </>
      )}

      {scene === 'river-prose' && (
        <>
          {/* Long flowing line + short punchy line = native prose breath */}
          <path d="M36 42c48-16 96 16 144 0s68-10 104 6" stroke="var(--accent)" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M36 70c44-10 88 12 132 0s62-8 92 4" stroke="var(--ink-faint)" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="112" y1="98" x2="208" y2="98" stroke="var(--warm)" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}

      {scene === 'arrow-essay' && (
        <>
          {/* Straight arrow English essay logic */}
          <line x1="48" y1="64" x2="262" y2="64" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M248 50l16 14-16 14" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="88" cy="64" r="9" fill="var(--warm-soft)" stroke="var(--warm)" strokeWidth="1.5" />
          <circle cx="164" cy="64" r="9" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" />
          <circle cx="232" cy="64" r="6" fill="var(--accent)" />
        </>
      )}

      {scene === 'moon-haiku' && (
        <>
          {/* Crescent moon + 3 poetic lines (5 - 7 - 5) */}
          <path d="M84 32a26 26 0 1 0 24 38 20 20 0 1 1-24-38Z" fill="var(--warm-soft)" stroke="var(--warm)" strokeWidth="1.5" />
          <line x1="146" y1="44" x2="226" y2="44" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="146" y1="64" x2="264" y2="64" stroke="var(--accent)" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="146" y1="84" x2="226" y2="84" stroke="var(--warm)" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
