// Two languages. English lives at /, Chinese at /zh/; every page exists in both.
export type Lang = 'en' | 'zh'

export const langOf = (pathname: string): Lang => (/^\/zh(\/|$)/.test(pathname) ? 'zh' : 'en')

// The same page in the other language: /projects/ <-> /zh/projects/.
export const pathIn = (lang: Lang, pathname: string) => {
  const bare = pathname.replace(/^\/zh(?=\/|$)/, '') || '/'
  return lang === 'zh' ? `/zh${bare}` : bare
}

// The cookie the language switch sets. Once it is there, it wins over the browser language.
export const LANG_COOKIE = 'lang'

// Where a first visit should go: the Chinese copy when the browser's first language is Chinese.
// Returns null to serve the page as asked. Chinese URLs, assets and the API are never redirected.
export function redirectFor(pathname: string, cookie: string | null, acceptLanguage: string | null) {
  if (langOf(pathname) === 'zh' || pathname.startsWith('/api/') || /\.[a-z0-9]+$/i.test(pathname)) return null
  const chosen = cookie?.match(/(?:^|;\s*)lang=(en|zh)\b/)?.[1]
  const wanted = chosen ?? (firstLanguage(acceptLanguage).startsWith('zh') ? 'zh' : 'en')
  return wanted === 'zh' ? pathIn('zh', pathname) : null
}

// The language with the highest q in an Accept-Language header, e.g. "en-AU,zh-CN;q=0.9" -> "en-au".
function firstLanguage(header: string | null) {
  // Starts at q=0: a tag must beat it, so "q=0" (not wanted) and an unreadable q (NaN) are never chosen.
  let best = { tag: '', q: 0 }
  for (const part of (header ?? '').split(',')) {
    const [tag, ...params] = part.trim().toLowerCase().split(';')
    const q = Number(
      params
        .find((p) => p.trim().startsWith('q='))
        ?.trim()
        .slice(2) ?? 1,
    )
    if (tag && q > best.q) best = { tag, q }
  }
  return best.tag
}
