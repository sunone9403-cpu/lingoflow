import { useState } from 'react'
import { Volume2, Check, RotateCcw } from 'lucide-react'
import type { UserSettings } from '../types'
import { playGentleChime, speakText } from '../utils/audio'

export type ConceptLabId =
  | 'voicing-mouth'
  | 'magic-e-door'
  | 'soundbox-history'
  | 'syllable-scissors'
  | 'sentence-circuit'
  | 'tense-distance'
  | 'sentence-onion'

interface LabProps {
  labId: ConceptLabId
  settings: UserSettings
}

export function InteractiveConceptLab({ labId, settings }: LabProps) {
  switch (labId) {
    case 'voicing-mouth':
      return <VoicingMouthLab settings={settings} />
    case 'magic-e-door':
      return <MagicEDoorLab settings={settings} />
    case 'soundbox-history':
      return <SoundBoxHistoryLab settings={settings} />
    case 'syllable-scissors':
      return <SyllableScissorLab settings={settings} />
    case 'sentence-circuit':
      return <SentenceCircuitLab settings={settings} />
    case 'tense-distance':
      return <TenseDistanceLab settings={settings} />
    case 'sentence-onion':
      return <SentenceOnionLab settings={settings} />
  }
}

// ============================================================
// LAB 1: 口腔发声与清浊声带实验室（第 0、1 课）
// ============================================================
const VOICING_PAIRS = [
  {
    id: 'fv',
    unvoiced: { sym: '/f/', word: 'fan', zh: '风扇' },
    voiced: { sym: '/v/', word: 'van', zh: '厢货车' },
    action: '上排牙齿轻轻搭在下嘴唇内侧',
    cnTrap: '中国人常把 v 读成 w（圆唇不碰牙）——现在亲手让上牙轻碰下唇再震动声带！',
    contactType: 'lip-teeth' as const,
  },
  {
    id: 'th',
    unvoiced: { sym: '/θ/', word: 'think', zh: '思考' },
    voiced: { sym: '/ð/', word: 'this', zh: '这个' },
    action: '舌尖轻轻伸出上下牙齿之间 2 毫米吹气',
    cnTrap: '绝不能缩回牙后面读成 s/z（否则 think 变成 sink 沉没）！',
    contactType: 'tongue-teeth' as const,
  },
  {
    id: 'pb',
    unvoiced: { sym: '/p/', word: 'pat', zh: '轻拍' },
    voiced: { sym: '/b/', word: 'bat', zh: '球棒' },
    action: '双唇抿紧蓄气，然后猛地爆破放开',
    cnTrap: '嘴唇动作 100% 一样，唯一差别是捂住耳朵时喉咙震不震动！',
    contactType: 'lips' as const,
  },
  {
    id: 'sz',
    unvoiced: { sym: '/s/', word: 'sip', zh: '小口抿' },
    voiced: { sym: '/z/', word: 'zip', zh: '拉链' },
    action: '上下齿微合，舌尖贴近齿背送细气流',
    cnTrap: '先发清音 /s/（只送气流，声带静止），口型不动开启声带震动即变浊音 /z/（点下方按钮直接听原声对比）！',
    contactType: 'teeth' as const,
  },
]

