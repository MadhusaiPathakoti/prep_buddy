import { useCallback, useState, type ReactNode } from 'react'
import { SpeakerButton } from '../../../components/Pronounce'
import { formatTime } from '../../../lib/format'
import type { BankEntry } from '../../../lib/editorial/banks'
import { checkTyped, letterMask, type BlankRound } from '../../../lib/editorial/games'
import { ED_LABEL } from '../../../lib/editorial/types'
import { GameBar, panel, primaryBtn, Progress, type Outcome } from './common'
import { useElapsed } from './useElapsed'
import { sourceLabel } from '../../../lib/editorial/games'

export interface Finished {
  outcomes: Outcome[]
  timeMs: number
  score: number
}

/** A word is worth this many points; each hint costs one (a solved word still earns at least one). */
const POINTS = 3

interface Round {
  entry: BankEntry
  /** What is asked: the sentence with its blank, or the picture. */
  prompt: ReactNode
  /** The forms that count as right; the first one is shown as the mask and the answer. */
  answers: string[]
  /** Hints that can be bought, in order. */
  hints: { label: string; show: ReactNode }[]
}

/** One typed answer after another, with hints, two tries, and a score. Shared by Fill in the Blanks and Picture Recall. */
function TypedGame({ title, rounds, onQuit, onDone }: { title: string; rounds: Round[]; onQuit: () => void; onDone: (f: Finished) => void }) {
  const [index, setIndex] = useState(0)
  const [typed, setTyped] = useState('')
  const [tries, setTries] = useState(0)
  const [letters, setLetters] = useState(1)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [state, setState] = useState<'asking' | 'right' | 'close' | 'revealed'>('asking')
  const [wrongNote, setWrongNote] = useState('')
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  const [score, setScore] = useState(0)
  const [start] = useState(() => Date.now())
  const [elapsed, setElapsed] = useState(0)
  const tick = useCallback((ms: number) => setElapsed(ms), [])
  useElapsed(start, false, tick)

  const round = rounds[index]
  const answer = round.answers[0]
  const cost = hintsUsed + (letters - 1)

  function check() {
    if (state !== 'asking' || !typed.trim()) return
    const result = checkTyped(typed, round.answers)
    if (result !== 'wrong') {
      setState(result)
      setScore((s) => s + Math.max(1, POINTS - cost))
      setOutcomes((o) => [...o, { entry: round.entry, right: tries === 0 }])
      return
    }
    if (tries === 0) {
      setTries(1)
      setWrongNote('Not quite. Try once more, or take a hint.')
      return
    }
    setState('revealed')
    setOutcomes((o) => [...o, { entry: round.entry, right: false }])
  }

  function giveUp() {
    if (state !== 'asking') return
    setState('revealed')
    setOutcomes((o) => [...o, { entry: round.entry, right: false }])
  }

  function next() {
    if (index + 1 >= rounds.length) {
      onDone({ outcomes, timeMs: Date.now() - start, score })
      return
    }
    setIndex(index + 1)
    setTyped('')
    setTries(0)
    setLetters(1)
    setHintsUsed(0)
    setState('asking')
    setWrongNote('')
  }

  const lettersInAnswer = answer.replace(/[^a-z]/gi, '').length
  return (
    <div>
      <GameBar onQuit={onQuit} middle={`${title} · ${index + 1} / ${rounds.length}`} right={`${score} ${score === 1 ? "pt" : "pts"} · ${formatTime(elapsed)}`} />
      <Progress value={index / rounds.length} />
      <div className={panel}>
        <p className="text-center text-xs font-semibold uppercase tracking-wide text-indigo-500 dark:text-indigo-400">
          {ED_LABEL[round.entry.kind]} · {sourceLabel(round.entry)}
        </p>
        <div className="mt-4">{round.prompt}</div>
        <p className="mt-5 text-center font-mono text-xl tracking-wider text-slate-700 dark:text-slate-200" aria-label={`${lettersInAnswer} letters`}>
          {state === 'asking' ? letterMask(answer, letters) : answer}
        </p>

        {state === 'asking' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              check()
            }}
            className="mt-5"
          >
            <input
              autoFocus
              value={typed}
              onChange={(e) => {
                setTyped(e.target.value)
                setWrongNote('')
              }}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              aria-label="Your answer"
              placeholder="Type the word"
              className="w-full rounded-xl border-2 border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900/40 px-4 py-3 text-center text-lg text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
            />
            {wrongNote && <p className="mt-2 text-center text-sm text-rose-600 dark:text-rose-400">{wrongNote}</p>}
            <button type="submit" disabled={!typed.trim()} className={`mt-3 ${primaryBtn}`}>
              Check
            </button>
            <div className="mt-3 flex flex-wrap justify-center gap-2 text-sm font-semibold">
              {round.hints.slice(hintsUsed, hintsUsed + 1).map((h) => (
                <button key={h.label} type="button" onClick={() => setHintsUsed((n) => n + 1)} className="rounded-full bg-amber-50 px-3 py-1.5 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300">
                  💡 {h.label} (−1)
                </button>
              ))}
              {letters < lettersInAnswer - 1 && (
                <button type="button" onClick={() => setLetters((n) => n + 1)} className="rounded-full bg-amber-50 px-3 py-1.5 text-amber-700 hover:bg-amber-100 dark:bg-amber-500/15 dark:text-amber-300">
                  🔤 Another letter (−1)
                </button>
              )}
              <button type="button" onClick={giveUp} className="rounded-full px-3 py-1.5 text-slate-500 hover:text-rose-600 dark:text-slate-400">
                Show the answer
              </button>
            </div>
            {hintsUsed > 0 && (
              <div className="mt-4 space-y-2">
                {round.hints.slice(0, hintsUsed).map((h) => (
                  <div key={h.label} className="rounded-xl bg-amber-50/70 dark:bg-amber-500/10 px-4 py-2 text-sm text-slate-700 dark:text-slate-300">
                    {h.show}
                  </div>
                ))}
              </div>
            )}
          </form>
        ) : (
          <div className="mt-5">
            <p className={['text-center font-semibold', state === 'revealed' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'].join(' ')}>
              {state === 'right' ? (tries === 0 ? 'Right! ✅' : 'Right on the second try') : state === 'close' ? `Nearly: it is spelt “${answer}”` : `The answer is “${answer}”`}
            </p>
            <div className="mt-3 flex items-center justify-center gap-2">
              <span className="text-lg font-bold text-slate-900 dark:text-slate-100">{round.entry.term}</span>
              <SpeakerButton word={round.entry.term} size="sm" />
            </div>
            <p className="mt-1 text-center text-sm text-slate-600 dark:text-slate-300">{round.entry.meaning}</p>
            <button autoFocus onClick={next} className={`mt-5 ${primaryBtn}`}>
              {index + 1 >= rounds.length ? 'See the score' : 'Next'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

const WHAT = { vocab: 'word', oneword: 'one-word substitute', phrasal: 'phrasal verb', idiom: 'idiom or phrase' } as const

/** The example with the card's word hidden, so it can be a hint. */
function hiddenExample(e: BankEntry): string {
  const head = e.term.split(/\s+/)[0].replace(/[^A-Za-z]/g, '').slice(0, 4)
  return head.length >= 2 ? e.example.replace(new RegExp(`\\b${head}[a-z]*`, 'ig'), '_____') : e.example
}

const meaningHint = (e: BankEntry) => ({ label: 'Meaning', show: <>Meaning: {e.meaning}</> })
const pictureHint = (src: string | undefined) => (src ? [{ label: 'Picture', show: <img src={src} alt="" className="mx-auto max-h-40 rounded-lg" /> }] : [])
const synonymHint = (e: BankEntry) => (e.synonyms.length ? [{ label: 'A synonym', show: <>A word like it: {e.synonyms[0]}</> }] : [])

export function FillBlanksGame({ rounds, picture, onQuit, onDone }: { rounds: BlankRound[]; picture: (e: BankEntry) => string | undefined; onQuit: () => void; onDone: (f: Finished) => void }) {
  const [typed] = useState<Round[]>(() =>
    rounds.map((r) => ({
      entry: r.entry,
      answers: [r.answer, r.entry.term],
      prompt: <p className="text-center text-lg leading-relaxed text-slate-900 dark:text-slate-100 sm:text-xl">{r.sentence}</p>,
      hints: [meaningHint(r.entry), ...pictureHint(picture(r.entry)), ...synonymHint(r.entry)],
    })),
  )
  return <TypedGame title="Fill in the Blanks" rounds={typed} onQuit={onQuit} onDone={onDone} />
}

/** Only the meaning is shown: type the word it belongs to. */
export function MeaningRecallGame({ entries, onQuit, onDone }: { entries: BankEntry[]; onQuit: () => void; onDone: (f: Finished) => void }) {
  const [typed] = useState<Round[]>(() =>
    entries.map((e) => ({
      entry: e,
      answers: [e.term],
      prompt: (
        <div className="text-center">
          <p className="text-lg leading-relaxed text-slate-900 dark:text-slate-100 sm:text-xl">{e.meaning}</p>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Which word means this?</p>
        </div>
      ),
      hints: [...(e.example ? [{ label: 'Example', show: <>Example: {hiddenExample(e)}</> }] : []), ...synonymHint(e)],
    })),
  )
  return <TypedGame title="Meaning Recall" rounds={typed} onQuit={onQuit} onDone={onDone} />
}

export function PictureRecallGame({ entries, picture, onQuit, onDone }: { entries: BankEntry[]; picture: (e: BankEntry) => string | undefined; onQuit: () => void; onDone: (f: Finished) => void }) {
  const [typed] = useState<Round[]>(() =>
    entries.map((e) => ({
      entry: e,
      answers: [e.term],
      prompt: (
        <div className="text-center">
          <img src={picture(e)} alt="What does this picture show?" className="mx-auto max-h-64 max-w-full rounded-2xl object-contain ring-1 ring-slate-200 dark:ring-slate-700" />
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Which {WHAT[e.kind]} does this picture show?</p>
        </div>
      ),
      hints: [meaningHint(e), ...(e.example ? [{ label: 'Example', show: <>Example: {hiddenExample(e)}</> }] : []), ...synonymHint(e)],
    })),
  )
  return <TypedGame title="Picture Recall" rounds={typed} onQuit={onQuit} onDone={onDone} />
}
