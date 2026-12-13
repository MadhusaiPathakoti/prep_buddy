import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import DiRunner from '../../components/di/DiRunner'
import { Section, TagChips, pill } from '../../components/di/ui'
import { filterIndex, loadBankIndex, loadBankSets } from '../../lib/di/bank'
import { generateSets, MAX_PER_SET } from '../../lib/di/generate'
import { getFavouriteSetIds, getPlayed, listMine } from '../../lib/di/store'
import { DI_TAGS, GENERATABLE_TAGS, type DiDifficulty, type DiExam, type DiIndexEntry, type DiSet, type DiTag } from '../../lib/di/types'

type Source = 'bank' | 'new' | 'mine' | 'favs'
type Level = DiDifficulty | 'mixed'
type Exam = DiExam | 'both'

const EXAMS: { id: Exam; label: string }[] = [
  { id: 'pre', label: 'Prelims' },
  { id: 'mains', label: 'Mains' },
  { id: 'both', label: 'Both' },
]

const SOURCES: { id: Source; label: string; blurb: string }[] = [
  { id: 'new', label: 'New (generated)', blurb: 'Fresh sets built on the spot. Keep the ones you like in My DI bank.' },
  { id: 'bank', label: 'DI bank', blurb: 'Sets from your PDFs, unattempted ones first.' },
  { id: 'mine', label: 'My DI bank', blurb: 'Generated sets you kept.' },
  { id: 'favs', label: 'Favourites', blurb: 'Sets you starred.' },
]
const SET_COUNTS = [1, 2, 3, 5, 8, 10]
const PER_SET = [3, 4, 5, 6, 8]

