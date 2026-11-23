// Runs before every page: a first visit from a Chinese browser goes to the Chinese copy of the same page.
// The language switch sets a cookie, and that choice then wins. The rule itself is in src/lib/i18n.ts.
import { redirectFor } from '../src/lib/i18n.ts'

export const onRequest = async ({ request, next }: { request: Request; next: () => Promise<Response> }) => {
  const url = new URL(request.url)
  const to =
    request.method === 'GET' || request.method === 'HEAD'
      ? redirectFor(url.pathname, request.headers.get('cookie'), request.headers.get('accept-language'))
      : null
  if (to) {
    return new Response(null, {
      status: 302,
      headers: { location: to + url.search, vary: 'Accept-Language, Cookie', 'cache-control': 'private' },
    })
  }
  return next()
}
