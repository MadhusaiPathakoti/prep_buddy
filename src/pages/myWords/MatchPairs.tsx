import { useEffect, useRef, useState } from 'react'
import Stat from '../../components/Stat'
import { formatTime } from '../../lib/format'
import { pillClass } from '../../lib/grammarUi'
import { defaultFilter, filterPool, type MyWord, type PoolFilter } from '../../lib/myWords/pool'
import { shuffle } from '../../lib/myWords/questions'
import { recordReview } from '../../lib/myWords/review'
import { addSession } from '../../lib/storage'
import { CountPicker, FailedNote, Loading, NoWords, Page, PoolPicker, card, primaryBtn, secondaryBtn, WordFacts } from './shared'
import { useMyWords } from './useMyWords'

const GAME_ID = 'my-words-match'
const PER_ROUND = 6
const ROUNDS = [1, 2, 3, 5]

type MatchOn = 'meaning' | 'synonym' | 'hindi'

const MATCH_ON: { id: MatchOn; label: string; has: (w: MyWord) => boolean; value: (w: MyWord) => string }[] = [
  { id: 'meaning', label: 'Meaning', has: () => true, value: (w) => w.meaning },
  { id: 'synonym', label: 'Synonym', has: (w) => w.synonyms.length > 0, value: (w) => w.synonyms[0] },
  { id: 'hindi', label: 'Hindi', has: (w) => !!w.hindi, value: (w) => w.hindi ?? '' },
]

interface Pair {
  word: MyWord
  /** What the word is matched with. */
  value: string
}

/** Rounds of up to six pairs; values that read the same are kept out of one round so every match is unambiguous. */
function buildRounds(words: MyWord[], on: MatchOn, rounds: number): Pair[][] {
  const how = MATCH_ON.find((m) => m.id === on)!
  const out: Pair[][] = []
  let round: Pair[] = []
  for (const w of shuffle(words.filter(how.has))) {
    if (out.length >= rounds) break
    const value = how.value(w).trim()
    const clash = (p: Pair) => p.value.toLowerCase() === value.toLowerCase() || p.word.word.toLowerCase() === w.word.toLowerCase()
    if (!value || round.some(clash)) continue
    round.push({ word: w, value })
    if (round.length === PER_ROUND) {
      out.push(round)
      round = []
    }
  }
  if (round.length >= 2 && out.length < rounds) out.push(round)
  return out
}

