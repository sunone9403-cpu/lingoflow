import { useEffect, useState } from 'react'
import { Compass, Search, BookOpen, Feather, RefreshCw } from 'lucide-react'
import { loadCmuDictionary } from './utils/phonicsEngine'
import {
  loadProgressFromIdb,
  loadProgressSync,
  saveProgress,
  todayDateStr,
} from './utils/storage'
import { createSrsCard, reviewSrsCard, type ReviewRating } from './utils/srs'
import { ambientEngine, stopSpeaking } from './utils/audio'
import { CORE_LEXICON } from './data/coreLexicon'
import type {
  AmbientSound,
  CefrLevel,
  CustomPassage,
  LearningProfile,
  NotebookWork,
  UserProgress,
  UserSettings,
} from './types'
import { TodayView } from './components/TodayView'
import { DecoderView } from './components/DecoderView'
import { LearnView } from './components/LearnView'
import { WriteView } from './components/WriteView'
import { ReviewView } from './components/ReviewView'
import { SettingsModal } from './components/SettingsModal'

type MainTab = 'today' | 'decode' | 'learn' | 'write' | 'review'

export function App() {
  const [tab, setTab] = useState<MainTab>('today')
  const [learnInitialSub, setLearnInitialSub] = useState<'method' | 'chinese' | 'alphabet' | 'phonics' | 'logic' | 'roots' | 'shadowing'>('method')
  const [decoderSeedWord, setDecoderSeedWord] = useState<string>('hope')
  const [settingsOpen, setSettingsOpen] = useState(false)

  const [progress, setProgress] = useState<UserProgress>(() => loadProgressSync())
  const [cmuMap, setCmuMap] = useState<Map<string, string> | null>(null)
  const [cmuReady, setCmuReady] = useState(false)
  const [swActive, setSwActive] = useState(false)

  // Hydrate durable IndexedDB backup on iOS PWA if localStorage was ever cleared
  useEffect(() => {
    loadProgressFromIdb().then((idbData) => {
      if (idbData && idbData.totalReviews > progress.totalReviews) {
        setProgress(idbData)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Load 117,489-word offline CMU pronunciation & rhyme table
  useEffect(() => {
    loadCmuDictionary().then((map) => {
      setCmuMap(map)
      setCmuReady(true)
    })
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => setSwActive(true))
        .catch(() => {})
    }
  }, [])

  // Persist progress & sync theme/meta color
  useEffect(() => {
    saveProgress(progress)
    const theme = progress.settings.theme
    document.documentElement.setAttribute('data-theme', theme)
    const metaTheme = document.querySelector('meta[name="theme-color"]')
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        theme === 'night' ? '#121816' : theme === 'sage' ? '#EDF3EE' : '#F7F3EB'
      )
    }
  }, [progress])

  // Stop speech when switching tabs
  useEffect(() => {
    stopSpeaking()
  }, [tab])

  const markStudyDay = (prev: UserProgress): string[] => {
    const today = todayDateStr()
    return prev.studyDays.includes(today) ? prev.studyDays : [...prev.studyDays, today]
  }

  const handleUpdateSettings = (patch: Partial<UserSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }))
  }

  const handleSetAmbient = (mode: AmbientSound) => {
    ambientEngine.setMode(mode)
    handleUpdateSettings({ ambient: mode })
  }

  const handleAddToDeck = (word: string, customZh?: string) => {
    const key = word.toLowerCase().trim()
    if (!key) return
    setProgress((prev) => {
      const existing = prev.srsDeck[key]
      if (existing) {
        return {
          ...prev,
          srsDeck: {
            ...prev.srsDeck,
            [key]: { ...existing, customZh: customZh || existing.customZh },
          },
        }
      }
      return {
        ...prev,
        studyDays: markStudyDay(prev),
        srsDeck: { ...prev.srsDeck, [key]: createSrsCard(key, customZh) },
      }
    })
  }

  const handleRateCard = (word: string, rating: ReviewRating) => {
    const key = word.toLowerCase().trim()
    setProgress((prev) => {
      const card = prev.srsDeck[key]
      if (!card) return prev
      const updated = reviewSrsCard(card, rating)
      const today = todayDateStr()
      const sameDay = prev.lastStudyDate === today
      return {
        ...prev,
        reviewedToday: sameDay ? prev.reviewedToday + 1 : 1,
        lastStudyDate: today,
        totalReviews: prev.totalReviews + 1,
        studyDays: markStudyDay(prev),
        srsDeck: { ...prev.srsDeck, [key]: updated },
      }
    })
  }

  const handleBatchAddLevel = (level: CefrLevel): number => {
    const targets = CORE_LEXICON.filter((e) => e.level === level)
    let addedCount = 0
    setProgress((prev) => {
      const nextDeck = { ...prev.srsDeck }
      for (const entry of targets) {
        const k = entry.word.toLowerCase()
        if (!nextDeck[k]) {
          nextDeck[k] = createSrsCard(k)
          addedCount += 1
        }
      }
      return { ...prev, srsDeck: nextDeck, studyDays: markStudyDay(prev) }
    })
    return addedCount
  }

  const handleCompletePhonics = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      studyDays: markStudyDay(prev),
      completedPhonics: prev.completedPhonics.includes(id)
        ? prev.completedPhonics
        : [...prev.completedPhonics, id],
    }))
  }

  const handleCompleteLogic = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      studyDays: markStudyDay(prev),
      completedLogic: prev.completedLogic.includes(id)
        ? prev.completedLogic
        : [...prev.completedLogic, id],
    }))
  }

  const handleUpdateProfile = (patch: Partial<LearningProfile>) => {
    setProgress((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }))
  }

  const handleCompleteRehab = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      studyDays: markStudyDay(prev),
      completedRehab: prev.completedRehab.includes(id)
        ? prev.completedRehab
        : [...prev.completedRehab, id],
    }))
  }

  const handleSavePassage = (passage: CustomPassage) => {
    setProgress((prev) => ({
      ...prev,
      studyDays: markStudyDay(prev),
      customPassages: [passage, ...prev.customPassages.filter((p) => p.id !== passage.id)],
    }))
  }

  const handleDeletePassage = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      customPassages: prev.customPassages.filter((p) => p.id !== id),
    }))
  }

  const handleCompleteShadowing = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      studyDays: markStudyDay(prev),
      completedShadowing: prev.completedShadowing.includes(id)
        ? prev.completedShadowing
        : [...prev.completedShadowing, id],
    }))
  }

  const handleSaveWork = (work: NotebookWork) => {
    setProgress((prev) => ({
      ...prev,
      studyDays: markStudyDay(prev),
      notebook: [work, ...prev.notebook.filter((w) => w.id !== work.id)],
    }))
  }

  const handleDeleteWork = (id: string) => {
    setProgress((prev) => ({
      ...prev,
      notebook: prev.notebook.filter((w) => w.id !== id),
    }))
  }

  const handleOpenWordInDecoder = (word: string) => {
    setDecoderSeedWord(word)
    setTab('decode')
  }

  const handleNavigate = (nextTab: MainTab, sub?: string) => {
    if (nextTab === 'learn' && sub) {
      setLearnInitialSub(sub as typeof learnInitialSub)
    }
    setTab(nextTab)
  }

  const navItems: { id: MainTab; label: string; icon: typeof Compass }[] = [
    { id: 'today', label: '今日', icon: Compass },
    { id: 'decode', label: '拆词', icon: Search },
    { id: 'learn', label: '课程', icon: BookOpen },
    { id: 'write', label: '写作诗社', icon: Feather },
    { id: 'review', label: '复习', icon: RefreshCw },
  ]

  return (
    <div className="min-h-full flex flex-col max-w-md mx-auto relative">
      {/* Main Scrollable Viewport */}
      <main className="flex-1 px-4 safe-top pb-24">
        {tab === 'today' && (
          <TodayView
            progress={progress}
            cmuCount={cmuMap?.size ?? 0}
            onNavigate={handleNavigate}
            onSetAmbient={handleSetAmbient}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenWordInDecoder={handleOpenWordInDecoder}
          />
        )}

        {tab === 'decode' && (
          <DecoderView
            key={decoderSeedWord}
            cmuMap={cmuMap}
            cmuReady={cmuReady}
            progress={progress}
            initialWord={decoderSeedWord}
            onAddToDeck={handleAddToDeck}
            onRecordDecode={() =>
              setProgress((prev) => ({
                ...prev,
                totalWordsDecoded: prev.totalWordsDecoded + 1,
                studyDays: markStudyDay(prev),
              }))
            }
          />
        )}

        {tab === 'learn' && (
          <LearnView
            key={learnInitialSub}
            cmuMap={cmuMap}
            progress={progress}
            initialSubTab={learnInitialSub}
            onCompletePhonics={handleCompletePhonics}
            onCompleteLogic={handleCompleteLogic}
            onCompleteShadowing={handleCompleteShadowing}
            onCompleteRehab={handleCompleteRehab}
            onSavePassage={handleSavePassage}
            onDeletePassage={handleDeletePassage}
            onAddToDeck={handleAddToDeck}
            onOpenWordInDecoder={handleOpenWordInDecoder}
            onJumpFromMethod={(target) => {
              if (target.word) setDecoderSeedWord(target.word)
              handleNavigate(target.tab, target.sub)
            }}
          />
        )}

        {tab === 'write' && (
          <WriteView
            cmuMap={cmuMap}
            progress={progress}
            onSaveWork={handleSaveWork}
            onDeleteWork={handleDeleteWork}
          />
        )}

        {tab === 'review' && (
          <ReviewView
            cmuMap={cmuMap}
            progress={progress}
            onRateCard={handleRateCard}
            onBatchAddLevel={handleBatchAddLevel}
            onOpenWordInDecoder={handleOpenWordInDecoder}
          />
        )}
      </main>

      {/* Bottom iPhone 16 Frosted Tab Bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 safe-bottom"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg) 82%, transparent)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          borderTop: '0.5px solid var(--border-strong)',
        }}
      >
        <div className="max-w-md mx-auto grid grid-cols-5 px-2 pt-2 pb-1">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = tab === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className="pill-btn flex flex-col items-center justify-center gap-0.5 py-1"
                style={{ color: active ? 'var(--accent)' : 'var(--ink-faint)' }}
              >
                <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2 : 1.5} />
                <span className={`text-[10px] tracking-tight ${active ? 'font-semibold' : 'font-normal'}`}>
                  {label}
                </span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Settings & Personalization Drawer */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        progress={progress}
        cmuCount={cmuMap?.size ?? 0}
        swActive={swActive}
        onUpdateSettings={handleUpdateSettings}
        onUpdateProfile={handleUpdateProfile}
        onImportProgress={(imported) => setProgress(imported)}
      />
    </div>
  )
}

export default App
