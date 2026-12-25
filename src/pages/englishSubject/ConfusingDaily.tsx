import LearnToday from '../../components/LearnToday'
import { CONFUSING_SETS } from '../../data/confusingWords'
import { CONFUSING_BANK, CONFUSING_TOPIC, confusingStore } from '../../lib/englishSubject/confusing'
import ConfusingCard from './ConfusingCard'
import { BASE } from './shared'

const ITEMS = CONFUSING_SETS.map((set) => ({ n: set.id, id: set.id, word: set.words.map((w) => w.word).join(' / '), set }))

/** Ten random sets of confusing words a day, the same ones until midnight. */
export default function ConfusingDaily() {
  return (
    <LearnToday
      items={ITEMS}
      store={confusingStore}
      favoritesKey={CONFUSING_BANK}
      backTo={`${BASE}/${CONFUSING_TOPIC}`}
      backLabel="Homophones & Confusing Words"
      title="Today's 10 confusing pairs"
      noun="pair"
      nounPlural="pairs"
      fixed
      renderCard={(item, fav) => <ConfusingCard set={item.set} isFavorite={fav.isFavorite} favoritedAt={fav.favoritedAt} onToggle={fav.onToggle} />}
      nextLinks={[{ to: `${BASE}/${CONFUSING_TOPIC}/revise`, label: '⭐ Revise favourites' }]}
    />
  )
}
