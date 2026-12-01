import { Link, useParams } from 'react-router-dom'
import GameCard from '../components/GameCard'
import { sectionById } from '../lib/mathGames'

/** One Maths section opened from its card on the Maths page: its description and all of its games. */
export default function MathsSection() {
  const { section: id = '' } = useParams()
  const section = sectionById(id)

  if (!section) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Link to="/maths" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
          ← Maths
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">That section does not exist</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Pick one from the Maths page.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/maths" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Maths
      </Link>
      <div className="mb-8 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
          <span aria-hidden="true">{section.icon} </span>
          {section.title}
        </h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">{section.blurb}</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {section.games.map((g) => (
          <GameCard key={g.id} game={g} />
        ))}
      </div>
    </div>
  )
}
