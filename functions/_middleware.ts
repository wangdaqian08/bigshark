// Runs before every page: a first visit from a Chinese browser goes to the Chinese copy of the same page.
// The language switch links carry ?lang=, which sets a cookie here; that choice then wins. The rules are in
// src/lib/i18n.ts.
import { redirectFor, pathIn, LANG_COOKIE } from '../src/lib/i18n.ts'

export const onRequest = async ({ request, next }: { request: Request; next: () => Promise<Response> }) => {
  const url = new URL(request.url)
  // The switch's hand-off: remember the choice and go to that language, without the parameter. Done here and not in
  // a click handler, so it also works in a new tab, from a middle-click and without script.
  const chosen = url.searchParams.get('lang')
  if ((chosen === 'en' || chosen === 'zh') && (request.method === 'GET' || request.method === 'HEAD')) {
    // One leading slash only: "//evil.com/" would send the visitor to another site.
    const path = url.pathname.replace(/^\/+/, '/')
    // Drop every "lang" (an encoded name too, or it would loop) from the raw query, so the rest keeps its spelling.
    const name = (part: string) => {
      try {
        return decodeURIComponent(part.split('=')[0].replace(/\+/g, ' '))
      } catch {
        return part
      }
    }
    const rest = url.search
      .slice(1)
      .split('&')
      .filter((part) => part && name(part) !== 'lang')
      .join('&')
    return new Response(null, {
      status: 302,
      headers: {
        location: pathIn(chosen, path).replace(/^\/+/, '/') + (rest ? `?${rest}` : ''),
        'set-cookie': `${LANG_COOKIE}=${chosen}; Path=/; Max-Age=31536000; SameSite=Lax`,
        'cache-control': 'private',
      },
    })
  }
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