function VoicingMouthLab({ settings }: { settings: UserSettings }) {
  const [pairIdx, setPairIdx] = useState(0)
  const [voiced, setVoiced] = useState(false)

  const pair = VOICING_PAIRS[pairIdx]
  const cur = voiced ? pair.voiced : pair.unvoiced

  const triggerSpeak = (word: string, isVoiced: boolean) => {
    setVoiced(isVoiced)
    speakText(word, { rate: 0.78, accent: settings.accent, voiceURI: settings.voiceURI })
  }

  return (
    <div className="card-surface p-4 space-y-4">
      <div className="space-y-1">
        <div className="text-[11px] font-semibold text-[var(--warm)]">动手实验 · 口腔与声带开关</div>
        <p className="text-[12.5px] text-[var(--ink-muted)]">
          先选一组音，再反复拨动下方「清音 / 浊音开关」，同时把手捂住双耳跟着念，亲身感受「口型完全不变、只开关声带引擎」：
        </p>
      </div>

      {/* Pair chips */}
      <div className="grid grid-cols-4 gap-1.5">
        {VOICING_PAIRS.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setPairIdx(idx)
              setVoiced(false)
              speakText(p.unvoiced.word, { rate: 0.78, accent: settings.accent, voiceURI: settings.voiceURI })
            }}
            className={`py-2 rounded-xl text-[12.5px] font-semibold ${
              pairIdx === idx
                ? 'bg-[var(--ink)] text-[var(--bg)]'
                : 'bg-[var(--card-soft)] text-[var(--ink-muted)]'
            }`}
          >
            {p.unvoiced.sym} {p.voiced.sym}
          </button>
        ))}
      </div>

      {/* Visual Vocal Tract & Cord Vibration SVG */}
      <div className="soft-surface p-3 space-y-2">
        <svg viewBox="0 0 300 112" className="w-full h-28" aria-hidden="true">
          {/* Throat tube */}
          <rect x="26" y="24" width="76" height="64" rx="14" fill="var(--card)" stroke="var(--border-strong)" strokeWidth="1.3" />
          <text x="64" y="42" textAnchor="middle" fill="var(--ink-muted)" fontSize="10">声带引擎</text>
          {voiced ? (
            <>
              <path d="M38 66 q6-12 12 0 t12 0 t12 0 t12 0" stroke="var(--warm)" strokeWidth="2.2" fill="none" />
              <text x="64" y="82" textAnchor="middle" fill="var(--warm)" fontSize="10" fontWeight="600">声带震动开启</text>
            </>
          ) : (
            <>
              <line x1="38" y1="66" x2="90" y2="66" stroke="var(--ink-faint)" strokeWidth="1.5" strokeDasharray="4 3" />
              <text x="64" y="82" textAnchor="middle" fill="var(--ink-faint)" fontSize="10">静止 · 只过气流</text>
            </>
          )}

          {/* Airflow arrow */}
          <line x1="108" y1="56" x2="146" y2="56" stroke={voiced ? 'var(--warm)' : 'var(--accent)'} strokeWidth="2" />
          <path d="M140 50 l8 6 -8 6" stroke={voiced ? 'var(--warm)' : 'var(--accent)'} strokeWidth="2" fill="none" />

          {/* Mouth contact zone */}
          <rect x="154" y="18" width="126" height="76" rx="14" fill="var(--card)" stroke="var(--accent)" strokeWidth="1.3" />
          <text x="217" y="38" textAnchor="middle" fill="var(--accent)" fontSize="10.5" fontWeight="600">
            发声接触点（固定不变）
          </text>
          {pair.contactType === 'lip-teeth' && (
            <>
              <rect x="192" y="46" width="16" height="14" rx="2" fill="var(--accent-soft)" stroke="var(--accent)" />
              <path d="M180 68 q37 -12 74 0" stroke="var(--warm)" strokeWidth="3" fill="none" strokeLinecap="round" />
              <text x="217" y="84" textAnchor="middle" fill="var(--ink-muted)" fontSize="10">上牙轻咬下唇</text>
            </>
          )}
          {pair.contactType === 'tongue-teeth' && (
            <>
              <rect x="198" y="45" width="14" height="10" rx="2" fill="var(--accent-soft)" stroke="var(--accent)" />
              <rect x="198" y="65" width="14" height="10" rx="2" fill="var(--accent-soft)" stroke="var(--accent)" />
              <line x1="176" y1="60" x2="238" y2="60" stroke="var(--warm)" strokeWidth="4" strokeLinecap="round" />
              <text x="217" y="87" textAnchor="middle" fill="var(--ink-muted)" fontSize="10">舌尖夹在齿间吹气</text>
            </>
          )}
          {pair.contactType === 'lips' && (
            <>
              <path d="M185 55 q32 8 64 0" stroke="var(--warm)" strokeWidth="3" fill="none" strokeLinecap="round" />
              <path d="M185 65 q32 -8 64 0" stroke="var(--warm)" strokeWidth="3" fill="none" strokeLinecap="round" />
              <text x="217" y="85" textAnchor="middle" fill="var(--ink-muted)" fontSize="10">双唇紧闭后爆破</text>
            </>
          )}
          {pair.contactType === 'teeth' && (
            <>
              <rect x="188" y="48" width="58" height="8" rx="3" fill="var(--accent-soft)" stroke="var(--accent)" />
              <rect x="188" y="60" width="58" height="8" rx="3" fill="var(--accent-soft)" stroke="var(--accent)" />
              <text x="217" y="84" textAnchor="middle" fill="var(--ink-muted)" fontSize="10">齿缝集中送细气</text>
            </>
          )}
        </svg>
        <div className="text-[12px] text-[var(--ink)] text-center font-medium">{pair.action}</div>
        <div className="text-[11.5px] text-[var(--warm)] text-center">{pair.cnTrap}</div>
      </div>

      {/* Interactive Toggle Switch */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => triggerSpeak(pair.unvoiced.word, false)}
          className={`p-3 rounded-xl border text-center active:scale-95 transition-all ${
            !voiced
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink-muted)]'
          }`}
        >
          <div className="text-[11px]">关声带（清辅音）</div>
          <div className="font-serif-en text-[22px] font-semibold mt-0.5">
            {pair.unvoiced.word} <span className="font-sans text-[13px]">{pair.unvoiced.sym}</span>
          </div>
          <div className="text-[11px] opacity-80">{pair.unvoiced.zh}</div>
        </button>

        <button
          type="button"
          onClick={() => triggerSpeak(pair.voiced.word, true)}
          className={`p-3 rounded-xl border text-center active:scale-95 transition-all ${
            voiced
              ? 'border-[var(--warm)] bg-[var(--warm-soft)] text-[var(--warm)]'
              : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink-muted)]'
          }`}
        >
          <div className="text-[11px]">开声带（浊辅音震动）</div>
          <div className="font-serif-en text-[22px] font-semibold mt-0.5">
            {pair.voiced.word} <span className="font-sans text-[13px]">{pair.voiced.sym}</span>
          </div>
          <div className="text-[11px] opacity-80">{pair.voiced.zh}</div>
        </button>
      </div>

      <button
        type="button"
        onClick={() =>
          speakText(`${pair.unvoiced.word}. ${pair.voiced.word}`, {
            rate: 0.72,
            accent: settings.accent,
            voiceURI: settings.voiceURI,
          })
        }
        className="w-full h-10 rounded-xl bg-[var(--card-soft)] text-[var(--ink)] text-[13px] font-medium inline-flex items-center justify-center gap-1.5"
      >
        <Volume2 className="w-4 h-4 text-[var(--accent)]" />
        连续对比听：{pair.unvoiced.word} → {pair.voiced.word}（当前：{cur.sym}）
      </button>
    </div>
  )
}

