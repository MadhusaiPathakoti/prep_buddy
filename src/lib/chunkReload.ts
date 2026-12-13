// Recovering from a page chunk that fails to load.
//
// Every page is a lazily loaded chunk with a content hash in its file name. A tab opened before a new deploy still asks for the old
// file names, which no longer exist, and a flaky mobile connection can drop a chunk request. In both cases a fresh page load fixes it,
// so we reload once automatically. The timestamp guard stops a reload loop if the chunk keeps failing (then the error screen shows).

const KEY = 'prepbuddy:chunk-reload-at'
const WINDOW_MS = 20_000

export const isChunkError = (error: unknown): boolean =>
  /dynamically imported module|Loading chunk|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i.test(
    String((error as { message?: string })?.message ?? error),
  )

/** Reloads the page unless it already did so in the last few seconds. Returns true when a reload was started. */
export function reloadOnceForChunkError(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0)
    if (Date.now() - last < WINDOW_MS) return false
    sessionStorage.setItem(KEY, String(Date.now()))
  } catch {
    return false // no sessionStorage: cannot guard against a loop, so leave it to the Reload button
  }
  window.location.reload()
  return true
}

/** What to tell the visitor when a part of the app failed to download (caught errors that never reach the ErrorBoundary). */
export const CHUNK_ERROR_MESSAGE = 'Part of PrepBuddy could not be downloaded. It was probably just updated, or the connection dropped. Reload the page and try again.'

/** A readable message for a caught error, replacing the browser's raw "Failed to fetch dynamically imported module …" text. */
export const errorMessage = (error: unknown, fallback: string): string =>
  isChunkError(error) ? CHUNK_ERROR_MESSAGE : error instanceof Error ? error.message : fallback
