import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- pages take any props, as with React.lazy itself
type AnyComponent = ComponentType<any>

/** A lazily loaded page that can also be fetched ahead of time (see LinkPrefetch in App.tsx). */
export type LazyPage<T extends AnyComponent> = LazyExoticComponent<T> & { preload: () => Promise<unknown> }

/**
 * `React.lazy`, plus `preload()`: starts downloading the page's chunk now, so that by the time the player clicks the link the
 * page can show at once. Both share one download; a failed one is forgotten, so the next try (or the click itself) retries.
 */
export function lazyPage<T extends AnyComponent>(load: () => Promise<{ default: T }>): LazyPage<T> {
  let pending: Promise<{ default: T }> | null = null
  const once = () =>
    (pending ??= load().catch((err: unknown) => {
      pending = null
      throw err
    }))
  const page = lazy(once) as LazyPage<T>
  page.preload = () => once().catch(() => undefined)
  return page
}

/** True for a component made by lazyPage. */
export const isLazyPage = (c: unknown): c is { preload: () => Promise<unknown> } => typeof (c as { preload?: unknown } | null)?.preload === 'function'