// ============================================================
// LAB 2: 开闭音节「推门拉长」动画实验室（第 2 课）
// ============================================================
const DOOR_PAIRS = [
  { closed: 'cap', open: 'cape', v: 'a', cIpa: '/æ/', oIpa: '/eɪ/', cZh: '鸭舌帽', oZh: '披风' },
  { closed: 'bit', open: 'bite', v: 'i', cIpa: '/ɪ/', oIpa: '/aɪ/', cZh: '一点儿', oZh: '咬' },
  { closed: 'hop', open: 'hope', v: 'o', cIpa: '/ɑː/', oIpa: '/oʊ/', cZh: '单脚跳', oZh: '希望' },
  { closed: 'not', open: 'note', v: 'o', cIpa: '/ɑː/', oIpa: '/oʊ/', cZh: '不', oZh: '笔记' },
  { closed: 'pin', open: 'pine', v: 'i', cIpa: '/ɪ/', oIpa: '/aɪ/', cZh: '大头针', oZh: '松树' },
  { closed: 'cut', open: 'cute', v: 'u', cIpa: '/ʌ/', oIpa: '/juː/', cZh: '切开', oZh: '可爱' },
]

function MagicEDoorLab({ settings }: { settings: UserSettings }) {
  const [idx, setIdx] = useState(0)
  const [doorOpen, setDoorOpen] = useState(false)

  const item = DOOR_PAIRS[idx]
  const letters = item.closed.split('')

  const toggleDoor = (nextOpen: boolean) => {
    setDoorOpen(nextOpen)
    playGentleChime('tap', settings.chimeEnabled)
    speakText(nextOpen ? item.open : item.closed, {
      rate: 0.78,
      accent: settings.accent,
      voiceURI: settings.voiceURI,
    })
  }

  return (
    <div className="card-surface p-4 space-y-4">
      <div className="space-y-1">
        <div className="text-[11px] font-semibold text-[var(--warm)]">动手实验 · 推开「哑音 e」门把手</div>
        <p className="text-[12.5px] text-[var(--ink-muted)]">
          亲手反复开关末尾的「哑音 e」，亲眼看、亲耳听中间元音如何从「关门短音」一秒拉长成「字母本名」：
        </p>
      </div>

      {/* Pair selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {DOOR_PAIRS.map((p, i) => (
          <button
            key={p.closed}
            type="button"
            onClick={() => {
              setIdx(i)
              setDoorOpen(false)
              speakText(p.closed, { rate: 0.78, accent: settings.accent, voiceURI: settings.voiceURI })
            }}
            className={`px-3 py-1 rounded-full text-[12.5px] font-serif-en shrink-0 ${
              idx === i ? 'bg-[var(--ink)] text-[var(--bg)]' : 'bg-[var(--card-soft)] text-[var(--ink-muted)]'
            }`}
          >
            {p.closed} ↔ {p.open}
          </button>
        ))}
      </div>

      {/* Interactive Animated Word Stage */}
      <div className="soft-surface p-5 text-center space-y-4">
        <div className="relative flex items-center justify-center gap-2 pt-3">
          {doorOpen && (
            <svg
              viewBox="0 0 180 28"
              className="absolute -top-3 left-1/2 -translate-x-1/2 w-44 h-7"
              aria-hidden="true"
            >
              <path
                d="M150 24 Q90 -6 46 24"
                fill="none"
                stroke="var(--warm)"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              <path d="M51 17 l-6 7 9 -1" fill="none" stroke="var(--warm)" strokeWidth="2" />
            </svg>
          )}

          {letters.map((ch, i) => {
            const isVowel = i === 1
            return (
              <div
                key={i}
                className={`w-13 h-15 rounded-xl border flex flex-col items-center justify-center transition-all ${
                  isVowel
                    ? doorOpen
                      ? 'border-[var(--warm)] bg-[var(--warm-soft)] text-[var(--warm)] scale-105'
                      : 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink)]'
                }`}
              >
                <span className="font-serif-en text-[26px] font-semibold leading-none">{ch}</span>
                {isVowel && (
                  <span className="text-[11px] font-semibold mt-1">{doorOpen ? item.oIpa : item.cIpa}</span>
                )}
              </div>
            )
          })}

          {/* The Door Slot: Silent E */}
          <button
            type="button"
            onClick={() => toggleDoor(!doorOpen)}
            className={`w-13 h-15 rounded-xl border flex flex-col items-center justify-center transition-all active:scale-95 ${
              doorOpen
                ? 'border-dashed border-[var(--warm)] bg-[var(--card)] text-[var(--warm)]'
                : 'border-dashed border-[var(--border-strong)] bg-transparent text-[var(--ink-faint)]'
            }`}
          >
            <span className="font-serif-en text-[24px] font-semibold leading-none">
              {doorOpen ? 'e' : '+e'}
            </span>
            <span className="text-[10px] mt-1">{doorOpen ? '哑音开门' : '点我加e'}</span>
          </button>
        </div>

        <div className="space-y-1">
          <div className="text-[15px] font-semibold text-[var(--ink)]">
            {doorOpen ? `${item.open}（${item.oZh}）` : `${item.closed}（${item.cZh}）`}
          </div>
          <p className="text-[12.5px] text-[var(--ink-muted)]">
            {doorOpen
              ? `末尾 e 不发音，但帮中间的 ${item.v} 推开了门 → 读字母本名 ${item.oIpa}！`
              : `末尾被辅音「${letters[2]}」关死了门 → 中间的 ${item.v} 被憋短，读短音 ${item.cIpa}！`}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => toggleDoor(!doorOpen)}
        className="w-full h-11 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[14px] font-medium active:scale-[0.98] transition-transform"
      >
        {doorOpen ? `撤掉尾 e，关门听短音（${item.closed}）` : `加上哑音 e，开门拉长听（${item.open}）`}
      </button>
    </div>
  )
}

