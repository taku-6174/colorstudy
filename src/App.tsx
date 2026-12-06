import { useEffect, useState } from 'react'
import { findUnit } from './content'
import { showsTabBar, useRoute, type Route } from './router'
import { progress, settings } from './state/progress'
import { ChapterPage } from './screens/Chapter'
import { Endless } from './screens/Endless'
import { Game } from './screens/Game'
import { HexGame } from './screens/HexGame'
import { Lab, LabList } from './screens/Labs'
import { Learn } from './screens/Learn'
import { Lesson } from './screens/Lesson'
import { Notes } from './screens/Notes'
import { Practice, ThemePage } from './screens/Practice'
import { Quiz } from './screens/Quiz'
import { ReviewPlay } from './screens/ReviewPlay'
import { Account, Settings, Terms } from './screens/Settings'
import { Exam, ExamRun, FieldRun } from './screens/Exam'
import { Shop } from './screens/Shop'
import { Consent, Title } from './screens/Title'
import { CodeLook, PickPhoto } from './screens/Tools'
import { UnitPage } from './screens/UnitPage'
import { Zukan, ZukanQuiz } from './screens/Zukan'

function Screen({ r }: { r: Route }) {
  switch (r.name) {
    case 'learn':
      return <Learn />
    case 'chapter':
      return <ChapterPage grade={r.grade} ch={r.ch} />
    case 'practice':
      return <Practice />
    case 'theme':
      return <ThemePage theme={r.theme} />
    case 'endless':
      return <Endless key={`${r.theme}${r.kind}${r.level}`} theme={r.theme} kind={r.kind} level={r.level} />
    case 'hex':
      return <HexGame />
    case 'labs':
      return <LabList />
    case 'lab':
      return <Lab key={r.lab} lab={r.lab} arg={r.arg} />
    case 'zukan':
      return <Zukan />
    case 'zukanQuiz':
      return <ZukanQuiz key={r.grade} grade={r.grade} />
    case 'pick':
      return <PickPhoto />
    case 'code':
      return <CodeLook key={r.hex} hex={r.hex} />
    case 'notes':
      return <Notes tab={r.tab} />
    case 'reviewPlay':
      return <ReviewPlay />
    case 'settings':
      return <Settings />
    case 'terms':
      return <Terms tab={r.tab} />
    case 'account':
      return <Account />
    case 'shop':
      return <Shop />
    case 'exam':
      return <Exam grade={r.grade} />
    case 'examRun':
      return <ExamRun key={r.grade} grade={r.grade} />
    case 'field':
      return <FieldRun key={`${r.grade}-${r.ch}`} grade={r.grade} ch={r.ch} />
  }
  const unit = findUnit(r.unit)
  if (!unit) return <Learn />
  switch (r.name) {
    case 'unit':
      return <UnitPage unit={unit} />
    case 'lesson':
      return <Lesson key={r.page} unit={unit} page={r.page} />
    case 'quiz':
      return <Quiz key={unit.id} unit={unit} />
    case 'game': {
      const stage = unit.games.find((g) => g.id === r.stage)
      return stage ? <Game key={stage.id} unit={unit} stage={stage} /> : <UnitPage unit={unit} />
    }
  }
}

const SEEN = 'colorstudy-title-seen'

// お試し版（VITE_DEMO_START=1 でビルド）は、開くたびにタイトル → 同意 → 3択 から始める。
// 進み具合は消さない。
const DEMO_START = import.meta.env.VITE_DEMO_START === '1'
if (DEMO_START) {
  settings.update({ agreedTerms: 0 })
  try {
    sessionStorage.removeItem(SEEN)
  } catch {
    /* 使えなくても進める */
  }
  if (location.hash && location.hash !== '#/') history.replaceState(null, '', location.pathname + location.search)
}

export default function App() {
  const r = useRoute()
  // 「続きから」用に、最後に開いたパートを覚えておく
  const unitId = 'unit' in r && findUnit(r.unit) ? r.unit : null
  useEffect(() => {
    if (unitId) progress.visitUnit(unitId)
  }, [unitId])
  // タイトル画面はアプリを開いたときだけ出す（同じタブで画面を移るときは出さない）
  const [title, setTitle] = useState(() => {
    try {
      return !sessionStorage.getItem(SEEN)
    } catch {
      return true
    }
  })
  const start = () => {
    setTitle(false)
    try {
      sessionStorage.setItem(SEEN, '1')
    } catch {
      /* 保存できなくても進める */
    }
  }
  return (
    <>
      <main className={`wrap${showsTabBar(r) ? ' has-tab' : ''}`}>
        <Screen r={r} />
      </main>
      {title ? <Title onStart={start} /> : <Consent />}
    </>
  )
}