function shuffle<T>(a: T[]): T[] {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Bank sets are all prelims sets; a generated set says which level it was built for (none = prelims). */
const examOf = (s: DiSet | DiIndexEntry): DiExam => ('exam' in s && s.exam) || 'pre'

const matches = (s: DiSet | DiIndexEntry, tags: DiTag[], level: Level, exam: Exam) =>
  (tags.length === 0 || s.tags.some((t) => tags.includes(t))) &&
  (exam === 'both' || examOf(s) === exam) &&
  // the difficulty choice is a prelims one: mains sets pass it
  (level === 'mixed' || examOf(s) === 'mains' || s.difficulty === level)

export default function DiHome() {
  const [source, setSource] = useState<Source>('new')
  // a card elsewhere (Maths > Data Analysis) can open this page on one type: /maths/di?tag=probability
  const [params] = useSearchParams()
  const [tags, setTags] = useState<DiTag[]>(() => params.getAll('tag').filter((t): t is DiTag => (DI_TAGS as string[]).includes(t)))
  const [level, setLevel] = useState<Level>('mixed')
  const [exam, setExam] = useState<Exam>('pre')
  const [sets, setSets] = useState(3)
  const [perSet, setPerSet] = useState(5)
  const [index, setIndex] = useState<DiIndexEntry[] | null>(null)
  const [round, setRound] = useState<DiSet[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    void loadBankIndex().then(setIndex)
  }, [])

  const bankMatches = useMemo(() => (index && exam !== 'mains' ? filterIndex(index, { tags, difficulty: level === 'mixed' ? 'any' : level, sources: [] }) : []), [index, tags, level, exam])
  const available =
    source === 'bank' ? bankMatches.length : source === 'mine' ? listMine().filter((s) => matches(s, tags, level, exam)).length : source === 'favs' ? 0 : null

  async function start() {
    setBusy(true)
    setMessage('')
    try {
      let picked: DiSet[] = []
      if (source === 'new') {
        picked = generateSets({ tags, exam, difficulty: level, sets, perSet })
      } else if (source === 'bank') {
        const played = getPlayed()
        const fresh = shuffle(bankMatches.filter((e) => !played[e.id]))
        const seen = shuffle(bankMatches.filter((e) => played[e.id]))
        picked = await loadBankSets([...fresh, ...seen].slice(0, sets))
      } else if (source === 'mine') {
        picked = shuffle(listMine().filter((s) => matches(s, tags, level, exam))).slice(0, sets)
      } else {
        const favs = getFavouriteSetIds()
        const mine = listMine().filter((s) => favs.has(s.id) && matches(s, tags, level, exam))
        const bank = (index ?? []).filter((e) => favs.has(e.id) && matches(e, tags, level, exam))
        const bankSets = await loadBankSets(bank)
        picked = shuffle([...mine, ...bankSets]).slice(0, sets)
      }
      // for stored sets, "questions per set" takes the first few questions
      if (source !== 'new') picked = picked.map((s) => (perSet < s.questions.length ? { ...s, questions: s.questions.slice(0, perSet) } : s))
      if (picked.length === 0) {
        setMessage(
          source === 'bank'
            ? exam === 'mains'
              ? 'The DI bank holds prelims sets only. Choose Prelims or Both, or generate Mains sets with “New (generated)”.'
              : index && index.length === 0
                ? 'The DI bank is not installed on this build.'
                : 'No bank set matches those choices. Try other types or any level.'
            : source === 'mine'
              ? 'Nothing in My DI bank matches yet. Generate a set and press “Add to My DI bank”.'
              : source === 'favs'
                ? 'No favourite sets match yet. Star a set in its review.'
                : 'Could not build a set. Try again.',
        )
        return
      }
      setRound(picked)
    } finally {
      setBusy(false)
    }
  }

  if (round) return <DiRunner key={round.map((s) => s.id).join()} sets={round} onExit={() => setRound(null)} />

  const info = SOURCES.find((s) => s.id === source)!
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link to="/maths" className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← Maths
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-slate-100">Data Interpretation</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        Study the data (table, line graph, bar graph, pie chart, radar / spider chart, mixed charts, caselet, Venn-style overlapping groups or a table with missing values) and answer a set of
        questions, at Prelims or Mains level. After each set you get the table worked out from the data, every solution, and a shortcut for each question.
      </p>
      <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
        <Link to="/maths/di/browse?view=bank">Browse the bank →</Link>
        <Link to="/maths/di/browse?view=mine">My DI bank →</Link>
        <Link to="/maths/di/browse?view=favs">Favourites →</Link>
      </div>

      <div className="mt-8 rounded-3xl bg-white dark:bg-slate-800 p-6 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
        <Section title="Practice from">
          {SOURCES.map((s) => (
            <button key={s.id} onClick={() => setSource(s.id)} className={pill(source === s.id)}>
              {s.label}
            </button>
          ))}
        </Section>
        <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">{info.blurb}</p>

        <Section
          title="Exam level"
          hint={
            exam === 'pre'
              ? 'Prelims: the numbers are on the chart; read, then compute (choose the difficulty below).'
              : exam === 'mains'
                ? 'Mains (SBI PO Mains style): the data is split across a chart and a paragraph or a second chart, shown as percentages, ratios or ?-cells, and most questions take several steps.'
                : 'A mix of Prelims and Mains sets.'
          }
        >
          {EXAMS.map((e) => (
            <button key={e.id} onClick={() => setExam(e.id)} className={pill(exam === e.id)}>
              {e.label}
            </button>
          ))}
        </Section>

        <Section
          title="Type of data"
          hint={source === 'new' ? 'Pick one or more, or leave on “All types” for a mix. Mixed = two different charts (or a chart and a table) that must be read together.' : undefined}
        >
          <TagChips value={tags} onChange={setTags} available={source === 'new' ? GENERATABLE_TAGS : undefined} />
        </Section>

        {exam !== 'mains' && (
          <Section
            title={exam === 'both' ? 'Difficulty (Prelims sets)' : 'Difficulty'}
            hint="New sets: easy = percentages, averages and ratios from the data; medium = adds totals across series, shares and comparisons, often on data you must derive first; hard = two-step questions that combine values, apply changes, then compare. Bank sets are graded by the length of their working."
          >
            {(['mixed', 'easy', 'medium', 'hard'] as Level[]).map((l) => (
              <button key={l} onClick={() => setLevel(l)} className={pill(level === l)}>
                {l === 'mixed' ? 'Any / mixed' : l[0].toUpperCase() + l.slice(1)}
              </button>
            ))}
          </Section>
        )}

        <Section title="Number of sets">
          {SET_COUNTS.map((c) => (
            <button key={c} onClick={() => setSets(c)} className={pill(sets === c)}>
              {c}
            </button>
          ))}
        </Section>

        <Section
          title="Questions per set"
          hint={source === 'new' ? `Up to ${MAX_PER_SET}; some types top out lower and give fewer.` : 'Takes the first few questions of each set (bank sets have 4 to 7).'}
        >
          {PER_SET.map((c) => (
            <button key={c} onClick={() => setPerSet(c)} className={pill(perSet === c)}>
              {c}
            </button>
          ))}
        </Section>

        {available !== null && source !== 'favs' && (
          <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
            {available} {available === 1 ? 'set matches' : 'sets match'} these choices.
          </p>
        )}
        {message && <p className="mt-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">{message}</p>}
        <button
          onClick={() => void start()}
          disabled={busy}
          className="mt-6 w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99] disabled:opacity-60"
        >
          {busy ? 'Preparing…' : `Start · ${sets} ${sets === 1 ? 'set' : 'sets'} · ${perSet} questions each`}
        </button>
      </div>
    </div>
  )
}