// ============================================================
// LAB 3: 600 年历史时光机 + 保安字母拦截实验（第 3 课）
// ============================================================
function SoundBoxHistoryLab({ settings }: { settings: UserSettings }) {
  const [era, setEra] = useState<0 | 1 | 2>(0)
  const [hasGuard, setHasGuard] = useState(false)

  const eras = [
    {
      year: '1350 年 · 中古英语',
      spelling: 'licht',
      sound: '/lɪxt/（gh 真的像清嗓子发喉音！）',
      desc: '当时 gh 并不是摆设，全英国人都真的发出喉擦音 /x/，所以字母拼写忠实记录了它。',
    },
    {
      year: '1550 年 · 元音大推移',
      spelling: 'light',
      sound: 'gh 嘴懒脱落 → 把前面的 i 补偿拉长！',
      desc: '人们嫌发喉音太累直接省掉了，但为了填补省出的时间，元音 i 顺势拉长成了双元音 /aɪ/。',
    },
    {
      year: '今天 · 印刷术化石',
      spelling: '[ l ] [ igh ] [ t ]',
      sound: '/laɪt/（5 个字母，只有 3 个声音！）',
      desc: '印刷厂早把拼写定死了没法改，所以今天我们把 igh 锁进同一个音盒，一举记下 light / night / bright / flight！',
    },
  ]

  return (
    <div className="space-y-4">
      {/* Part 1: Time Machine */}
      <div className="card-surface p-4 space-y-3">
        <div className="text-[11px] font-semibold text-[var(--warm)]">实验 A · 时光倒流 600 年：看清 gh 的来历</div>
        <div className="grid grid-cols-3 gap-1.5">
          {eras.map((e, i) => (
            <button
              key={e.year}
              type="button"
              onClick={() => {
                setEra(i as 0 | 1 | 2)
                if (i === 2) speakText('light, night, bright', { rate: 0.8, accent: settings.accent, voiceURI: settings.voiceURI })
              }}
              className={`py-2 px-1 rounded-xl text-[11.5px] font-medium ${
                era === i ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--card-soft)] text-[var(--ink-muted)]'
              }`}
            >
              {e.year.split('·')[0]}
            </button>
          ))}
        </div>
        <div className="soft-surface p-3.5 text-center space-y-1.5">
          <div className="text-[11px] text-[var(--warm)] font-medium">{eras[era].year}</div>
          <div className="font-serif-en text-[28px] font-semibold text-[var(--ink)]">{eras[era].spelling}</div>
          <div className="text-[12.5px] font-semibold text-[var(--accent)]">{eras[era].sound}</div>
          <p className="text-[12px] text-[var(--ink-muted)] leading-relaxed">{eras[era].desc}</p>
        </div>
      </div>

      {/* Part 2: Guard Letter Simulator */}
      <div className="card-surface p-4 space-y-3">
        <div className="text-[11px] font-semibold text-[var(--accent)]">实验 B · 保安字母实验：为什么 bridge 要塞个 d？</div>
        <div className="soft-surface p-4 text-center space-y-2">
          <div className="font-serif-en text-[30px] font-semibold">
            {hasGuard ? (
              <span>
                br<span className="text-[var(--accent)]">i</span>
                <span className="px-1.5 mx-0.5 rounded bg-[var(--warm-soft)] text-[var(--warm)]">d</span>ge
              </span>
            ) : (
              <span>
                br<span className="text-[var(--danger)]">i</span>ge
              </span>
            )}
          </div>
          <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
            {hasGuard
              ? '插进保安 d！现在 i 和尾 e 之间隔了两堵墙（d + g），尾 e 够不着了 → 成功保住短音 /brɪdʒ/！'
              : '没有保安 d 时，尾 e 跨过单个 g 把 i 拉长了 → 会被误读成错词 /braɪdʒ/！点下面派保安上岗！'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const next = !hasGuard
            setHasGuard(next)
            playGentleChime(next ? 'ok' : 'tap', settings.chimeEnabled)
            if (next) speakText('bridge', { rate: 0.78, accent: settings.accent, voiceURI: settings.voiceURI })
          }}
          className="w-full h-10 rounded-xl bg-[var(--ink)] text-[var(--bg)] text-[13px] font-medium"
        >
          {hasGuard ? '撤走保安 d（看灾难现场）' : '派进保安 d（变成正确的 bridge）'}
        </button>
      </div>
    </div>
  )
}

