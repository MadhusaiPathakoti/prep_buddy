import { useCallback, useMemo, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import type { BankEntry } from '../../lib/editorial/banks'
import { blankRounds, canPair, gameEntries, LADDER_TIMES, ladderBest, ladderGameId, MATCH_MODES, oddRounds, pairRounds, readSelection, selectionQuery, type BlankRound, type MatchMode, type OddRound, type Pair, type Selection } from '../../lib/editorial/games'
import { PV_GAMES, pvGameById, pvHistoryId, pvPlayable, recallRounds, type PvGameId } from '../../lib/perfection/games'
import { getSummary } from '../../lib/storage'
import ChecklistShell from '../checklist/ChecklistShell'
import { GameResult } from '../editorial/games/common'
import GameSetup, { Choice } from '../editorial/games/GameSetup'
import OddOneOutGame from '../editorial/games/OddOneOut'
import { MatchGame, MemoryGame } from '../editorial/games/PairGames'
import { FillBlanksGame, MeaningRecallGame, type Finished } from '../editorial/games/TypedGames'
import WordLadderGame from '../editorial/games/WordLadder'
import { PV_BASE } from './shared'
import { usePvGamePool } from './usePerfection'

const GAMES_BASE = `${PV_BASE}/games`
/** Best scores of this section's ladder are kept apart from Daily Editorial's. */
const SECTION = 'perfection'
const noPicture = () => undefined

/** `/games` lists the revision games; `/games/:game` sets one up and plays it. */
export default function PerfectionGame() {
  const { game: id } = useParams()
  const game = pvGameById(id)
  if (id && !game) return <Navigate to={GAMES_BASE} replace />
  return (
    <ChecklistShell
      backTo={game ? GAMES_BASE : PV_BASE}
      backLabel={game ? 'Revision games' : 'Perfection Vocab'}
      title={game ? `${game.icon} ${game.title}` : 'Revision games'}
      intro={game ? game.text : 'Six ways to revise your words. Pick your bank or any uploaded days, and a period, before you start.'}
      signInTitle="Sign in to practise your Perfection Vocab"
    >
      {(uid) => (game ? <Play key={game.id} uid={uid} game={game.id} /> : <Hub />)}
    </ChecklistShell>
  )
}

function Hub() {
  const [params] = useSearchParams()
  const query = params.toString()
  const status = (g: PvGameId) => {
    if (g === 'word-ladder') {
      const best = Math.max(...LADDER_TIMES.map((t) => ladderBest(t, SECTION)))
      return best ? `Best score ${best}` : 'Not played yet'
    }
    const summary = getSummary(pvHistoryId(g))
    return summary?.sessionsPlayed ? `Played ${summary.sessionsPlayed}× · best ${summary.bestAccuracy}%` : 'Not played yet'
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {PV_GAMES.map((g) => (
        <li key={g.id}>
          <Link to={`${GAMES_BASE}/${g.id}${query ? `?${query}` : ''}`} className="flex h-full flex-col rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 transition hover:ring-indigo-300">
            <span className="text-3xl" aria-hidden>
              {g.icon}
            </span>
            <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100">{g.title}</h2>
            <p className="mt-1 flex-1 text-sm text-slate-500 dark:text-slate-400">{g.text}</p>
            <p className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400">{status(g.id)} →</p>
          </Link>
        </li>
      ))}
    </ul>
  )
}

type Built =
  | { game: 'fill-blanks'; rounds: BlankRound[] }
  | { game: 'meaning-recall'; rounds: BankEntry[] }
  | { game: 'odd-one-out'; rounds: OddRound[] }
  | { game: 'match'; rounds: Pair[][]; mode: MatchMode }
  | { game: 'memory'; rounds: Pair[]; mode: MatchMode }
  | { game: 'word-ladder'; seconds: number }

const COUNTS: Partial<Record<PvGameId, number[]>> = { 'fill-blanks': [10, 15, 20, 30], 'meaning-recall': [10, 15, 20, 30], 'odd-one-out': [5, 10, 15, 20] }

function Play({ uid, game }: { uid: string; game: PvGameId }) {
  const [params, setParams] = useSearchParams()
  const selection = useMemo(() => readSelection(params), [params])
  const setSelection = (s: Selection) => setParams(new URLSearchParams(selectionQuery(s)), { replace: true })
  const pool = usePvGamePool(uid, selection)
  const entries = useMemo(() => (pool.days ? gameEntries(pool.days, []) : null), [pool.days])

  const [settings, setSettings] = useState({ count: 10, mode: 'meaning' as MatchMode, rounds: 3, pairs: 6, seconds: 60 })
  const set = (patch: Partial<typeof settings>) => setSettings((s) => ({ ...s, ...patch }))
  const [phase, setPhase] = useState<'setup' | 'playing' | 'done'>('setup')
  const [built, setBuilt] = useState<Built | null>(null)
  const [result, setResult] = useState<(Finished & { moves?: number }) | null>(null)
  const [round, setRound] = useState(0)
  const [note, setNote] = useState('')

  const pairs = game === 'match' || game === 'memory'
  const enough = (m: MatchMode) => (entries?.filter((e) => canPair(e, m)).length ?? 0) >= 3
  const mode: MatchMode = enough(settings.mode) ? settings.mode : 'meaning'
  const pairable = entries?.filter((e) => canPair(e, mode)).length ?? 0
  const available = !entries ? null : pairs ? (pairable >= 3 ? pairable : 0) : pvPlayable(game, entries)

  function build(from: BankEntry[]): Built {
    if (game === 'fill-blanks') return { game, rounds: blankRounds(from, settings.count) }
    if (game === 'meaning-recall') return { game, rounds: recallRounds(from, settings.count) }
    if (game === 'odd-one-out') return { game, rounds: oddRounds(from, settings.count) }
    if (game === 'match') return { game, rounds: pairRounds(from, mode, settings.rounds, 5), mode }
    if (game === 'memory') return { game, rounds: pairRounds(from, mode, 1, settings.pairs)[0] ?? [], mode }
    return { game, seconds: settings.seconds }
  }

  function start() {
    if (!entries) return
    const next = build(entries)
    if (next.game !== 'word-ladder' && next.rounds.length === 0) {
      setNote('Not enough words for this game with these choices. Pick more days.')
      setPhase('setup')
      return
    }
    setNote('')
    setBuilt(next)
    setResult(null)
    setRound((n) => n + 1)
    setPhase('playing')
  }

  const finish = useCallback((f: Finished & { moves?: number }) => {
    setResult(f)
    setPhase('done')
  }, [])
  const quit = () => setPhase('setup')

  if (phase === 'playing' && built) {
    const common = { onQuit: quit, onDone: finish }
    return (
      <div key={round}>
        {built.game === 'fill-blanks' && <FillBlanksGame rounds={built.rounds} picture={noPicture} {...common} />}
        {built.game === 'meaning-recall' && <MeaningRecallGame entries={built.rounds} {...common} />}
        {built.game === 'odd-one-out' && <OddOneOutGame rounds={built.rounds} {...common} />}
        {built.game === 'match' && <MatchGame rounds={built.rounds} mode={built.mode} picture={noPicture} {...common} />}
        {built.game === 'memory' && <MemoryGame pairs={built.rounds} mode={built.mode} picture={noPicture} {...common} />}
        {built.game === 'word-ladder' && pool.days && entries && <WordLadderGame days={pool.days} kinds={['vocab']} entries={entries} seconds={built.seconds} section={SECTION} {...common} />}
      </div>
    )
  }

  if (phase === 'done' && result && built) {
    const ladder = built.game === 'word-ladder'
    const stats = ladder
      ? [
          { label: 'Score', value: String(result.score) },
          { label: 'Best', value: String(Math.max(result.score, ladderBest(built.seconds, SECTION))) },
        ]
      : built.game === 'memory'
        ? [{ label: 'Moves', value: String(result.moves ?? 0) }]
        : built.game === 'fill-blanks' || built.game === 'meaning-recall'
          ? [{ label: 'Points', value: String(result.score) }]
          : []
    return (
      <GameResult
        key={round}
        gameId={ladder ? ladderGameId(built.seconds, SECTION) : pvHistoryId(built.game)}
        title={ladder ? `Time! You scored ${result.score}` : result.outcomes.every((o) => o.right) ? 'Perfect round! 🎯' : 'Round complete'}
        outcomes={result.outcomes}
        timeMs={result.timeMs}
        stats={stats}
        score={ladder ? result.score : undefined}
        onAgain={start}
        onSetup={quit}
      />
    )
  }

  return (
    <div>
      {note && (
        <p role="alert" className="mb-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
          {note}
        </p>
      )}
      <GameSetup selection={selection} onChange={setSelection} pool={pool} wordsOnly available={available} unit={pairs || game === 'word-ladder' ? 'words' : 'rounds'} onStart={start}>
        {COUNTS[game] && <Choice label={game === 'fill-blanks' ? 'Sentences' : game === 'meaning-recall' ? 'Words' : 'Rounds'} value={settings.count} options={COUNTS[game].map((n) => ({ id: n, label: String(n) }))} onChange={(n) => set({ count: n })} />}
        {pairs && <Choice label="Match each word with its" value={mode} options={MATCH_MODES.filter((m) => m.id !== 'picture').map((m) => ({ ...m, disabled: !enough(m.id) }))} onChange={(m) => set({ mode: m })} />}
        {game === 'match' && <Choice label="Rounds of 5 pairs" value={settings.rounds} options={[1, 2, 3, 5].map((n) => ({ id: n, label: String(n) }))} onChange={(n) => set({ rounds: n })} />}
        {game === 'memory' && <Choice label="Pairs on the board" value={settings.pairs} options={[6, 8, 10].map((n) => ({ id: n, label: `${n} pairs` }))} onChange={(n) => set({ pairs: n })} />}
        {game === 'word-ladder' && (
          <Choice
            label="Time"
            value={settings.seconds}
            options={LADDER_TIMES.map((n) => {
              const best = ladderBest(n, SECTION)
              return { id: n, label: `${n} seconds${best ? ` (best ${best})` : ''}` }
            })}
            onChange={(n) => set({ seconds: n })}
          />
        )}
      </GameSetup>
    </div>
  )
}
