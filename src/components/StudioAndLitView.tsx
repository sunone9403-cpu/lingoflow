import { useMemo, useState } from 'react'
import { Volume2, Eye, EyeOff, Trash2, Sparkles, Search, BookOpen, ChevronDown } from 'lucide-react'
import type { EditorDraft, NotebookWork, UserProgress } from '../types'
import { LITERARY_WORKS } from '../data/literaryTexts'
import { RICH_LEXICON_MAP } from '../data/lexiconIndex'
import { findOfflineRhymes, scanPoetryLine, detectRhymeScheme } from '../utils/phonicsEngine'
import { analyzeWriting } from '../utils/writingAnalyzer'
import { playGentleChime, speakText } from '../utils/audio'
import { ClickableText } from './ClickableText'

interface StudioAndLitViewProps {
  progress: UserProgress
  cmuMap: Map<string, string> | null
  onUpdateDraft: (draft: EditorDraft) => void
  onSaveWork: (work: Omit<NotebookWork, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => void
  onDeleteWork: (id: string) => void
}

const FRANKLIN_TEMPLATES = [
  {
    id: 'f-letter-friend',
    type: 'letter' as const,
    title: '30天写信 · 给朋友的近况长信',
    text: 'Dear Alex,\n\nI hope this letter finds you well. I am writing to share a small breakthrough: after thirty days of systematic study, I can finally read short English books with real clarity.\n\nOnce I understood the logic beneath English sounds and sentence structure, memorizing words stopped feeling heavy. Every quiet evening now feels like opening a new window.\n\nI would love to hear how your autumn has been unfolding.\n\nWarmly,\nMe',
    zh: '亲爱的 Alex：\n\n愿你安好。写信想和你分享一个小突破：系统学习三十天后，我终于能够清晰地读懂英文短书了。\n\n一旦理解了英语语音和句子结构背后的底层逻辑，记词就不再沉重。如今每个安静的夜晚，都像推开一扇新窗。\n\n很想听听你这个秋天过得如何。\n\n诚挚问候，\n我',
    cues: '1. 开篇直接亮明写信目的（I am writing to share...）· 2. 主体段讲底层逻辑带来的转变 · 3. 结尾用 I would love to... 柔和收束并 Warmly 落款。',
  },
  {
    id: 'f-letter-formal',
    type: 'letter' as const,
    title: '30天写信 · 正式请教 / 商务沟通信',
    text: 'Dear Professor Chen,\n\nThank you for your inspiring lecture on comparative literature last week. I am writing to ask if you might recommend two introductory books on English poetic meter.\n\nAlthough I am building my English from the ground up, understanding how stress and syntax shape beauty has deepened my appreciation of both English and Chinese classics.\n\nI would truly appreciate any guidance when your schedule allows.\n\nSincerely,\nLin',
    zh: '尊敬的陈教授：\n\n感谢您上周关于比较文学的精彩讲座。写信冒昧请教，不知您是否方便推荐两本关于英文诗歌格律的入门书。\n\n虽然我正在从零打磨英语，但理解重音与句法如何塑造美感，让我对中英文经典都有了更深的体会。\n\n若您时间方便，我将非常感激您的指点。\n\n谨上，\n林',
    cues: '正式信结构：先致谢并亮明请求（ask if you might...）→ 简述背景（Although 不连用 but）→ 用 I would truly appreciate... 拉开礼貌距离 → Sincerely 落款。',
  },
  {
    id: 'f-prose',
    type: 'essay' as const,
    title: '专八议论文 · 论清晰写作（直线结构）',
    text: 'True eloquence rarely hides behind complicated words. When a writer understands the architecture of a sentence, a handful of precise verbs can carry more weight than a page of vague abstractions. Clarity is not the opposite of depth; it is its clearest proof.',
    zh: '真正的文采很少躲在繁复生僻的大词后面。当作者洞悉句子的建筑结构，寥寥几个精准动词便比一整页空洞抽象词更有分量。清晰绝非深刻的对立面，恰恰是深刻最澄明的证明。',
    cues: '1. 亮观点（无灵主语 True eloquence）· 2. 展开细节（动词与抽象词对比）· 3. 短而有力的对照句收束。',
  },
  {
    id: 'f-poem',
    type: 'poem' as const,
    title: '英文诗 · ABAB 心跳四行小诗',
    text: 'The winter rain begins to fall,\nSoft shadows gather by the door;\nA steady lamp lights up the wall,\nAnd quiet words grow clear once more.',
    zh: '冬雨开始轻轻飘落，\n柔影在门畔悄然聚拢；\n一盏稳灯照亮素墙，\n安静的字句再次澄明。',
    cues: 'ABAB 押韵：fall / wall 与 door / more，体会每行 8 音节轻重交替的心跳感。',
  },
]

export function StudioAndLitView({
  progress,
  cmuMap,
  onUpdateDraft,
  onSaveWork,
  onDeleteWork,
}: StudioAndLitViewProps) {
  const [segment, setSegment] = useState<'write' | 'literature'>('write')

  return (
    <div className="space-y-5 pb-8">
      {/* Clean 2-Segment Control */}
      <div className="p-1 rounded-2xl bg-[var(--bg-subtle)] grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setSegment('write')}
          className={`h-10 rounded-xl text-[14px] font-medium transition-all ${
            segment === 'write'
              ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
              : 'text-[var(--ink-muted)]'
          }`}
        >
          写信与创作
        </button>
        <button
          type="button"
          onClick={() => setSegment('literature')}
          className={`h-10 rounded-xl text-[14px] font-medium transition-all ${
            segment === 'literature'
              ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
              : 'text-[var(--ink-muted)]'
          }`}
        >
          文学精读与美学
        </button>
      </div>

      {segment === 'write' ? (
        <WriteStudio
          progress={progress}
          cmuMap={cmuMap}
          onUpdateDraft={onUpdateDraft}
          onSaveWork={onSaveWork}
          onDeleteWork={onDeleteWork}
        />
      ) : (
        <LiteratureDissectionView settings={progress.settings} />
      )}
    </div>
  )
}

// ============================================================
// Segment 1: Letter / Essay / Poetry Writing Studio (Auto-Saved Draft!)
// ============================================================

function WriteStudio({
  progress,
  cmuMap,
  onUpdateDraft,
  onSaveWork,
  onDeleteWork,
}: {
  progress: UserProgress
  cmuMap: Map<string, string> | null
  onUpdateDraft: (draft: EditorDraft) => void
  onSaveWork: (work: Omit<NotebookWork, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => void
  onDeleteWork: (id: string) => void
}) {
  const draft = progress.editorDraft
  const [savedNotice, setSavedNotice] = useState(false)
  const [activeTplId, setActiveTplId] = useState<string | null>(null)
  const [hideTpl, setHideTpl] = useState(false)
  const [rhymeInput, setRhymeInput] = useState('')

  const setDraftPatch = (patch: Partial<EditorDraft>) => {
    onUpdateDraft({ ...draft, ...patch })
  }

  const proseReport = useMemo(
    () => (draft.type !== 'poem' ? analyzeWriting(draft.content) : null),
    [draft.type, draft.content]
  )

  const poemAnalysis = useMemo(() => {
    if (draft.type !== 'poem' || !draft.content.trim()) return null
    const lines = draft.content.split('\n').filter((l) => l.trim().length > 0)
    const scans = lines.map((l) => scanPoetryLine(l, cmuMap))
    const scheme = detectRhymeScheme(scans)
    return { scans, scheme }
  }, [draft.type, draft.content, cmuMap])

  const rhymeRes = useMemo(() => {
    if (!rhymeInput.trim()) return null
    return findOfflineRhymes(rhymeInput, cmuMap, RICH_LEXICON_MAP, 14)
  }, [rhymeInput, cmuMap])

  const activeTpl = FRANKLIN_TEMPLATES.find((t) => t.id === activeTplId)

  const handleSave = () => {
    if (!draft.content.trim()) return
    onSaveWork(
      {
        type: draft.type,
        poetryForm: draft.type === 'poem' ? 'free' : undefined,
        title:
          draft.title.trim() ||
          (draft.type === 'letter' ? '英文书信' : draft.type === 'poem' ? '无题英文诗' : '英文随笔'),
        content: draft.content.trim(),
      },
      draft.editingId
    )
    setSavedNotice(true)
    playGentleChime('ok', progress.settings.chimeEnabled)
    window.setTimeout(() => setSavedNotice(false), 1800)
  }

  return (
    <div className="space-y-4">
      {/* Mode selector + Franklin Reconstruction */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {(
            [
              { id: 'letter' as const, label: '英文信' },
              { id: 'essay' as const, label: '文章' },
              { id: 'poem' as const, label: '英文诗' },
            ]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setDraftPatch({ type: m.id })}
              className={`px-3 py-1.5 rounded-full text-[13px] font-medium ${
                draft.type === m.id
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--card)] border border-[var(--border)] text-[var(--ink-muted)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            if (activeTplId) {
              setActiveTplId(null)
              setHideTpl(false)
            } else {
              const match = FRANKLIN_TEMPLATES.find((t) => t.type === draft.type) ?? FRANKLIN_TEMPLATES[0]
              setActiveTplId(match.id)
            }
          }}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[var(--warm-soft)] text-[var(--warm)] text-[12px] font-medium"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {activeTplId ? '收起范本' : '富兰克林范本'}
        </button>
      </div>

      {/* Franklin Cover-and-Reconstruct Drawer */}
      {activeTpl && (
        <div className="card-surface p-4 space-y-3">
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {FRANKLIN_TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setActiveTplId(t.id)
                  setDraftPatch({ type: t.type })
                  setHideTpl(false)
                }}
                className={`px-2.5 py-1 rounded-full text-[11.5px] shrink-0 ${
                  t.id === activeTpl.id
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'bg-[var(--card-soft)] text-[var(--ink-muted)]'
                }`}
              >
                {t.title}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                speakText(activeTpl.text, {
                  rate: 0.84,
                  accent: progress.settings.accent,
                  voiceURI: progress.settings.voiceURI,
                })
              }
              className="inline-flex items-center gap-1 text-[12px] text-[var(--accent)] font-medium"
            >
              <Volume2 className="w-3.5 h-3.5" />
              朗读范本
            </button>
            <button
              type="button"
              onClick={() => setHideTpl((v) => !v)}
              className="inline-flex items-center gap-1 text-[12px] text-[var(--warm)] font-medium"
            >
              {hideTpl ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              {hideTpl ? '揭开对照' : '盖住原文重写'}
            </button>
          </div>

          {!hideTpl ? (
            <div className="space-y-1.5">
              <p className="font-serif-en text-[15px] leading-relaxed text-[var(--ink)] whitespace-pre-line">
                <ClickableText
                  text={activeTpl.text}
                  accent={progress.settings.accent}
                  voiceURI={progress.settings.voiceURI}
                  rate={progress.settings.speechRate}
                />
              </p>
              <p className="text-[12px] text-[var(--ink-muted)] whitespace-pre-line">{activeTpl.zh}</p>
            </div>
          ) : (
            <div className="soft-surface p-3 text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
              结构线索：{activeTpl.cues}
            </div>
          )}
        </div>
      )}

      {/* Auto-Saved Editorial Canvas */}
      <section className="card-surface p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-2 gap-2">
          <input
            type="text"
            value={draft.title}
            onChange={(e) => setDraftPatch({ title: e.target.value })}
            placeholder={
              draft.type === 'letter'
                ? '信件主题（如 Letter to a Friend）'
                : draft.type === 'poem'
                  ? '诗题（如 Quiet Rain）'
                  : '文章标题（可选）'
            }
            className="flex-1 bg-transparent text-[15.5px] font-semibold text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none"
          />
          <span className="text-[10.5px] text-[var(--ink-faint)] shrink-0">草稿自动保存</span>
        </div>

        <textarea
          rows={7}
          value={draft.content}
          onChange={(e) => setDraftPatch({ content: e.target.value })}
          placeholder={
            draft.type === 'letter'
              ? 'Dear ...,\n\nI am writing to...\n\n（草稿实时自动保存，随时离开不丢失；离线自动检查中式表达与句长节奏）'
              : draft.type === 'poem'
                ? '写下你的英文诗句，每行一句…\n本地离线实时标注音节数、轻重心跳与韵脚。'
                : '写下你的英文观点或随笔…\n离线自动诊断中式直译、重复 very 与长短句呼吸节奏。'
          }
          className="w-full bg-transparent font-serif-en text-[16px] leading-relaxed text-[var(--ink)] placeholder:font-sans placeholder:text-[13px] placeholder:text-[var(--ink-faint)] focus:outline-none resize-y"
        />

        <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!draft.content.trim()}
              onClick={() =>
                speakText(draft.content, {
                  rate: progress.settings.speechRate,
                  accent: progress.settings.accent,
                  voiceURI: progress.settings.voiceURI,
                })
              }
              className="inline-flex items-center gap-1 text-[13px] text-[var(--accent)] font-medium disabled:opacity-35"
            >
              <Volume2 className="w-4 h-4" />
              朗读听节奏
            </button>
            {(draft.editingId || draft.content.trim()) && (
              <button
                type="button"
                onClick={() => onUpdateDraft({ type: draft.type, title: '', content: '' })}
                className="text-[12px] text-[var(--ink-faint)]"
              >
                新建空白
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={!draft.content.trim()}
            onClick={handleSave}
            className="h-9 px-4 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[13px] font-medium disabled:opacity-35 active:scale-95 transition-transform"
          >
            {savedNotice ? '已存入' : draft.editingId ? '更新作品' : '存入作品集'}
          </button>
        </div>
      </section>

      {/* Live Prose / Letter Diagnostics */}
      {draft.type !== 'poem' && proseReport && proseReport.wordCount > 0 && (
        <section className="card-surface p-4 space-y-2.5 text-[13px]">
          <div className="flex items-center justify-between">
            <span className="font-medium text-[var(--ink)]">离线文风与逻辑诊断</span>
            <span className="text-[12px] px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
              {proseReport.cadenceLabel}
            </span>
          </div>
          <p className="text-[var(--ink-muted)] leading-relaxed">
            {proseReport.wordCount} 词 · {proseReport.sentenceCount} 句（均长 {proseReport.avgSentenceLength} 词）— {proseReport.cadenceTip}
          </p>
          {proseReport.issues.length > 0 && (
            <div className="space-y-2 pt-1">
              {proseReport.issues.map((iss, idx) => (
                <div key={idx} className="soft-surface px-3 py-2 space-y-0.5">
                  <div>
                    <span className="text-[var(--danger)] line-through mr-2 font-serif-en">{iss.match}</span>
                    <span className="text-[var(--accent)] font-serif-en font-semibold">→ {iss.suggestion}</span>
                  </div>
                  <div className="text-[12px] text-[var(--ink-muted)]">{iss.reason}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Live Poetry Scansion + 117k Offline Rhyme Lookup */}
      {draft.type === 'poem' && (
        <>
          {poemAnalysis && (
            <section className="card-surface p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-[var(--ink)]">实时音节与心跳节拍</span>
                <span className="text-[12px] text-[var(--warm)] font-medium">
                  韵式：{poemAnalysis.scheme.filter(Boolean).join(' ') || '自由体'}
                </span>
              </div>
              <div className="space-y-2">
                {poemAnalysis.scans.map((s, idx) => (
                  <div key={idx} className="soft-surface px-3 py-2 flex items-center justify-between gap-2 text-[12.5px]">
                    <div className="min-w-0">
                      <div className="font-serif-en text-[14px] text-[var(--ink)] truncate">{s.line}</div>
                      <div className="text-[11px] text-[var(--ink-faint)] tracking-widest mt-0.5">{s.beats}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                        {s.syllables} 音节
                      </span>
                      {poemAnalysis.scheme[idx] && (
                        <span className="ml-1.5 text-[11px] font-semibold text-[var(--warm)]">
                          {poemAnalysis.scheme[idx]}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="card-surface p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-[var(--ink-faint)] shrink-0" />
              <input
                type="text"
                value={rhymeInput}
                onChange={(e) => setRhymeInput(e.target.value)}
                autoCapitalize="none"
                placeholder="查 11 万词离线押韵（如 light / rain / night）…"
                className="flex-1 bg-transparent text-[14px] font-serif-en text-[var(--ink)] placeholder:font-sans placeholder:text-[13px] placeholder:text-[var(--ink-faint)] focus:outline-none"
              />
            </div>

            {rhymeRes && rhymeRes.perfect.length > 0 && (
              <div className="space-y-2 pt-1 border-t border-[var(--border)]">
                <div className="text-[11.5px] text-[var(--ink-faint)]">完美押韵（点词插入诗尾）</div>
                <div className="flex flex-wrap gap-1.5">
                  {rhymeRes.perfect.map((r) => (
                    <button
                      key={r.word}
                      type="button"
                      onClick={() => {
                        setDraftPatch({ content: draft.content ? `${draft.content} ${r.word}` : r.word })
                        speakText(r.word, {
                          rate: 0.85,
                          accent: progress.settings.accent,
                          voiceURI: progress.settings.voiceURI,
                        })
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] font-serif-en text-[13.5px] active:scale-95 transition-transform"
                    >
                      {r.word}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </>
      )}

      {/* Saved Local Works */}
      {progress.notebook.length > 0 && (
        <section className="space-y-2">
          <div className="px-1 flex items-center gap-1.5 text-[13px] font-semibold text-[var(--ink)]">
            <BookOpen className="w-4 h-4 text-[var(--accent)]" />
            我的本地作品集（{progress.notebook.length}）
          </div>
          <div className="grouped-list divide-y divide-[var(--border)]">
            {progress.notebook.map((w) => (
              <div key={w.id} className="px-4 py-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateDraft({
                      type: w.type,
                      title: w.title,
                      content: w.content,
                      editingId: w.id,
                    })
                  }
                  className="flex-1 min-w-0 text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[var(--card-soft)] text-[var(--ink-muted)]">
                      {w.type === 'letter' ? '信' : w.type === 'poem' ? '诗' : '文'}
                    </span>
                    <span className="text-[14px] font-medium text-[var(--ink)] truncate">{w.title}</span>
                  </div>
                  <p className="mt-1 font-serif-en text-[12.5px] text-[var(--ink-faint)] truncate">
                    {w.content.replace(/\n/g, ' / ')}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteWork(w.id)}
                  aria-label="删除作品"
                  className="p-2 text-[var(--ink-faint)] hover:text-[var(--danger)]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

// ============================================================
// Segment 2: Literary Dissection & Chinese-English Comparative Aesthetics
// ============================================================

function LiteratureDissectionView({ settings }: { settings: UserProgress['settings'] }) {
  const [activeWorkId, setActiveWorkId] = useState(LITERARY_WORKS[0].id)
  const [openSentIdx, setOpenSentIdx] = useState<number | null>(0)
  const [plainSentIdx, setPlainSentIdx] = useState<number | null>(null)
  const [showMatrix, setShowMatrix] = useState(false)

  const work = LITERARY_WORKS.find((w) => w.id === activeWorkId) ?? LITERARY_WORKS[0]

  return (
    <div className="space-y-4">
      <div className="px-1 space-y-1">
        <p className="eyebrow">COMPARATIVE AESTHETICS &amp; CLOSE READING</p>
        <h2 className="text-[20px] font-semibold text-[var(--ink)]">原版文学精读 × 中西美学对照</h2>
        <p className="text-[12.5px] text-[var(--ink-muted)]">
          点击任意英文原句，展开「旋元佑语法主干手术 + 为什么这样写才美 + 与中文文学底层逻辑对比」。
        </p>
      </div>

      {/* Collapsible Unified Chinese-vs-English Literary Aesthetics Matrix */}
      <div className="card-surface overflow-hidden">
        <button
          type="button"
          onClick={() => setShowMatrix((v) => !v)}
          className="w-full px-4 py-3 flex items-center justify-between text-left text-[13px] font-semibold text-[var(--accent)]"
        >
          <span>总纲对照：英语文学 vs 中文文学「四大底层美学分野」</span>
          <ChevronDown className={`w-4 h-4 transition-transform ${showMatrix ? 'rotate-180' : ''}`} />
        </button>
        {showMatrix && (
          <div className="border-t border-[var(--border)] divide-y divide-[var(--border)] text-[12px]">
            <div className="grid grid-cols-2 bg-[var(--card-soft)] font-semibold text-[var(--ink-muted)]">
              <div className="px-3 py-2 border-r border-[var(--border)]">中文文学（意合水墨）</div>
              <div className="px-3 py-2 text-[var(--accent)]">英文文学（形合建筑）</div>
            </div>
            {[
              ['无主语留白，靠神气串联意象', '唯一主谓钢梁 + 从句精密链条'],
              ['平仄四声 + 方块字对称颗粒感', '重音心跳（轻—重交替）+ 头韵与辅音质感'],
              ['动态多动词，借景抒情物我合一', '无灵主语 + 冰山克制反讽 + 延迟落锤'],
              ['忌代词堆砌与冗长逻辑连接词', '三层词源温度切换（古英语短词 vs 拉丁长词）'],
            ].map(([cn, en], idx) => (
              <div key={idx} className="grid grid-cols-2">
                <div className="px-3 py-2 border-r border-[var(--border)] text-[var(--ink-muted)] leading-relaxed">
                  {cn}
                </div>
                <div className="px-3 py-2 text-[var(--ink)] leading-relaxed">{en}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Work picker pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {LITERARY_WORKS.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => {
              setActiveWorkId(w.id)
              setOpenSentIdx(0)
            }}
            className={`px-3 py-1.5 rounded-full text-[12.5px] font-medium shrink-0 transition-colors ${
              w.id === work.id
                ? 'bg-[var(--ink)] text-[var(--bg)]'
                : 'bg-[var(--card)] border border-[var(--border)] text-[var(--ink-muted)]'
            }`}
          >
            {w.author.split('（')[0]}
          </button>
        ))}
      </div>

      {/* Active Literary Work Card */}
      <section className="card-surface p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[var(--warm-soft)] text-[var(--warm)] text-[11px] font-medium">
              {work.stageLabel}
            </span>
            <h3 className="mt-2 font-serif-en text-[19px] font-semibold text-[var(--ink)] leading-snug">
              {work.title}
            </h3>
            <div className="text-[12.5px] text-[var(--ink-muted)] mt-0.5">
              {work.author} · {work.theme}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              speakText(work.sentences.map((s) => s.en).join(' '), {
                rate: 0.84,
                accent: settings.accent,
                voiceURI: settings.voiceURI,
              })
            }
            className="w-10 h-10 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0 active:scale-95 transition-transform"
          >
            <Volume2 className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Core Chinese vs English Aesthetic Contrast */}
        <div className="soft-surface p-3.5 space-y-1">
          <div className="text-[11.5px] font-semibold text-[var(--accent)]">中西底层美学对比</div>
          <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
            <ClickableText text={work.coreContrast} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
          </p>
        </div>

        {/* Optional Chinese Tang-Poetry Parallel */}
        {work.cnParallel && (
          <div className="p-3.5 rounded-xl border border-[var(--warm)]/30 bg-[var(--warm-soft)]/45 space-y-1.5">
            <div className="text-[11.5px] font-semibold text-[var(--warm)]">{work.cnParallel.title}</div>
            <div className="text-[14.5px] font-medium text-[var(--ink)] whitespace-pre-line leading-relaxed">
              {work.cnParallel.text}
            </div>
            <p className="text-[12px] text-[var(--ink-muted)] leading-relaxed">
              <ClickableText text={work.cnParallel.compareNote} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
            </p>
          </div>
        )}

        {/* Interactive Sentence-by-Sentence Dissection */}
        <div className="space-y-2.5 pt-1">
          {work.sentences.map((sent, idx) => {
            const expanded = openSentIdx === idx
            return (
              <div
                key={idx}
                className={`rounded-xl border transition-colors overflow-hidden ${
                  expanded
                    ? 'border-[var(--accent)]/45 bg-[var(--card)]'
                    : 'border-[var(--border)] bg-[var(--card-soft)]/45'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpenSentIdx(expanded ? null : idx)
                    if (!expanded) {
                      speakText(sent.en, { rate: 0.84, accent: settings.accent, voiceURI: settings.voiceURI })
                    }
                  }}
                  className="w-full p-3.5 text-left flex items-start justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="font-serif-en text-[16px] leading-relaxed text-[var(--ink)] font-medium">
                      <ClickableText text={sent.en} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                    </div>
                    <div className="text-[12.5px] text-[var(--ink-muted)]">{sent.zh}</div>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[var(--ink-faint)] shrink-0 mt-1 transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {expanded && (
                  <div className="px-3.5 pb-3.5 pt-2 border-t border-[var(--border)] space-y-2 text-[12.5px] leading-relaxed">
                    <div>
                      <span className="font-semibold text-[var(--accent)]">主干手术：</span>
                      <ClickableText text={sent.backbone} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} className="text-[var(--ink)]" />
                    </div>
                    <div>
                      <span className="font-semibold text-[var(--ink-muted)]">修饰层级：</span>
                      <ClickableText text={sent.modifiers} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} className="text-[var(--ink-muted)]" />
                    </div>
                    <div className="soft-surface p-2.5">
                      <span className="font-semibold text-[var(--warm)]">美在哪里：</span>
                      <ClickableText text={sent.aestheticWhy} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} className="text-[var(--ink)]" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setPlainSentIdx(plainSentIdx === idx ? null : idx)}
                      className="w-full py-2 rounded-xl border border-[var(--warm)]/40 bg-[var(--warm-soft)]/50 text-[12px] font-medium text-[var(--warm)]"
                    >
                      {plainSentIdx === idx ? '收起白话逐层拆解' : '这句还是没太懂 · 拆成最简白话三步看 →'}
                    </button>
                    {plainSentIdx === idx && (
                      <div className="p-3 rounded-xl bg-[var(--card-soft)] space-y-1.5 text-[12px] text-[var(--ink)]">
                        <div>
                          <strong>第 1 步（先砍光修饰，只看最简单的一句）：</strong>
                          <ClickableText text={sent.backbone} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                        </div>
                        <div>
                          <strong>第 2 步（作者往主干上加了哪些画面配件）：</strong>
                          <ClickableText text={sent.modifiers} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                        </div>
                        <div>
                          <strong>第 3 步（再大声跟读原句，听出声音与结构怎么配合）：</strong>
                          点一下本句听原声，留意重音砸在核心实词上时的律动感。
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