// ============================================================
// LAB 4: 长词音节「真实切刀手术台」（第 4 课）
// ============================================================
const SCISSOR_WORDS = [
  {
    word: 'silent',
    cutIndex: 2, // si | lent
    ipa: '/ˈsaɪ.lənt/',
    zh: '寂静的',
    rule: '一辅归后开门长：i 和 e 之间只有 1 个辅音 l，归给后面 → si 开门读长音 /aɪ/！',
  },
  {
    word: 'letter',
    cutIndex: 3, // let | ter
    ipa: '/ˈlet.ər/',
    zh: '书信',
    rule: '两辅劈中关门短：中间双写 tt 从正中劈开 → let 关门压短读 /e/！',
  },
  {
    word: 'open',
    cutIndex: 1, // o | pen
    ipa: '/ˈoʊ.pən/',
    zh: '打开',
    rule: '一辅归后开门长：o 和 e 之间只有 1 个 p，归给后面 → o 敞开门读本名 /oʊ/！',
  },
  {
    word: 'dinner',
    cutIndex: 3, // din | ner
    ipa: '/ˈdɪn.ər/',
    zh: '晚餐',
    rule: '两辅劈中关门短：双写 nn 从中间劈开 → din 关门压短读 /ɪ/（区别于 diner /ˈdaɪ.nər/）！',
  },
  {
    word: 'nature',
    cutIndex: 2, // na | ture
    ipa: '/ˈneɪ.tʃər/',
    zh: '自然',
    rule: '先剥固定后缀 -ture(/tʃər/)，剩下 na 开门读字母本名 /eɪ/！',
  },
  {
    word: 'moment',
    cutIndex: 2, // mo | ment
    ipa: '/ˈmoʊ.mənt/',
    zh: '片刻',
    rule: '剥掉 -ment 且一辅 m 归后 → mo 开门读 /oʊ/，后格 ment 轻读弱化为 /mənt/！',
  },
]

