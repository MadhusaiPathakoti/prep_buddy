import { useState, type ComponentType } from 'react'

/** Props a runner gets from `withReplayWrong`, on top of its own. */
export interface ReplayProps {
  /** True while the runner is replaying the questions that were missed. Such a round is practice only: it is not saved to the game's stats. */
  isReplay?: boolean
  /** Present when the results screen may offer a replay. Call it with the ids of the questions that were wrong or skipped. */
  onReplayWrong?: (ids: string[]) => void
}

interface RunnerBase<Q> {
  questions: Q[]
  onRestart: () => void
}

/**
 * Gives a quiz runner a "replay the wrong answers" round.
 *
 * The runner shows its results as before; when it calls `onReplayWrong(ids)` this wrapper mounts a fresh copy of
 * the runner with only those questions (the same questions, not new ones), so the round can be repeated until
 * every one is right. "Practice again" still hands over to the page's own `onRestart` for a brand-new session.
 *
 * `defaultOn` decides whether the replay is offered unless the caller passes `replayWrong` explicitly.
 */
export default function withReplayWrong<Q extends { id: string }, P extends RunnerBase<Q>>(Runner: ComponentType<P & ReplayProps>, defaultOn = true) {
  function WithReplayWrong(props: P & { replayWrong?: boolean; isReplay?: boolean }) {
    const { replayWrong = defaultOn, ...rest } = props
    const [round, setRound] = useState<{ questions: Q[]; key: number } | null>(null)

    const offer = (ids: string[]) => {
      const pool = round ? round.questions : props.questions
      const wanted = new Set(ids)
      const missed = pool.filter((q) => wanted.has(q.id))
      if (missed.length > 0) setRound({ questions: missed, key: (round?.key ?? 0) + 1 })
    }
    const common = { ...rest, ...(replayWrong ? { onReplayWrong: offer } : {}) }

    if (!round) return <Runner {...(common as unknown as P & ReplayProps)} />
    return (
      <Runner
        key={round.key}
        {...(common as unknown as P & ReplayProps)}
        questions={round.questions}
        isReplay
        // a replay never resumes a saved snapshot, and the solver hand-off (which saves the whole session) is not offered in it
        {...({ initial: null, onCheckWithSolver: undefined } as object)}
        onRestart={() => {
          setRound(null)
          props.onRestart()
        }}
      />
    )
  }
  WithReplayWrong.displayName = `withReplayWrong(${Runner.displayName ?? Runner.name ?? 'Runner'})`
  return WithReplayWrong
}
