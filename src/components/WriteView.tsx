import { useMemo, useState } from 'react'
import {
  Feather,
  FileText,
  BookMarked,
  Volume2,
  Save,
  Trash2,
  Sparkles,
  CheckCircle2,
  Copy,
  Check,
} from 'lucide-react'
import { ESSAY_PROMPTS, POEM_SHOWCASES, POETRY_TEMPLATES } from '../data/writingAndPoetry'
import { RICH_LEXICON_MAP } from '../data/lexiconIndex'
import { analyzeWriting } from '../utils/writingAnalyzer'
import { detectRhymeScheme, findOfflineRhymes, scanPoetryLine } from '../utils/phonicsEngine'
import { playGentleChime, speakText } from '../utils/audio'
import type { NotebookWork, UserProgress } from '../types'

type WriteSubTab = 'essay' | 'poetry' | 'showcase' | 'notebook'

interface WriteViewProps {
  cmuMap: Map<string, string> | null
  progress: UserProgress
  onSaveWork: (work: NotebookWork) => void
  onDeleteWork: (id: string) => void
}

export function WriteView({ cmuMap, progress, onSaveWork, onDeleteWork }: WriteViewProps) {
  const [subTab, setSubTab] = useState<WriteSubTab>('essay')

  // Essay Studio state
  const [promptIdx, setPromptIdx] = useState(0)
  const [essayTitle, setEssayTitle] = useState('')
  const [essayText, setEssayText] = useState('')
  const [showModel, setShowModel] = useState(false)
  const [savedToast, setSavedToast] = useState('')

  // Poetry Studio state
  const [poetryForm, setPoetryForm] = useState<'haiku' | 'quatrain' | 'iambic' | 'free'>('haiku')
  const [poemTitle, setPoemTitle] = useState('')
  const [poemText, setPoemText] = useState(POETRY_TEMPLATES[0].starter)
  const [rhymeQuery, setRhymeQuery] = useState('light')

  // Poem Showcase state
  const [showcaseIdx, setShowcaseIdx] = useState(0)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const { accent, voiceURI, speechRate, chimeEnabled } = progress.settings
  const activePrompt = ESSAY_PROMPTS[promptIdx]
  const activeTemplate = POETRY_TEMPLATES.find((t) => t.id === poetryForm) ?? POETRY_TEMPLATES[0]
  const activePoem = POEM_SHOWCASES[showcaseIdx]

  const essayReport = useMemo(() => analyzeWriting(essayText), [essayText])

  const poemScans = useMemo(() => {
    const lines = poemText.split('\n')
    const scans = lines.map((l) => scanPoetryLine(l, cmuMap))
    const scheme = detectRhymeScheme(scans)
    return scans.map((s, idx) => ({ ...s, rhymeLabel: scheme[idx] }))
  }, [poemText, cmuMap])

  const rhymeResults = useMemo(() => {
    return findOfflineRhymes(rhymeQuery, cmuMap, RICH_LEXICON_MAP, 24)
  }, [rhymeQuery, cmuMap])

  const flashSaved = (msg: string) => {
    setSavedToast(msg)
    playGentleChime('complete', chimeEnabled)
    window.setTimeout(() => setSavedToast(''), 2200)
  }

  const handleSaveEssay = () => {
    if (!essayText.trim()) return
    const now = Date.now()
    onSaveWork({
      id: `essay-${now}`,
      type: 'essay',
      title: essayTitle.trim() || activePrompt.title,
      content: essayText.trim(),
      createdAt: now,
      updatedAt: now,
    })
    flashSaved('已存入个人作品本！')
  }

  const handleSavePoem = () => {
    if (!poemText.trim()) return
    const now = Date.now()
    onSaveWork({
      id: `poem-${now}`,
      type: 'poem',
      poetryForm,
      title: poemTitle.trim() || `英文诗 · ${activeTemplate.name.split(' ')[0]}`,
      content: poemText.trim(),
      createdAt: now,
      updatedAt: now,
    })
    flashSaved('诗作已存入个人作品本！')
  }

  const grabLastWordForRhyme = () => {
    const words = poemText.toLowerCase().match(/[a-z]+/g)
    if (words && words.length > 0) {
      setRhymeQuery(words[words.length - 1])
    }
  }

  return (
    <div className="space-y-4 pb-6">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">写作与诗社</h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              从三句微日记到母语散文、英文押韵诗与格律节拍
            </p>
          </div>
          {savedToast && (
            <span
              className="text-xs font-medium px-3 py-1 rounded-full"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              {savedToast}
            </span>
          )}
        </div>

        <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl" style={{ backgroundColor: 'var(--card-soft)' }}>
          {(
            [
              ['essay', '写文章', FileText],
              ['poetry', '写诗台', Feather],
              ['showcase', '名诗赏析', Sparkles],
              ['notebook', `作品(${progress.notebook.length})`, BookMarked],
            ] as const
          ).map(([id, label]) => {
            const active = subTab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className="py-2 rounded-xl text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--card)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--ink-muted)',
                }}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {/* ================== 1. ESSAY & PROSE STUDIO ================== */}
      {subTab === 'essay' && (
        <div className="space-y-3.5">
          {/* Prompt selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {ESSAY_PROMPTS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPromptIdx(idx)
                  setShowModel(false)
                }}
                className="pill-btn shrink-0 px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: idx === promptIdx ? 'var(--accent)' : 'var(--card)',
                  color: idx === promptIdx ? 'var(--accent-ink)' : 'var(--ink-muted)',
                  border: `1px solid ${idx === promptIdx ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                {p.level} · {p.title.split('：')[0]}
              </button>
            ))}
          </div>

          {/* Prompt Guidance Card */}
          <div className="card-surface p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">{activePrompt.title}</h2>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {activePrompt.promptZh}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModel((v) => !v)}
                className="pill-btn shrink-0 px-2.5 py-1.5 rounded-full text-xs font-medium"
                style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
              >
                {showModel ? '隐藏范文' : '看母语范文'}
              </button>
            </div>

            {/* Clickable structure starters */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium" style={{ color: 'var(--ink-muted)' }}>
                点击结构起手式直接填入草稿：
              </p>
              <div className="space-y-1.5">
                {activePrompt.structure.map((st) => (
                  <button
                    key={st.label}
                    type="button"
                    onClick={() =>
                      setEssayText((prev) =>
                        prev.trim() ? `${prev.trim()} ${st.starter.replace(/\.\.\./g, '')}` : st.starter.replace(/\.\.\./g, '')
                      )
                    }
                    className="pill-btn soft-surface w-full p-2.5 text-left flex items-start gap-2.5"
                  >
                    <span
                      className="shrink-0 w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center mt-0.5"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      {st.step}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold">
                        {st.label}{' '}
                        <span className="font-serif-en font-normal" style={{ color: 'var(--accent)' }}>
                          {st.starter}
                        </span>
                      </div>
                      <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        {st.tip}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {showModel && (
              <div className="soft-surface p-3.5 space-y-2 border-l-4" style={{ borderLeftColor: 'var(--warm)' }}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold" style={{ color: 'var(--warm)' }}>
                    母语示范段落
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(activePrompt.modelText, { rate: speechRate, accent, voiceURI })}
                    className="pill-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    <Volume2 className="w-3.5 h-3.5" /> 朗读范文
                  </button>
                </div>
                <p className="font-serif-en text-sm leading-relaxed">{activePrompt.modelText}</p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {activePrompt.modelZh}
                </p>
                <div className="space-y-1 pt-1">
                  {activePrompt.nativeUpgrades.map((u, idx) => (
                    <p key={idx} className="text-[11px]" style={{ color: 'var(--accent)' }}>
                      升级：{u.basic} → <strong>{u.native}</strong>（{u.why}）
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Editor */}
          <div className="card-surface p-4 space-y-3">
            <input
              type="text"
              value={essayTitle}
              onChange={(e) => setEssayTitle(e.target.value)}
              placeholder="文章标题（可选）"
              className="w-full px-3 py-2 rounded-xl text-sm font-medium outline-none"
              style={{ backgroundColor: 'var(--card-soft)', color: 'var(--ink)' }}
            />
            <textarea
              rows={6}
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
              placeholder="在这里自由写你的英文句子或段落……写完点「听我写的文章」，用耳朵检查节奏是否流畅！"
              className="w-full p-3.5 rounded-2xl font-serif-en text-base leading-relaxed outline-none resize-none"
              style={{
                backgroundColor: 'var(--card-soft)',
                border: '1px solid var(--border)',
                color: 'var(--ink)',
              }}
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!essayText.trim()}
                onClick={() => speakText(essayText, { rate: speechRate, accent, voiceURI })}
                className="pill-btn flex-1 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <Volume2 className="w-4 h-4" />
                朗读我的文章（听节奏）
              </button>
              <button
                type="button"
                disabled={!essayText.trim()}
                onClick={handleSaveEssay}
                className="pill-btn px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Save className="w-3.5 h-3.5" />
                存作品本
              </button>
            </div>
          </div>

          {/* Live Offline Writing Analyzer */}
          <div className="card-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                离线文章体检仪（实时分析）
              </span>
              <span
                className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
              >
                {essayReport.cadenceLabel}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="soft-surface p-2.5">
                <div className="text-base font-bold">{essayReport.wordCount}</div>
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>总词数</div>
              </div>
              <div className="soft-surface p-2.5">
                <div className="text-base font-bold">{essayReport.sentenceCount}</div>
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>句子数</div>
              </div>
              <div className="soft-surface p-2.5">
                <div className="text-base font-bold">{essayReport.uniqueRatio}%</div>
                <div className="text-[10px]" style={{ color: 'var(--ink-muted)' }}>用词丰富度</div>
              </div>
            </div>

            {/* Sentence length rhythm bars */}
            {essayReport.sentenceLengths.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  长短句呼吸条（母语好文章讲究长短交替）：
                </p>
                <div className="space-y-1">
                  {essayReport.sentenceLengths.map((len, i) => (
                    <div key={i} className="flex items-center gap-2 text-[11px]">
                      <span className="w-7 shrink-0" style={{ color: 'var(--ink-muted)' }}>
                        S{i + 1}
                      </span>
                      <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border)' }}>
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, Math.max(8, len * 4))}%`,
                            backgroundColor: len <= 8 ? 'var(--warm)' : 'var(--accent)',
                          }}
                        />
                      </div>
                      <span className="w-9 text-right font-mono">{len}词</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              {essayReport.cadenceTip}
            </p>

            {essayReport.issues.length > 0 && (
              <div className="space-y-2 pt-1">
                {essayReport.issues.map((iss, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl text-xs space-y-1"
                    style={{
                      backgroundColor: iss.type === 'upgrade' ? 'var(--warm-soft)' : 'var(--danger-soft)',
                    }}
                  >
                    <div className="font-semibold">
                      {iss.type === 'upgrade' ? '✨ 母语润色建议：' : '🔎 表达体检：'}
                      <span className="font-serif-en">{iss.match}</span> →{' '}
                      <span className="font-serif-en" style={{ color: 'var(--accent)' }}>
                        {iss.suggestion}
                      </span>
                    </div>
                    <p style={{ color: 'var(--ink-muted)' }}>{iss.reason}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================== 2. POETRY STUDIO ================== */}
      {subTab === 'poetry' && (
        <div className="space-y-3.5">
          {/* Form selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {POETRY_TEMPLATES.map((tpl) => {
              const active = tpl.id === poetryForm
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setPoetryForm(tpl.id)
                    setPoemText(tpl.starter)
                  }}
                  className="pill-btn shrink-0 px-3 py-1.5 rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--card)',
                    color: active ? 'var(--accent-ink)' : 'var(--ink-muted)',
                    border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                  }}
                >
                  {tpl.name}
                </button>
              )
            })}
          </div>

          <div className="card-surface p-4 space-y-3">
            <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
              {activeTemplate.ruleZh}
            </p>
            <input
              type="text"
              value={poemTitle}
              onChange={(e) => setPoemTitle(e.target.value)}
              placeholder="给你的英文诗起个题目（可选）"
              className="w-full px-3 py-2 rounded-xl text-sm font-medium outline-none"
              style={{ backgroundColor: 'var(--card-soft)', color: 'var(--ink)' }}
            />
            <textarea
              rows={5}
              value={poemText}
              onChange={(e) => setPoemText(e.target.value)}
              placeholder="一行一句写下你的英文诗，下方会实时标出每行的精准音节数、轻重音节拍和押韵标注…"
              className="w-full p-3.5 rounded-2xl font-serif-en text-base leading-relaxed outline-none resize-none"
              style={{
                backgroundColor: 'var(--card-soft)',
                border: '1px solid var(--border)',
                color: 'var(--ink)',
              }}
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!poemText.trim()}
                onClick={() => speakText(poemText, { rate: 0.78, accent, voiceURI })}
                className="pill-btn flex-1 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <Volume2 className="w-4 h-4" />
                深情慢速朗诵
              </button>
              <button
                type="button"
                onClick={grabLastWordForRhyme}
                className="pill-btn px-3 py-2.5 rounded-xl text-xs font-medium"
                style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
              >
                查末词押韵
              </button>
              <button
                type="button"
                disabled={!poemText.trim()}
                onClick={handleSavePoem}
                className="pill-btn px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Save className="w-3.5 h-3.5" />
                保存
              </button>
            </div>
          </div>

          {/* Live Syllable & Meter Scansion */}
          <div className="card-surface p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                实时音节 & 轻重音节拍尺（/ = 重拍 · = 轻拍）
              </span>
            </div>
            <div className="space-y-2">
              {poemScans.map((sc, idx) => {
                const target = activeTemplate.targetSyllables?.[idx]
                const hitTarget = target !== undefined && sc.syllables === target
                if (!sc.line.trim()) return null
                return (
                  <div key={idx} className="soft-surface p-3 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-serif-en text-sm leading-snug">{sc.line}</p>
                      <div className="flex items-center gap-1 shrink-0">
                        {sc.rhymeLabel && (
                          <span
                            className="text-[11px] font-bold px-1.5 py-0.5 rounded"
                            style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
                          >
                            {sc.rhymeLabel}
                          </span>
                        )}
                        <span
                          className="text-[11px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-0.5"
                          style={{
                            backgroundColor: hitTarget ? 'var(--accent)' : 'var(--card)',
                            color: hitTarget ? 'var(--accent-ink)' : 'var(--ink-muted)',
                          }}
                        >
                          {hitTarget && <CheckCircle2 className="w-3 h-3" />}
                          {sc.syllables}
                          {target ? `/${target}` : ''} 拍
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono tracking-wider" style={{ color: 'var(--warm)' }}>
                        {sc.beats}
                      </span>
                      {sc.meterHint && (
                        <span style={{ color: 'var(--accent)' }}>{sc.meterHint}</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* 100% Offline Phonetic Rhyme Finder */}
          <div className="card-surface p-4 space-y-3">
            <div>
              <h2 className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                100% 离线真押韵词典（11.7 万词音素精准匹配）
              </h2>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                点任意押韵词：听发音；长按或点右侧「+」直接插入诗句末尾
              </p>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={rhymeQuery}
                onChange={(e) => setRhymeQuery(e.target.value)}
                placeholder="输入想找押韵的词，如 light / rain / dream"
                autoCapitalize="none"
                autoCorrect="off"
                className="flex-1 px-3 py-2 rounded-xl text-sm outline-none"
                style={{
                  backgroundColor: 'var(--card-soft)',
                  border: '1px solid var(--border)',
                  color: 'var(--ink)',
                }}
              />
              {rhymeResults.targetIpa && (
                <span
                  className="px-3 py-2 rounded-xl font-mono text-xs flex items-center"
                  style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
                >
                  {rhymeResults.targetIpa}
                </span>
              )}
            </div>

            {rhymeResults.perfect.length > 0 ? (
              <div className="space-y-2">
                <p className="text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                  完全押韵（Perfect Rhymes）：
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {rhymeResults.perfect.map((r) => (
                    <div
                      key={r.word}
                      className="inline-flex items-center rounded-xl overflow-hidden"
                      style={{ backgroundColor: 'var(--card-soft)', border: '1px solid var(--border)' }}
                    >
                      <button
                        type="button"
                        onClick={() => speakText(r.word, { rate: 0.85, accent, voiceURI })}
                        className="px-2.5 py-1.5 text-xs font-medium"
                      >
                        <span className="font-serif-en">{r.word}</span>
                        <span className="ml-1 text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                          ({r.syllables})
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPoemText((prev) =>
                            prev.endsWith(' ') || prev.endsWith('\n') || !prev
                              ? `${prev}${r.word}`
                              : `${prev} ${r.word}`
                          )
                        }
                        className="px-2 py-1.5 text-xs font-bold border-l"
                        style={{ borderColor: 'var(--border)', color: 'var(--accent)' }}
                        title="插入诗句"
                      >
                        +
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                输入一个常见英文单词（如 light, dream, glow, sky, heart）查看离线完全押韵与近似斜韵。
              </p>
            )}

            {rhymeResults.slant.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                  近似斜韵（现代英诗最爱的细腻呼应）：
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {rhymeResults.slant.slice(0, 12).map((r) => (
                    <button
                      key={r.word}
                      type="button"
                      onClick={() => speakText(r.word, { rate: 0.85, accent, voiceURI })}
                      className="pill-btn px-2.5 py-1 rounded-full text-xs font-serif-en"
                      style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
                    >
                      {r.word}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================== 3. CLASSIC POEMS SHOWCASE ================== */}
      {subTab === 'showcase' && (
        <div className="space-y-3.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {POEM_SHOWCASES.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setShowcaseIdx(idx)}
                className="pill-btn shrink-0 px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: idx === showcaseIdx ? 'var(--accent)' : 'var(--card)',
                  color: idx === showcaseIdx ? 'var(--accent-ink)' : 'var(--ink-muted)',
                  border: `1px solid ${idx === showcaseIdx ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                {p.author.split(' ').slice(-1)[0]} · {p.level}
              </button>
            ))}
          </div>

          <div className="card-surface p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="font-serif-en text-lg font-semibold leading-snug">{activePoem.title}</h2>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {activePoem.author} · {activePoem.year} · {activePoem.form}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  speakText(activePoem.lines.map((l) => l.en).join(' '), {
                    rate: 0.78,
                    accent,
                    voiceURI,
                  })
                }
                className="pill-btn flex-1 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <Volume2 className="w-4 h-4" />
                整首诗慢速朗诵
              </button>
              <button
                type="button"
                onClick={() => {
                  setPoemTitle(`仿写 · ${activePoem.title.split('（')[0]}`)
                  setPoemText(activePoem.lines.map((l) => l.en).join('\n'))
                  setPoetryForm('free')
                  setSubTab('poetry')
                }}
                className="pill-btn px-3.5 py-2.5 rounded-xl text-xs font-medium"
                style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
              >
                送入写诗台测节拍
              </button>
            </div>

            <div className="space-y-2.5">
              {activePoem.lines.map((line, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => speakText(line.en, { rate: 0.78, accent, voiceURI })}
                  className="pill-btn soft-surface w-full p-3.5 text-left space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-serif-en text-base leading-relaxed font-medium">{line.en}</p>
                    <Volume2 className="w-3.5 h-3.5 shrink-0 mt-1" style={{ color: 'var(--accent)' }} />
                  </div>
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {line.zh}
                  </p>
                  {line.craftNote && (
                    <p className="text-[11px] leading-relaxed" style={{ color: 'var(--warm)' }}>
                      诗艺拆解：{line.craftNote}
                    </p>
                  )}
                </button>
              ))}
            </div>

            <div
              className="p-3.5 rounded-2xl text-xs leading-relaxed"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <strong>为什么值得母语级学习者精读：</strong>
              {activePoem.whyGreat}
            </div>
          </div>
        </div>
      )}

      {/* ================== 4. PERSONAL NOTEBOOK ================== */}
      {subTab === 'notebook' && (
        <div className="space-y-3">
          {progress.notebook.length === 0 ? (
            <div className="card-surface p-8 text-center space-y-2">
              <p className="text-sm font-medium">你的英语作品本还是空的</p>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                去「写文章」或「写诗台」写下第一篇随笔或俳句，全部永久保存在你的手机本地。
              </p>
            </div>
          ) : (
            progress.notebook.map((work) => (
              <div key={work.id} className="card-surface p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: work.type === 'poem' ? 'var(--warm-soft)' : 'var(--accent-soft)',
                          color: work.type === 'poem' ? 'var(--warm)' : 'var(--accent)',
                        }}
                      >
                        {work.type === 'poem' ? '英文诗' : '文章/随笔'}
                      </span>
                      <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        {new Date(work.updatedAt).toLocaleDateString('zh-CN')}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold mt-1">{work.title}</h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => speakText(work.content, { rate: 0.82, accent, voiceURI })}
                      className="pill-btn p-2 rounded-full"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      aria-label="朗读"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(work.content).catch(() => {})
                        setCopiedId(work.id)
                        window.setTimeout(() => setCopiedId(null), 1500)
                      }}
                      className="pill-btn p-2 rounded-full"
                      style={{ backgroundColor: 'var(--card-soft)', color: 'var(--ink-muted)' }}
                      aria-label="复制"
                    >
                      {copiedId === work.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteWork(work.id)}
                      className="pill-btn p-2 rounded-full"
                      style={{ color: 'var(--danger)' }}
                      aria-label="删除"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <pre className="font-serif-en text-sm leading-relaxed whitespace-pre-wrap m-0">
                  {work.content}
                </pre>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
