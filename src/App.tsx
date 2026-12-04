import { findUnit } from './content'
import { useRoute } from './router'
import { Game } from './screens/Game'
import { Home } from './screens/Home'
import { Lesson } from './screens/Lesson'
import { Notes } from './screens/Notes'
import { Quiz } from './screens/Quiz'
import { UnitPage } from './screens/UnitPage'

function Screen() {
  const r = useRoute()
  if (r.name === 'home') return <Home />
  if (r.name === 'notes') return <Notes />
  const unit = findUnit(r.unit)
  if (!unit) return <Home />
  switch (r.name) {
    case 'unit':
      return <UnitPage unit={unit} />
    case 'lesson':
      return <Lesson key={r.page} unit={unit} page={r.page} />
    case 'quiz':
      return <Quiz unit={unit} />
    case 'game': {
      const stage = unit.games.find((g) => g.id === r.stage)
      return stage ? <Game key={stage.id} unit={unit} stage={stage} /> : <UnitPage unit={unit} />
    }
  }
}

export default function App() {
  return (
    <>
      <div className="spec" aria-hidden />
      <main className="wrap">
        <Screen />
      </main>
    </>
  )
}
