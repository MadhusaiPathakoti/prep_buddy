import { Suspense, useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import ErrorBoundary from './ErrorBoundary'
import AuthButton from './AuthButton'
import ThemeToggle from './ThemeToggle'

function PageLoading() {
  return <div className="mx-auto max-w-3xl px-4 py-16 text-center text-slate-400 dark:text-slate-500">Loading…</div>
}

/**
 * A thin bar along the top while the next page downloads. Page changes are React transitions, so the current page stays on
 * screen until the next one is ready; the bar shows that the click registered. It appears only after a short delay, so
 * pages that are already loaded open without a flicker.
 */
const safeDecode = (s: string) => {
  try {
    return decodeURI(s)
  } catch {
    return s
  }
}
/** "#/english/idioms?x=1" -> "/english/idioms?x=1" */
const hashPath = () => safeDecode(window.location.hash.replace(/^#/, '') || '/')

function NavProgress({ shown }: { shown: string }) {
  // The page the address bar asks for. The bar shows only while that differs from the page on screen, so it cannot be left
  // behind whatever order the address change and the new page arrive in.
  const [wanted, setWanted] = useState<string | null>(null)
  useEffect(() => {
    const start = () => setWanted(hashPath())
    window.addEventListener('hashchange', start)
    return () => window.removeEventListener('hashchange', start)
  }, [])
  const pending = wanted !== null && wanted !== shown
  if (!pending) return null
  return (
    <div role="progressbar" aria-label="Loading page" className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden print:hidden">
      <div className="h-full w-1/3 animate-[navprogress_1s_ease-in-out_infinite] bg-indigo-500 opacity-0 [animation-delay:120ms]" />
    </div>
  )
}

export default function Layout() {
  const location = useLocation()
  return (
    <div className="flex min-h-screen flex-col bg-[#f4f5fb] dark:bg-[#0f1117]">
      <NavProgress shown={safeDecode(location.pathname + location.search)} />
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 print:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-4">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-slate-100">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">P</span>
            PrepBuddy
          </Link>
          <div className="flex items-center gap-2">
            <AuthButton />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* The Suspense boundary stays mounted across pages: page changes are transitions, so the old page stays until the new
            one has loaded, instead of a "Loading…" flash plus React's ~300 ms hold before revealing a suspended page. Only the
            first page of a visit shows the fallback. The error boundary is keyed by route so a crash clears on navigation. */}
        <Suspense fallback={<PageLoading />}>
          <ErrorBoundary key={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </Suspense>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 print:hidden text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500">
        Built for competitive exam aspirants · practice a little, every day
      </footer>
    </div>
  )
}
