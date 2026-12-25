import { useCallback, useMemo, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { getSummary } from '../../../lib/storage'
import { loadSomePictures } from '../../../lib/editorial/api'
import type { BankEntry } from '../../../lib/editorial/banks'
import {
  blankRounds,
  canPair,
  gameById,
  gameEntries,
  GAMES,
  LADDER_TIMES,
  ladderBest,
  ladderGameId,
  MATCH_MODES,
  oddRounds,
  pairRounds,
  picturesOf,
  pictureRounds,
  playable,
  readSelection,
  selectionQuery,
  type BlankRound,
  type GameId,
  type MatchMode,
  type OddRound,
  type Pair,
  type Selection,
} from '../../../lib/editorial/games'
import type { DayPictures } from '../../../lib/editorial/questions'
import { ED_KINDS, type EdKind } from '../../../lib/editorial/types'
import ChecklistShell from '../../checklist/ChecklistShell'
import { ED_BASE } from '../EditorialHome'
import { GameResult, type Outcome } from './common'
import GameSetup, { Choice } from './GameSetup'
import OddOneOutGame from './OddOneOut'
import { MatchGame, MemoryGame } from './PairGames'
import { FillBlanksGame, PictureRecallGame, type Finished } from './TypedGames'
import { useGamePool } from './useGamePool'
import WordLadderGame from './WordLadder'

const GAMES_BASE = `${ED_BASE}/games`
const gameId = (g: GameId) => `editorial-${g}`

/** How long Fill in the Blanks waits for its picture hints. */
const HINT_WAIT_MS = 1500

/** `/games` lists the practice games; `/games/:game` sets one up and plays it. */
export default function EditorialGame() {
  const { game: id } = useParams()
  const game = gameById(id)
  if (id && !game) return <Navigate to={GAMES_BASE} replace />
  return (
    <ChecklistShell
      backTo={game ? GAMES_BASE : ED_BASE}
      backLabel={game ? 'Practice games' : 'Daily Editorial Analysis'}
      title={game ? `${game.icon} ${game.title}` : 'Practice games'}
      intro={game ? game.text : 'Use your editorial words in sentences, pictures and pairs until they come naturally. Every game draws on all your days: pick a period, particular PDFs, and topics before you start.'}
      signInTitle="Sign in to practise your editorial words"
    >
      {(uid) => (game ? <Play key={game.id} uid={uid} game={game.id} /> : <Hub />)}
    </ChecklistShell>
  )
}

function Hub() {
  const [params] = useSearchParams()
  const query = params.toString()
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {GAMES.map((g) => {
        const summary = g.id === 'word-ladder' ? null : getSummary(gameId(g.id))
        const best = g.id === 'word-ladder' ? Math.max(...LADDER_TIMES.map((t) => ladderBest(t))) : 0
        return (
          <li key={g.id}>
            <Link to={`${GAMES_BASE}/${g.id}${query ? `?${query}` : ''}`} className="flex h-full flex-col rounded-3xl bg-white dark:bg-slate-800 p-5 shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 transition hover:ring-indigo-300">
              <span className="text-3xl" aria-hidden>
                {g.icon}
              </span>
              <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-slate-100">{g.title}</h2>
              <p className="mt-1 flex-1 text-sm text-slate-500 dark:text-slate-400">{g.text}</p>
              <p className="mt-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {g.id === 'word-ladder' ? (best ? `Best score ${best}` : 'Not played yet') : summary?.sessionsPlayed ? `Played ${summary.sessionsPlayed}× · best ${summary.bestAccuracy}%` : 'Not played yet'} →
              </p>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

type Built =
  | { game: 'fill-blanks'; rounds: BlankRound[] }
  | { game: 'odd-one-out'; rounds: OddRound[] }
  | { game: 'match'; rounds: Pair[][]; mode: MatchMode }
  | { game: 'memory'; pairs: Pair[]; mode: MatchMode }
  | { game: 'picture-recall'; entries: BankEntry[] }
  | { game: 'word-ladder'; seconds: number }

interface Settings {
  count: number
  mode: MatchMode
  rounds: number
  pairs: number
  seconds: number
}

const COUNTS: Partial<Record<GameId, number[]>> = { 'fill-blanks': [10, 15, 20, 30], 'odd-one-out': [10, 15, 20], 'picture-recall': [10, 15, 20, 30] }

function Play({ uid, game }: { uid: string; game: GameId }) {
  const meta = gameById(game)!
  const [params, setParams] = useSearchParams()
  const selection = useMemo(() => readSelection(params), [params])
  const setSelection = (s: Selection) => setParams(new URLSearchParams(selectionQuery(s)), { replace: true })
  const pool = useGamePool(uid, selection)
  const kinds: EdKind[] = meta.kinds ?? ED_KINDS
  const chosenKinds = selection.kinds.length ? selection.kinds.filter((k) => kinds.includes(k)) : kinds
  const kindsKey = chosenKinds.join(',')
  const entries = useMemo(() => (pool.days ? gameEntries(pool.days, kindsKey.split(',') as EdKind[]) : null), [pool.days, kindsKey])

  const [settings, setSettings] = useState<Settings>({ count: 10, mode: 'meaning', rounds: 3, pairs: 6, seconds: 60 })
  const [phase, setPhase] = useState<'setup' | 'preparing' | 'playing' | 'done'>('setup')
  const [built, setBuilt] = useState<Built | null>(null)
  const [pictures, setPictures] = useState<DayPictures>({})
  const [result, setResult] = useState<(Finished & { moves?: number }) | null>(null)
  const [round, setRound] = useState(0)
  const [note, setNote] = useState('')

  const hasPictures = !!entries?.some((e) => canPair(e, 'picture'))
  const mode: MatchMode = settings.mode === 'picture' && !hasPictures ? 'meaning' : settings.mode
  const pairable = entries ? entries.filter((e) => canPair(e, mode)).length : 0
  const available = entries === null ? null : game === 'match' || game === 'memory' ? (pairable >= 3 ? pairable : 0) : playable(game, entries)
  const picture = useCallback((e: BankEntry) => (e.img ? pictures[e.date]?.[e.img] : undefined), [pictures])

  async function start() {
    if (!entries || !pool.days) return
    let next: Built
    let needPictures: BankEntry[] = []
    if (game === 'fill-blanks') {
      const rounds = blankRounds(entries, settings.count)
      next = { game, rounds }
      needPictures = rounds.map((r) => r.entry)
    } else if (game === 'odd-one-out') next = { game, rounds: oddRounds(entries, settings.count) }
    else if (game === 'match') {
      const rounds = pairRounds(entries, mode, settings.rounds, 5)
      next = { game, rounds, mode }
      if (mode === 'picture') needPictures = rounds.flat().map((p) => p.entry)
    } else if (game === 'memory') {
      const [pairs = []] = pairRounds(entries, mode, 1, settings.pairs)
      next = { game, pairs, mode }
      if (mode === 'picture') needPictures = pairs.map((p) => p.entry)
    } else if (game === 'picture-recall') {
      const chosen = pictureRounds(entries, settings.count + 5) // a few spare, in case a picture cannot be loaded
      next = { game, entries: chosen }
      needPictures = chosen
    } else next = { game, seconds: settings.seconds }

    // only this game's pictures, not every picture of the days they come from
    const want = picturesOf(needPictures)
    let loaded = pictures
    if (Object.keys(want).length) {
      setPhase('preparing')
      const load = loadSomePictures(uid, want)
      // in Fill in the Blanks a picture is only one of the hints, so a slow connection does not hold the game up
      loaded = game === 'fill-blanks' ? await Promise.race([load, new Promise<DayPictures>((r) => setTimeout(() => r({}), HINT_WAIT_MS))]) : await load
      setPictures(loaded)
    }
    const has = (e: BankEntry) => !!(e.img && loaded[e.date]?.[e.img])
    // a picture that could not be loaded drops its round rather than showing an empty frame
    if (next.game === 'picture-recall') next = { ...next, entries: next.entries.filter(has).slice(0, settings.count) }
    if (next.game === 'match' && next.mode === 'picture') next = { ...next, rounds: next.rounds.map((r) => r.filter((p) => has(p.entry))).filter((r) => r.length >= 2) }
    if (next.game === 'memory' && next.mode === 'picture') next = { ...next, pairs: next.pairs.filter((p) => has(p.entry)) }

    const size = next.game === 'fill-blanks' || next.game === 'odd-one-out' ? next.rounds.length : next.game === 'match' ? next.rounds.length : next.game === 'memory' ? next.pairs.length : next.game === 'picture-recall' ? next.entries.length : 1
    if (size === 0 || (next.game === 'memory' && next.pairs.length < 3)) {
      setNote('Not enough cards for this game with these choices. Pick more days or other topics.')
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
        {built.game === 'fill-blanks' && <FillBlanksGame rounds={built.rounds} picture={picture} {...common} />}
        {built.game === 'odd-one-out' && <OddOneOutGame rounds={built.rounds} {...common} />}
        {built.game === 'match' && <MatchGame rounds={built.rounds} mode={built.mode} picture={picture} {...common} />}
        {built.game === 'memory' && <MemoryGame pairs={built.pairs} mode={built.mode} picture={picture} {...common} />}
        {built.game === 'picture-recall' && <PictureRecallGame entries={built.entries} picture={picture} {...common} />}
        {built.game === 'word-ladder' && pool.days && entries && <WordLadderGame days={pool.days} kinds={chosenKinds} entries={entries} seconds={built.seconds} {...common} />}
      </div>
    )
  }

  if (phase === 'done' && result && built) {
    const outcomes: Outcome[] = result.outcomes
    const extra =
      built.game === 'word-ladder'
        ? [
            { label: 'Score', value: String(result.score) },
            { label: 'Best', value: String(Math.max(result.score, ladderBest(built.seconds))) },
          ]
        : built.game === 'memory'
          ? [{ label: 'Moves', value: String(result.moves ?? 0) }]
          : built.game === 'fill-blanks' || built.game === 'picture-recall'
            ? [{ label: 'Points', value: String(result.score) }]
            : []
    return (
      <GameResult
        key={round}
        gameId={built.game === 'word-ladder' ? ladderGameId(built.seconds) : gameId(built.game)}
        title={built.game === 'word-ladder' ? `Time! You scored ${result.score}` : outcomes.every((o) => o.right) ? 'Perfect round! 🎯' : 'Round complete'}
        outcomes={outcomes}
        timeMs={result.timeMs}
        stats={extra}
        score={built.game === 'word-ladder' ? result.score : undefined}
        pictures={picture}
        onAgain={() => void start()}
        onSetup={quit}
      />
    )
  }

  const set = (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }))
  const modeOptions = MATCH_MODES.map((m) => ({ ...m, disabled: m.id === 'picture' && !hasPictures }))
  return (
    <div>
      {phase === 'preparing' && <p className="mb-4 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 px-4 py-3 text-sm text-indigo-700 dark:text-indigo-300">Getting the pictures ready…</p>}
      {note && (
        <p role="alert" className="mb-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
          {note}
        </p>
      )}
      <GameSetup selection={selection} onChange={setSelection} pool={pool} kinds={kinds} available={available} unit={game === 'match' || game === 'memory' ? 'cards' : game === 'word-ladder' ? 'cards' : 'rounds'} onStart={() => void start()}>
        {COUNTS[game] && <Choice label={game === 'fill-blanks' ? 'Sentences' : game === 'picture-recall' ? 'Pictures' : 'Rounds'} value={settings.count} options={COUNTS[game]!.map((n) => ({ id: n, label: String(n) }))} onChange={(n) => set({ count: n })} />}
        {(game === 'match' || game === 'memory') && <Choice label="Match each word with its" value={mode} options={modeOptions} onChange={(m) => set({ mode: m })} />}
        {game === 'match' && <Choice label="Rounds of 5 pairs" value={settings.rounds} options={[1, 2, 3, 5].map((n) => ({ id: n, label: String(n) }))} onChange={(n) => set({ rounds: n })} />}
        {game === 'memory' && <Choice label="Pairs on the board" value={settings.pairs} options={[6, 8, 10].map((n) => ({ id: n, label: `${n} pairs` }))} onChange={(n) => set({ pairs: n })} />}
        {game === 'word-ladder' && <Choice label="Time" value={settings.seconds} options={LADDER_TIMES.map((n) => ({ id: n, label: `${n} seconds${ladderBest(n) ? ` (best ${ladderBest(n)})` : ''}` }))} onChange={(n) => set({ seconds: n })} />}
      </GameSetup>
    </div>
  )
}
