import { lazy, Suspense, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../lib/authContext'

const AuthDialog = lazy(() => import('../../components/AuthDialog'))

interface Props {
  backTo: string
  backLabel: string
  title: string
  intro: string
  /** Rendered once someone is signed in; `uid` also keys it, so switching accounts starts the screen afresh. */
  children: (uid: string) => ReactNode
}

/** Frame of the Daily Checklist screens. Checklists belong to an account, so a visitor is asked to sign in first. */
export default function ChecklistShell({ backTo, backLabel, title, intro, children }: Props) {
  const { user, loading } = useAuth()
  const [signIn, setSignIn] = useState(false)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to={backTo} className="text-sm text-slate-400 dark:text-slate-500 hover:text-slate-600">
        ← {backLabel}
      </Link>
      <div className="mb-6 mt-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">{title}</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">{intro}</p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
      ) : user ? (
        <div key={user.uid}>{children(user.uid)}</div>
      ) : (
        <div className="rounded-3xl bg-white dark:bg-slate-800 p-8 text-center shadow-sm ring-1 ring-slate-200 dark:ring-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Sign in to keep your checklists</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">Your checklists, history and scores are private to your account and open on any device you sign in on.</p>
          <button onClick={() => setSignIn(true)} className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-500">
            Sign in
          </button>
        </div>
      )}
      {signIn && !user && (
        <Suspense fallback={null}>
          <AuthDialog onClose={() => setSignIn(false)} />
        </Suspense>
      )}
    </div>
  )
}
