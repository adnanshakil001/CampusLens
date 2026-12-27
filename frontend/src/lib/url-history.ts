/**
 * Client-side query-string navigation for static routes.
 *
 * Next 16.2.6 can drop a same-route `router.push`/`router.replace` when the
 * page is entered directly with a query string (the static route cache restores
 * the original params). The native History API is integrated with the App
 * Router, so calling it updates `useSearchParams` and the back/forward stack
 * without needing a new RSC payload.
 */
export function pushUrl(href: string): void {
  if (typeof window === 'undefined') return;
  // `null` is deliberate: passing Next's internal history state back makes
  // its patched History API treat the entry as unchanged and skip the sync.
  window.history.pushState(null, '', href);
}

export function replaceUrl(href: string): void {
  if (typeof window === 'undefined') return;
  window.history.replaceState(null, '', href);
}
