import { useCallback, useEffect, useState } from 'react'
import { Compass, Layers, BookMarked, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react'
import type { CurriculumUnit, NotebookWork, UserProgress, UserSettings } from './types'
import { loadCmuDictionary } from './utils/phonicsEngine'
import { createSrsCard, getDueCards, reviewSrsCard, type ReviewRating } from './utils/srs'
import { ambientEngine } from './utils/audio'
import { loadProgressFromIdb, loadProgressSync, saveProgress, todayDateStr } from './utils/storage'
import { PathView } from './components/PathView'
import { DecodeView } from './components/DecodeView'
import { PracticeView } from './components/PracticeView'
import { LessonRunner } from './components/LessonRunner'
import { SettingsModal } from './components/SettingsModal'

type TabId = 'path' | 'decode' | 'practice'

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgressSync())
  const [tab, setTab] = useState<TabId>('path')
  const [activeUnit, setActiveUnit] = useState<CurriculumUnit | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const [cmuMap, setCmuMap] = useState<Map<string, string> | null>(null)
  const [cmuReady, setCmuReady] = useState(false)

  // Hydrate durable IndexedDB backup on iOS PWA if localStorage was evicted
  useEffect(() => {
    let alive = true
    loadProgressFromIdb().then((idbProg) => {
      if (!alive || !idbProg) return
      setProgress((cur) => {
        if (
          idbProg.completedUnits.length > cur.completedUnits.length ||
          idbProg.totalReviews > cur.totalReviews
        ) {
          return idbProg
        }
        return cur
      })
    })
    return () => {
      alive = false
    }
  }, [])

  // Load 117,489-word offline CMU pronunciation & rhyme dictionary
  useEffect(() => {
    let alive = true
    loadCmuDictionary().then((map) => {
      if (!alive) return
      setCmuMap(map)
      setCmuReady(map.size > 0)
    })
    return () => {
      alive = false
    }
  }, [])

  // Apply paper / sage / night theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', progress.settings.theme)
  }, [progress.settings.theme])

  // Sync offline ambient soundscape
  useEffect(() => {
    ambientEngine.setMode(progress.settings.ambient)
    return () => {
      ambientEngine.stop()
    }
  }, [progress.settings.ambient])

  const commitProgress = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev)
      saveProgress(next)
      return next
    })
  }, [])

  const recordStudyDay = (prev: UserProgress): string[] => {
    const today = todayDateStr()
    return prev.studyDays.includes(today) ? prev.studyDays : [...prev.studyDays, today]
  }

  const handleCompleteUnit = useCallback(
    (unit: CurriculumUnit) => {
      commitProgress((prev) => {
        const completedUnits = prev.completedUnits.includes(unit.id)
          ? prev.completedUnits
          : [...prev.completedUnits, unit.id]
        const nextDeck = { ...prev.srsDeck }
        // Auto-add the unit's learned words into spaced repetition deck
        for (const kw of unit.keyWords) {
          const key = kw.word.toLowerCase()
          if (!nextDeck[key]) {
            const card = createSrsCard(key, kw.zh, kw.coreImage)
            card.customExample = kw.example
            nextDeck[key] = card
          }
        }
        return {
          ...prev,
          completedUnits,
          srsDeck: nextDeck,
          studyDays: recordStudyDay(prev),
        }
      })
    },
    [commitProgress]
  )

  const handleAddSrsWord = useCallback(
    (word: string, zh?: string, note?: string, example?: string) => {
      const key = word.trim().toLowerCase()
      if (!key) return
      commitProgress((prev) => {
        if (prev.srsDeck[key]) return prev
        const card = createSrsCard(key, zh, note)
        card.customExample = example
        return {
          ...prev,
          srsDeck: { ...prev.srsDeck, [key]: card },
        }
      })
    },
    [commitProgress]
  )

  const handleRemoveSrsWord = useCallback(
    (word: string) => {
      commitProgress((prev) => {
        const nextDeck = { ...prev.srsDeck }
        delete nextDeck[word]
        return { ...prev, srsDeck: nextDeck }
      })
    },
    [commitProgress]
  )

  const handleRateCard = useCallback(
    (word: string, rating: ReviewRating) => {
      commitProgress((prev) => {
        const existing = prev.srsDeck[word]
        if (!existing) return prev
        const updated = reviewSrsCard(existing, rating)
        return {
          ...prev,
          srsDeck: { ...prev.srsDeck, [word]: updated },
          reviewedToday: prev.reviewedToday + 1,
          totalReviews: prev.totalReviews + 1,
          lastStudyDate: todayDateStr(),
          studyDays: recordStudyDay(prev),
        }
      })
    },
    [commitProgress]
  )

  const handleSaveWork = useCallback(
    (work: Omit<NotebookWork, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => {
      const now = Date.now()
      commitProgress((prev) => {
        if (existingId) {
          return {
            ...prev,
            notebook: prev.notebook.map((n) =>
              n.id === existingId ? { ...n, ...work, updatedAt: now } : n
            ),
            studyDays: recordStudyDay(prev),
          }
        }
        const entry: NotebookWork = {
          ...work,
          id: `work-${now}`,
          createdAt: now,
          updatedAt: now,
        }
        return {
          ...prev,
          notebook: [entry, ...prev.notebook],
          studyDays: recordStudyDay(prev),
        }
      })
    },
    [commitProgress]
  )

  const handleDeleteWork = useCallback(
    (id: string) => {
      commitProgress((prev) => ({
        ...prev,
        notebook: prev.notebook.filter((n) => n.id !== id),
      }))
    },
    [commitProgress]
  )

  const handleUpdateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      commitProgress((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }))
    },
    [commitProgress]
  )

  const dueCount = getDueCards(progress.srsDeck).length

  // Full-screen distraction-free lesson mode
  if (activeUnit) {
    return (
      <div className="min-h-full bg-[var(--bg)] text-[var(--ink)]">
        <LessonRunner
          unit={activeUnit}
          settings={progress.settings}
          cmuMap={cmuMap}
          onClose={() => setActiveUnit(null)}
          onComplete={handleCompleteUnit}
          onSaveWork={(w) => handleSaveWork(w)}
        />
      </div>
    )
  }

  return (
    <div className="min-h-full bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      {/* Slim editorial top bar */}
      <header className="sticky top-0 z-30 bg-[var(--bg)]/88 backdrop-blur-md border-b border-[var(--border)] safe-top">
        <div className="max-w-md mx-auto px-5 h-12 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-[17px] font-semibold tracking-tight text-[var(--ink)]">语脉</span>
            <span className="font-serif-en text-[12.5px] text-[var(--ink-faint)]">LingoFlow</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleUpdateSettings({
                  ambient: progress.settings.ambient === 'off' ? 'rain' : 'off',
                })
              }
              aria-label="切换放松雨声"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                progress.settings.ambient !== 'off'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              {progress.settings.ambient !== 'off' ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="打开设置"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)]"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-md w-full mx-auto px-5 pt-5 pb-24">
        {tab === 'path' && (
          <PathView progress={progress} onStartUnit={(unit) => setActiveUnit(unit)} />
        )}

        {tab === 'decode' && (
          <DecodeView
            progress={progress}
            cmuMap={cmuMap}
            cmuReady={cmuReady}
            onAddSrsWord={handleAddSrsWord}
            onWordDecoded={() =>
              commitProgress((prev) => ({
                ...prev,
                totalWordsDecoded: prev.totalWordsDecoded + 1,
              }))
            }
          />
        )}

        {tab === 'practice' && (
          <PracticeView
            progress={progress}
            cmuMap={cmuMap}
            onRateCard={handleRateCard}
            onAddSrsWord={handleAddSrsWord}
            onRemoveSrsWord={handleRemoveSrsWord}
            onSaveWork={handleSaveWork}
            onDeleteWork={handleDeleteWork}
          />
        )}
      </main>

      {/* Clean 3-Tab iOS Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-[var(--bg)]/92 backdrop-blur-md border-t border-[var(--border)] safe-bottom">
        <div className="max-w-md mx-auto grid grid-cols-3 h-15 px-4">
          {[
            { id: 'path' as TabId, label: '路线', icon: Compass },
            { id: 'decode' as TabId, label: '拼词', icon: Layers },
            { id: 'practice' as TabId, label: '巩固', icon: BookMarked, badge: dueCount },
          ].map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--ink-faint)]'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.1 : 1.7} />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--warm)] text-white text-[10px] font-semibold flex items-center justify-center">
                      {item.badge > 99 ? '99' : item.badge}
                    </span>
                  ) : null}
                </div>
                <span className="text-[11px] font-medium leading-none">{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Slim Settings Sheet */}
      <SettingsModal
        open={settingsOpen}
        progress={progress}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onImportProgress={(next) => {
          saveProgress(next)
          setProgress(next)
        }}
      />
    </div>
  )
}

export default App