function SyllableScissorLab({ settings }: { settings: UserSettings }) {
  const [idx, setIdx] = useState(0)
  const [cutPos, setCutPos] = useState<number | null>(null)

  const cur = SCISSOR_WORDS[idx]
  const isRight = cutPos === cur.cutIndex

  const handleCut = (pos: number) => {
    setCutPos(pos)
    if (pos === cur.cutIndex) {
      playGentleChime('ok', settings.chimeEnabled)
      speakText(cur.word, { rate: 0.78, accent: settings.accent, voiceURI: settings.voiceURI })
    } else {
      playGentleChime('soft-no', settings.chimeEnabled)
    }
  }

  return (
    <div className="card-surface p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-[11px] font-semibold text-[var(--warm)]">
          动手手术台 · 亲手点字母缝隙切音节（{idx + 1}/{SCISSOR_WORDS.length}）
        </div>
        <span className="text-[12px] text-[var(--ink-faint)]">{cur.zh}</span>
      </div>

      <p className="text-[12.5px] text-[var(--ink-muted)]">
        口诀：<strong>一辅归后开门长，两辅劈中关门短</strong>。点下面两个字母之间的虚线槽下刀！
      </p>

      {/* Interactive letter-gap cutter */}
      <div className="soft-surface py-5 px-2 flex items-center justify-center flex-wrap gap-0.5">
        {cur.word.split('').map((ch, i) => (
          <div key={i} className="flex items-center">
            <span
              className={`font-serif-en text-[30px] font-semibold px-1 ${
                isRight && i < cur.cutIndex ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
              }`}
            >
              {ch}
            </span>
            {i < cur.word.length - 1 && (
              <button
                type="button"
                onClick={() => handleCut(i + 1)}
                aria-label={`在 ${cur.word.slice(0, i + 1)} 和 ${cur.word.slice(i + 1)} 之间切开`}
                className={`w-6 h-11 rounded-lg flex items-center justify-center transition-all active:scale-90 ${
                  cutPos === i + 1
                    ? isRight
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-bold'
                      : 'bg-[var(--danger)] text-white font-bold'
                    : 'hover:bg-[var(--warm-soft)] text-[var(--ink-faint)]'
                }`}
              >
                {cutPos === i + 1 ? '|' : '·'}
              </button>
            )}
          </div>
        ))}
      </div>

      {cutPos !== null && (
        <div
          className={`p-3.5 rounded-xl text-[12.5px] leading-relaxed ${
            isRight
              ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
              : 'bg-[var(--danger-soft)] text-[var(--danger)]'
          }`}
        >
          {isRight ? (
            <>
              <div className="font-semibold text-[var(--accent)] mb-1">
                刀法精准！{cur.word.slice(0, cur.cutIndex)} | {cur.word.slice(cur.cutIndex)} {cur.ipa}
              </div>
              <div>{cur.rule}</div>
            </>
          ) : (
            <div>
              这里切错啦（切成了 {cur.word.slice(0, cutPos)} | {cur.word.slice(cutPos)}）。先数清两个元音中间有几个辅音：只有 1 个就放右边，有 2 个就从中间劈开！再试一刀。
            </div>
          )}
        </div>
      )}

      <div className="flex justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            setCutPos(null)
            setIdx((i) => (i + 1) % SCISSOR_WORDS.length)
          }}
          className="w-full h-10 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[13.5px] font-medium"
        >
          换下一个词继续切（{((idx + 1) % SCISSOR_WORDS.length) + 1}/{SCISSOR_WORDS.length}）
        </button>
      </div>
    </div>
  )
}

// ============================================================
// LAB 5: 英语「电路通电」句子实验室（第 6 课）
// ============================================================
const CIRCUIT_PREDS = [
  { text: 'happy', zh: '高兴的', isVerb: false, label: '形容词（灯泡）' },
  { text: 'tired', zh: '疲惫的', isVerb: false, label: '形容词（灯泡）' },
  { text: 'agree', zh: '同意', isVerb: true, label: '动词（自带电源）' },
  { text: 'understand', zh: '理解', isVerb: true, label: '动词（自带电源）' },
]