function Board({ rounds, onExit, onRestart }: { rounds: Pair[][]; onExit: () => void; onRestart: () => void }) {
  const [r, setR] = useState(0)
  const [left, setLeft] = useState<Pair[]>(() => shuffle(rounds[0]))
  const [right, setRight] = useState<Pair[]>(() => shuffle(rounds[0]))
  const [pickedLeft, setPickedLeft] = useState<string | null>(null)
  const [pickedRight, setPickedRight] = useState<string | null>(null)
  const [matched, setMatched] = useState<Set<string>>(new Set())
  const [flash, setFlash] = useState<{ l: string; r: string } | null>(null)
  /** Words with at least one wrong match (they count as missed). */
  const [missed, setMissed] = useState<Map<string, MyWord>>(new Map())
  const [mistakes, setMistakes] = useState(0)
  const [finished, setFinished] = useState(false)
  const [startedAt] = useState(() => Date.now())
  const [elapsedMs, setElapsedMs] = useState(0)
  const savedRef = useRef(false)
  const total = rounds.reduce((n, round) => n + round.length, 0)

  useEffect(() => {
    if (finished) return
    const id = setInterval(() => setElapsedMs(Date.now() - startedAt), 250)
    return () => clearInterval(id)
  }, [finished, startedAt])

  function tryMatch(l: string, rv: string) {
    const pair = rounds[r].find((p) => p.word.key === l)!
    if (pair.value === rv) {
      if (!missed.has(l)) recordReview(l, true)
      const next = new Set(matched).add(l)
      setMatched(next)
      setPickedLeft(null)
      setPickedRight(null)
      if (next.size === rounds[r].length) {
        setTimeout(() => {
          if (r + 1 >= rounds.length) {
            setElapsedMs(Date.now() - startedAt)
            setFinished(true)
          } else {
            setR(r + 1)
            setLeft(shuffle(rounds[r + 1]))
            setRight(shuffle(rounds[r + 1]))
            setMatched(new Set())
          }
        }, 450)
      }
    } else {
      setMistakes((m) => m + 1)
      if (!missed.has(l)) {
        recordReview(l, false)
        setMissed((m) => new Map(m).set(l, pair.word))
      }
      setFlash({ l, r: rv })
      setTimeout(() => setFlash(null), 450)
      setPickedLeft(null)
      setPickedRight(null)
    }
  }

  function clickLeft(key: string) {
    if (matched.has(key) || flash) return
    if (pickedRight) tryMatch(key, pickedRight)
    else setPickedLeft(pickedLeft === key ? null : key)
  }

  function clickRight(value: string) {
    if (flash || rounds[r].some((p) => p.value === value && matched.has(p.word.key))) return
    if (pickedLeft) tryMatch(pickedLeft, value)
    else setPickedRight(pickedRight === value ? null : value)
  }

  useEffect(() => {
    if (!finished || savedRef.current) return
    savedRef.current = true
    addSession(GAME_ID, { date: new Date().toISOString(), correct: total - missed.size, wrongAttempts: mistakes, skipped: 0, total, timeMs: elapsedMs })
  }, [finished, total, missed, mistakes, elapsedMs])

  if (finished) {
    const right = total - missed.size
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className={card}>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{missed.size === 0 ? 'All matched, no mistakes! 🎯' : 'All matched'}</h2>
          <div className="mt-6 grid grid-cols-3 gap-3">
            <Stat label="Matched first try" value={`${right} / ${total}`} accent="text-indigo-600 dark:text-indigo-400" />
            <Stat label="Accuracy" value={`${Math.round((right / total) * 100)}%`} accent="text-emerald-600 dark:text-emerald-400" />
            <Stat label="Time" value={formatTime(elapsedMs)} accent="text-slate-900 dark:text-slate-100" />
          </div>
          {missed.size > 0 && (
            <div className="mt-6">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">Words you mismatched ({missed.size})</h3>
              <ul className="mt-3 space-y-3">
                {[...missed.values()].map((w) => (
                  <li key={w.key}>
                    <WordFacts word={w} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="mt-8 flex flex-col gap-3">
            <button onClick={onRestart} className={primaryBtn}>
              Play again
            </button>
            <button onClick={onExit} className={secondaryBtn}>
              Change settings
            </button>
          </div>
        </div>
      </div>
    )
  }

  const tile = (state: 'idle' | 'picked' | 'done' | 'wrong') =>
    [
      'w-full rounded-xl border-2 px-3 py-3 text-left text-sm transition',
      state === 'done'
        ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 opacity-60'
        : state === 'wrong'
          ? 'border-rose-400 bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 animate-shake'
          : state === 'picked'
            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-900 dark:text-indigo-100'
            : 'border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900/30 text-slate-800 dark:text-slate-200 hover:border-indigo-300',
    ].join(' ')

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-3 flex items-center justify-between text-sm">
        <button onClick={onExit} className="text-slate-400 dark:text-slate-500 hover:text-slate-600">
          ← Quit
        </button>
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          Round {r + 1} / {rounds.length}
        </span>
        <span className="text-slate-500 dark:text-slate-400">
          {formatTime(elapsedMs)} · ✕ {mistakes}
        </span>
      </div>
      <p className="mb-4 text-center text-sm text-slate-500 dark:text-slate-400">Tap a word, then what it matches.</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {left.map((p) => (
            <button key={p.word.key} onClick={() => clickLeft(p.word.key)} disabled={matched.has(p.word.key)} className={`${tile(matched.has(p.word.key) ? 'done' : flash?.l === p.word.key ? 'wrong' : pickedLeft === p.word.key ? 'picked' : 'idle')} font-semibold`}>
              {p.word.word}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {right.map((p) => {
            const done = matched.has(p.word.key)
            return (
              <button key={p.word.key} onClick={() => clickRight(p.value)} disabled={done} className={tile(done ? 'done' : flash?.r === p.value ? 'wrong' : pickedRight === p.value ? 'picked' : 'idle')}>
                {p.value}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function MatchPairs() {
  const { words, failed } = useMyWords()
  const [filter, setFilter] = useState<PoolFilter | null>(null)
  const [on, setOn] = useState<MatchOn>('meaning')
  const [roundCount, setRoundCount] = useState(2)
  const [rounds, setRounds] = useState<Pair[][] | null>(null)
  const [game, setGame] = useState(0)

  const f = filter ?? (words ? defaultFilter(words) : null)
  const pool = words && f ? filterPool(words, f) : []
  const how = MATCH_ON.find((m) => m.id === on)!
  const usable = pool.filter(how.has).length

  function start() {
    setRounds(buildRounds(pool, on, roundCount))
    setGame((g) => g + 1)
  }

  if (rounds && rounds.length > 0) return <Board key={game} rounds={rounds} onExit={() => setRounds(null)} onRestart={start} />

  return (
    <Page title="Match Pairs" intro="Six of your words and six meanings, shuffled. Join each word to its match as fast as you can. A wrong match counts against that word and brings it back sooner in Daily Mixed Review.">
      {!words || !f ? (
        <Loading />
      ) : words.length === 0 ? (
        <NoWords />
      ) : (
        <div className={`mt-6 ${card}`}>
          <FailedNote failed={failed} />
          <PoolPicker words={words} filter={f} onChange={setFilter} />

          <h2 className="mt-6 font-semibold text-slate-800 dark:text-slate-200">Match each word with its</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {MATCH_ON.map((m) => {
              const n = pool.filter(m.has).length
              return (
                <button key={m.id} onClick={() => setOn(m.id)} disabled={n < 2} className={`${pillClass(on === m.id)} disabled:opacity-40`}>
                  {m.label} <span className="opacity-70">{n}</span>
                </button>
              )
            })}
          </div>

          <CountPicker label={`Rounds (${PER_ROUND} pairs each)`} value={roundCount} options={ROUNDS} onChange={setRoundCount} />

          <button onClick={start} disabled={usable < 2} className={`mt-8 ${primaryBtn}`}>
            {usable < 2 ? 'Need at least 2 words for this choice' : `Start · ${Math.min(roundCount, Math.ceil(usable / PER_ROUND))} round${Math.min(roundCount, Math.ceil(usable / PER_ROUND)) === 1 ? '' : 's'}`}
          </button>
        </div>
      )}
    </Page>
  )
}
