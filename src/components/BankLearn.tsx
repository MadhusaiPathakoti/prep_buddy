import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import BankEntryCard from './BankEntryCard'
import LearnToday, { type LearnItem } from './LearnToday'
import { headwordOf, type BankStudy } from '../lib/bankStudy'
import { useBank } from '../lib/useBank'
import type { BankEntry } from '../lib/types'

type Item = LearnItem & { entry: BankEntry }

/** "Learn today" for a shared bank: random not-yet-learned entries each day, marked learned by the player. */
export default function BankLearn({ study, load }: { study: BankStudy; load: () => Promise<BankEntry[]> }) {
  const { bank, error } = useBank(load)
  // alphabetical by headword, like the books; learned entries are filed under their id
  const items = useMemo<Item[]>(
    () => (bank ?? []).map((entry) => ({ n: entry.id, id: entry.id, word: headwordOf(study, entry), entry })).sort((a, b) => a.word.localeCompare(b.word)),
    [bank, study],
  )

  if (error || !bank) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Link to={study.basePath} className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
          ← {study.title}
        </Link>
        {error ? (
          <p className="mt-6 rounded-lg bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">Could not load the shared bank. Check your connection and try again.</p>
        ) : (
          <p className="mt-6 text-slate-400 dark:text-slate-500">Loading the {study.nounPlural}…</p>
        )}
      </div>
    )
  }
  return (
    <LearnToday
      items={items}
      store={study.learn}
      favoritesKey={study.bankKey}
      backTo={study.basePath}
      backLabel={study.title}
      noun={study.noun}
      nounPlural={study.nounPlural}
      nextLinks={[
        { to: `${study.basePath}/revise`, label: 'Revise favourites' },
        { to: `${study.basePath}/library`, label: 'Open the library' },
      ]}
      renderCard={(item, fav) => <BankEntryCard study={study} entry={item.entry} isFavorite={fav.isFavorite} favoritedAt={fav.favoritedAt} onToggleFavorite={fav.onToggle} />}
    />
  )
}