function SentenceCircuitLab({ settings }: { settings: UserSettings }) {
  const [useBe, setUseBe] = useState(true)
  const [predIdx, setPredIdx] = useState(0)

  const pred = CIRCUIT_PREDS[predIdx]
  const status: 'ok' | 'no-power' | 'short-circuit' =
    !pred.isVerb && useBe
      ? 'ok'
      : pred.isVerb && !useBe
        ? 'ok'
        : !pred.isVerb && !useBe
          ? 'no-power'
          : 'short-circuit'

  const sentence = useBe ? `I am ${pred.text}.` : `I ${pred.text}.`

  return (
    <div className="card-surface p-4 space-y-4">
      <div className="space-y-1">
        <div className="text-[11px] font-semibold text-[var(--warm)]">动手实验 · 英语「唯一电源」电路板</div>
        <p className="text-[12.5px] text-[var(--ink-muted)]">
          亲手拨动中间的 <strong className="text-[var(--ink)]">am 接线开关</strong> 并更换右边的词，亲眼看什么组合通电、什么组合熄灯或短路：
        </p>
      </div>

      {/* Live Circuit Status Box */}
      <div
        className={`p-4 rounded-2xl border text-center space-y-2 transition-all ${
          status === 'ok'
            ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
            : 'border-[var(--danger)] bg-[var(--danger-soft)]'
        }`}
      >
        <div className="text-[11.5px] font-semibold">
          {status === 'ok' && <span className="text-[var(--accent)]">绿灯通电 · 唯一真谓语正常运转！</span>}
          {status === 'no-power' && <span className="text-[var(--danger)]">断电熄灯 · 缺电源动词！</span>}
          {status === 'short-circuit' && <span className="text-[var(--danger)]">红灯短路 · 双电源动词冲突！</span>}
        </div>
        <div className="font-serif-en text-[28px] font-semibold text-[var(--ink)]">{sentence}</div>
        <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
          {status === 'ok' &&
            (pred.isVerb
              ? `「${pred.text}」本身就是实义动词（自带电源），直接接在 I 后面立刻通电，绝不加 am！`
              : `「${pred.text}」只是形容词灯泡，靠 am 接通电源，电路完美成立！`)}
          {status === 'no-power' &&
            `中文可以说「我${pred.zh}」，但英文里 ${pred.text} 是静态形容词灯泡，没有动词通电，句子发不出光！快打开 am 开关！`}
          {status === 'short-circuit' &&
            `踩到中国人头号语法坑了！${pred.text} 自己就是动词发动机，再硬塞一个 am 会双发动机短路！快关掉 am！`}
        </p>
      </div>

      {/* Controls */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => {
            const next = !useBe
            setUseBe(next)
            const nextOk = (!pred.isVerb && next) || (pred.isVerb && !next)
            playGentleChime(nextOk ? 'ok' : 'soft-no', settings.chimeEnabled)
            if (nextOk) {
              speakText(next ? `I am ${pred.text}.` : `I ${pred.text}.`, {
                rate: 0.85,
                accent: settings.accent,
                voiceURI: settings.voiceURI,
              })
            }
          }}
          className="w-full h-11 rounded-xl bg-[var(--ink)] text-[var(--bg)] text-[13.5px] font-medium"
        >
          {useBe ? '断开中间开关（去掉 am）' : '闭合中间开关（加上 am）'}
        </button>

        <div className="grid grid-cols-2 gap-2">
          {CIRCUIT_PREDS.map((p, i) => (
            <button
              key={p.text}
              type="button"
              onClick={() => setPredIdx(i)}
              className={`p-2.5 rounded-xl border text-left ${
                predIdx === i
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border)] bg-[var(--card)]'
              }`}
            >
              <div className="font-serif-en font-semibold text-[15px] text-[var(--ink)]">
                {p.text} <span className="font-sans text-[11.5px] text-[var(--ink-muted)]">{p.zh}</span>
              </div>
              <div className="text-[11px] text-[var(--warm)] mt-0.5">{p.label}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ============================================================
// LAB 6: 时态二维坐标盘 + 距离退格尺（第 7、12 课）
// ============================================================
const TENSE_GRID: Record<string, { en: string; zh: string; image: string }> = {
  'past-simple': { en: 'I wrote a letter.', zh: '我写过一封信（旧照片）', image: '过去时间封存的事实，与现在无关。' },
  'past-prog': { en: 'I was writing a letter.', zh: '那时我正在写信', image: '把镜头拉回过去那一刻，画面正在播放中。' },
  'past-perf': { en: 'I had written a letter.', zh: '在那之前我已写完信', image: '站在过去某个基准点，回头总结更早之前的结果。' },
  'pres-simple': { en: 'I write letters.', zh: '我平时写信（习惯/事实）', image: '不限某一秒，表达规律、习惯或客观真理。' },
  'pres-prog': { en: 'I am writing a letter.', zh: '我此刻正在写信', image: '此时此刻笔尖正在纸上动，还没写完。' },
  'pres-perf': { en: 'I have written a letter.', zh: '我已经写好信了（此刻结果）', image: '从过去搭桥连到现在这一秒：信此刻正放在桌上！' },
  'fut-simple': { en: 'I will write a letter.', zh: '我将要写一封信', image: '指向未来的意愿或预计会发生的事。' },
  'fut-prog': { en: 'I will be writing at 8.', zh: '八点时我正会在写信', image: '站在未来八点那一刻，动作正处于进行画面。' },
  'fut-perf': { en: 'I will have written it.', zh: '到那时我将会已写完', image: '站在未来某个截止点回头看：任务已交付完成！' },
}

function TenseDistanceLab({ settings }: { settings: UserSettings }) {
  const [timeAxis, setTimeAxis] = useState<'past' | 'pres' | 'fut'>('pres')
  const [aspectAxis, setAspectAxis] = useState<'simple' | 'prog' | 'perf'>('perf')

  const cell = TENSE_GRID[`${timeAxis}-${aspectAxis}`]

  const select = (t: 'past' | 'pres' | 'fut', a: 'simple' | 'prog' | 'perf') => {
    setTimeAxis(t)
    setAspectAxis(a)
    const next = TENSE_GRID[`${t}-${a}`]
    speakText(next.en, { rate: 0.85, accent: settings.accent, voiceURI: settings.voiceURI })
  }

  return (
    <div className="card-surface p-4 space-y-4">
      <div className="space-y-1">
        <div className="text-[11px] font-semibold text-[var(--warm)]">动手实验 · 时态二维坐标投影仪</div>
        <p className="text-[12.5px] text-[var(--ink-muted)]">
          别背 16 个表！分别点选「时间轴」和「视角轴」，看同一个动词 <span className="font-serif-en font-semibold">write</span> 如何精准变形：
        </p>
      </div>

      {/* Axis 1: Time */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-medium text-[var(--ink-faint)]">1. 选时间轴（发生在哪？）</div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'past' as const, label: '过去' },
            { id: 'pres' as const, label: '现在' },
            { id: 'fut' as const, label: '将来' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => select(t.id, aspectAxis)}
              className={`h-9 rounded-xl text-[13px] font-medium ${
                timeAxis === t.id ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--card-soft)] text-[var(--ink-muted)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Axis 2: Aspect */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-medium text-[var(--ink-faint)]">2. 选视角轴（怎么看它？）</div>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: 'simple' as const, label: '一般事实' },
            { id: 'prog' as const, label: '正在播放' },
            { id: 'perf' as const, label: '累积桥梁' },
          ].map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => select(timeAxis, a.id)}
              className={`h-9 rounded-xl text-[13px] font-medium ${
                aspectAxis === a.id ? 'bg-[var(--warm)] text-white' : 'bg-[var(--card-soft)] text-[var(--ink-muted)]'
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Projected Result */}
      <div className="soft-surface p-4 text-center space-y-1.5">
        <div className="font-serif-en text-[22px] font-semibold text-[var(--accent)]">{cell.en}</div>
        <div className="text-[14px] font-semibold text-[var(--ink)]">{cell.zh}</div>
        <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">{cell.image}</p>
      </div>
    </div>
  )
}

// ============================================================
// LAB 7: 长难句「逐层剥洋葱」手术器（第 8、9、11、13、14 课）
// ============================================================
function SentenceOnionLab({ settings }: { settings: UserSettings }) {
  const [stripPrep, setStripPrep] = useState(false)
  const [stripNonFinite, setStripNonFinite] = useState(false)
  const [stripClause, setStripClause] = useState(false)

  const allStripped = stripPrep && stripNonFinite && stripClause
  const fullText =
    'Standing beside the tall window, the quiet scholar read the old letter that had arrived from London in the autumn rain.'

  return (
    <div className="card-surface p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-[11px] font-semibold text-[var(--warm)]">动手手术 · 一层层剥出 21 词长句的唯一主干</div>
        <button
          type="button"
          onClick={() => speakText(fullText, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })}
          className="text-[var(--accent)]"
          aria-label="朗读长句"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      </div>

      {/* Live animated sentence layers */}
      <div className="soft-surface p-4 font-serif-en text-[17px] leading-relaxed">
        <span className={stripNonFinite ? 'line-through opacity-25 transition-opacity' : 'text-[var(--warm)]'}>
          Standing beside the tall window,{' '}
        </span>
        <span className="font-semibold text-[var(--accent)] bg-[var(--accent-soft)] px-1 rounded">
          the quiet scholar read the old letter
        </span>{' '}
        <span className={stripClause ? 'line-through opacity-25 transition-opacity' : 'text-[var(--ink-muted)]'}>
          that had arrived from London{' '}
        </span>
        <span className={stripPrep ? 'line-through opacity-25 transition-opacity' : 'text-[var(--ink-muted)]'}>
          in the autumn rain.
        </span>
      </div>

      {/* 3 Peel toggles */}
      <div className="space-y-2">
        {[
          {
            active: stripNonFinite,
            toggle: () => setStripNonFinite((v) => !v),
            label: '1. 剥掉开头非谓语画面（Standing... 伴随动作）',
          },
          {
            active: stripClause,
            toggle: () => setStripClause((v) => !v),
            label: '2. 剥掉后置定语便签（that had arrived... 修饰信）',
          },
          {
            active: stripPrep,
            toggle: () => setStripPrep((v) => !v),
            label: '3. 剥掉结尾介词背景包（in the autumn rain）',
          },
        ].map((btn) => (
          <button
            key={btn.label}
            type="button"
            onClick={() => {
              btn.toggle()
              playGentleChime('tap', settings.chimeEnabled)
            }}
            className={`w-full px-3.5 py-2.5 rounded-xl border text-left text-[12.5px] font-medium flex items-center justify-between ${
              btn.active
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink)]'
            }`}
          >
            <span>{btn.label}</span>
            {btn.active && <Check className="w-4 h-4 shrink-0" />}
          </button>
        ))}
      </div>

      {allStripped && (
        <div className="p-3.5 rounded-xl bg-[var(--warm-soft)] text-[12.5px] text-[var(--ink)] leading-relaxed flex items-center justify-between gap-2">
          <div>
            <strong className="text-[var(--warm)]">豁然开朗！</strong>
            21 个词剥光后，唯一钢梁只有 <strong>the quiet scholar read the old letter</strong>（学者读了那封旧信）！
          </div>
          <button
            type="button"
            onClick={() => {
              setStripPrep(false)
              setStripNonFinite(false)
              setStripClause(false)
            }}
            className="p-2 rounded-lg bg-[var(--card)] text-[var(--ink-muted)] shrink-0"
            aria-label="装回所有层级"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}
