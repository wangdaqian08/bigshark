#!/bin/sh
# Proves the site check really runs: breaks each rule on purpose and checks the right rule reports it. Also proves
# the check is wired into `npm run build` and that the launch guard in src/data/site.ts still stops a launch with
# open items. Exits 1 if any case gives the wrong result. Run: npm run site:verify (also a CI job).
#
# Every edit and build happens in a copy of the source in a temporary folder, so the repo and dist/ are never
# touched, even when the run is interrupted. Each phase sets skeleton itself, so this works before and after launch.
cd "$(dirname "$0")/.." || exit 1
ROOT=$(pwd)
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
trap 'rm -rf "$TMP"; exit 130' INT TERM HUP
fail=0
# Portable in-place edit (GNU and BSD sed differ): perl reads the whole file, text or binary, on Linux CI and macOS.
edit() { perl -0777 -pi -e "$2" "$1"; }
# A fingerprint of the repo's changes and of dist/, compared at the end.
fingerprint() { git status --porcelain; [ -d dist ] && find dist -type f -exec cksum {} + | sort; }
before=$(fingerprint)

# The copy: the files a build reads, with node_modules linked rather than copied.
REPO="$TMP/repo"
mkdir "$REPO"
tar -cf - src public scripts functions astro.config.mjs package.json tsconfig.json | tar -xf - -C "$REPO"
ln -s "$ROOT/node_modules" "$REPO/node_modules"
SITE="$REPO/src/data/site.ts"
# set_launch <true|false> [guard-off]: the copy's skeleton switch, and optionally the launch guard set aside.
set_launch() {
  edit "$SITE" "s/skeleton: (true|false),/skeleton: $1,/"
  [ "${2:-}" = guard-off ] && edit "$SITE" 's/^if \(!site\.skeleton && launchTodo\.length\) \{/if (false) {/m'
  grep -q "skeleton: $1," "$SITE" || { echo "FAIL  could not set skeleton: $1 in the copy"; exit 1; }
}
# build <outdir>: build the copy with the default site address.
build() { (cd "$REPO" && SITE_URL= npx astro build --outDir "$1" >/dev/null 2>&1); }
check() { (cd "$REPO" && SITE_URL= node scripts/check-site.ts "$1"); }

# expect <name> <rule> <file edit>…: a fresh copy of $BASE, broken by the edits, must fail with [rule…].
# <rule> may go on with the start of the message, e.g. "head-tags] /og.jpg: missing". An edit is a file under the
# build and a perl substitution, or "rm".
expect() {
  name=$1 rule=$2; shift 2
  rm -rf "$TMP/case" && cp -R "$BASE" "$TMP/case"
  while [ $# -gt 0 ]; do
    if [ "$2" = rm ]; then rm "$TMP/case/$1"; else edit "$TMP/case/$1" "$2"; fi
    shift 2
  done
  out=$(check "$TMP/case" 2>&1); code=$?
  if [ $code -ne 0 ] && echo "$out" | grep -qF "[$rule"; then
    echo "PASS  [${rule%%]*}] $name"
  else
    echo "FAIL  [${rule%%]*}] stayed silent: $name (exit $code)"; echo "$out" | tail -3; fail=1
  fi
}
# expect_pass <name> <file edit>…: the edits keep the site correct, so the check must pass. A file that does not
# exist yet is created empty first.
expect_pass() {
  name=$1; shift
  rm -rf "$TMP/case" && cp -R "$BASE" "$TMP/case"
  while [ $# -gt 0 ]; do
    [ -e "$TMP/case/$1" ] || : >"$TMP/case/$1"
    edit "$TMP/case/$1" "$2"
    shift 2
  done
  if out=$(check "$TMP/case" 2>&1); then echo "PASS  $name"; else
    echo "FAIL  $name: the check rejected a correct page"; echo "$out" | tail -3; fail=1; fi
}

# --- Before launch -------------------------------------------------------------------------------------------
set_launch true
BASE="$TMP/pre"
build "$BASE" || { echo "FAIL  the site does not build"; exit 1; }
if check "$BASE" >/dev/null 2>&1; then echo "PASS  the unbroken build passes"; else
  echo "FAIL  the unbroken build fails the check"; check "$BASE"; fail=1; fi

expect '404 page missing' 404 404.html rm
expect 'a #id a link points to is gone' dead-link contact/index.html 's/ id="builder"//'
expect '404 language switch to /zh/404/' dead-link 404.html 's#href="/zh/"#href="/zh/404/"#'
expect 'Chinese page links to an English page' lang-link zh/index.html 's#href="/zh/projects/\#ryde"#href="/projects/\#ryde"#'
expect 'relative link to a missing page' dead-link contact/index.html 's#</h1>#</h1><a href="no-such-page/">x</a>#'
expect 'link to a folder, not a page' dead-link contact/index.html 's#</h1>#</h1><a href="/fonts">x</a>#'
expect 'Chinese page, full address of an English page' lang-link zh/contact/index.html 's#</h1>#</h1><a href="https://bigshark.com.au/projects/">x</a>#'
expect 'Chinese page, relative link out of /zh/' lang-link zh/contact/index.html 's#</h1>#</h1><a href="../../projects/">x</a>#'
expect 'thanks page without noindex' noindex thanks/index.html 's#<meta name="robots"[^>]*>##'
expect '404 page names a canonical' noindex 404.html 's#</title>#</title><link rel="canonical" href="https://bigshark.com.au/">#'
expect 'public page without noindex before launch' noindex contact/index.html 's#<meta name="robots"[^>]*>##'
expect 'page without og:image' head-tags projects/index.html 's#<meta property="og:image" [^>]*>##'
expect 'og:url not the page address' head-tags projects/index.html 's#(og:url" content="[^"]*)/"#$1/x/"#'
expect 'share image not 1200x630' head-tags og.jpg 's/(\xFF[\xC0-\xC2]..\x08)\x02\x76/${1}\x02\x77/s'
expect 'two pages share a title' title projects/index.html 's#<title>[^<]*#<title>Contact a Sydney bathroom builder | Big Shark Buildings#'
expect 'English title over 60 characters' title contact/index.html 's#<title>#<title>Very long words added in front of the title #'
expect 'title without the brand' title zh/projects/index.html 's#\| 大鲨鱼施工公司</title>#</title>#'
expect 'structured data differs between pages' json-ld zh/index.html 's#("description":")#${1}x#'
expect 'phone with spaces' json-ld index.html 's#"\+61431888288"#"+61 431 888 288"#'
expect 'business page without structured data' json-ld contact/index.html 's#<script type="application/ld\+json">.*?</script>##s'
expect 'structured data is null, not an object' 'json-ld] /contact/: not a JSON object' contact/index.html 's#(<script type="application/ld\+json">).*?(</script>)#${1}null${2}#s'
expect 'share image is a PNG named og.jpg' 'head-tags] /og.jpg: missing or not a JPEG' og.jpg 's/\A.*\z/\x89PNG\r\n\x1a\n\x00\x00\x00\x0dIHDR\x00\x00\x04\xb0\x00\x00\x02\x76\x08\x02\x00\x00\x00/s'
expect 'share image without the JPEG start marker' 'head-tags] /og.jpg: missing or not a JPEG' og.jpg 's/\A\xFF\xD8/\x00\x00/'
expect 'sitemap lists the thanks page' sitemap sitemap.xml 's#</urlset>#<url><loc>https://bigshark.com.au/thanks/</loc></url></urlset>#'
expect 'sitemap misses a page' sitemap sitemap.xml 's#<url><loc>https://bigshark.com.au/contact/</loc></url>##'
expect '_routes.json missing' routes _routes.json rm
expect '_routes.json excludes the enquiry form' routes _routes.json 's#"exclude": \[#"exclude": ["/api/*", #'
expect '_routes.json excludes a page' routes _routes.json 's#"exclude": \[#"exclude": ["/contact/", #'
expect 'an asset folder not excluded' routes _routes.json 's#"/fonts/\*", ##'
expect 'a root file not excluded' routes _routes.json 's#, "/og.jpg"##'
expect 'a wildcard that also excludes a page' routes _routes.json 's#"exclude": \[#"exclude": ["/con*", #'
expect '_routes.json is null' 'routes] /_routes.json: not a JSON object' _routes.json 's#\A.*\z#null#s'
expect_pass 'a "*" rule covers the share image' _routes.json 's#"/og.jpg"#"/*.jpg"#'
expect_pass 'Cloudflare config files (_headers) need no rule' _headers 's#\A#/fonts/*\n  Cache-Control: max-age=31536000\n#'
expect 'a form page without the Turnstile widget' turnstile contact/index.html 's#<div class="cf-turnstile[^>]*>##'
expect 'the widget with another site key' turnstile contact/index.html 's#data-sitekey="[^"]*"#data-sitekey="0x4AAAAAAAother"#'
expect 'a form page without the Turnstile script' turnstile contact/index.html 's#<script[^>]*src="https://challenges.cloudflare.com/turnstile/v0/api.js"[^>]*></script>##'
expect 'the widget names a callback that is not defined' turnstile contact/index.html 's#window.enquiryChecked = #window.somethingElse = #'
expect 'the Turnstile script only in an HTML comment' turnstile contact/index.html 's#(<script[^>]*src="https://challenges.cloudflare.com/turnstile/v0/api.js"[^>]*></script>)#<!-- $1 -->#'
expect 'the callback definition commented out' turnstile contact/index.html 's#window.enquiryChecked = #// window.enquiryChecked = #'
expect 'the widget only inside <noscript>' turnstile contact/index.html 's#(<div class="cf-turnstile[^>]*>\s*</div>)#<noscript>$1</noscript>#'
expect 'the callback definition inside a /* */ comment' turnstile contact/index.html 's#(window.enquiryChecked = [^\n]*)#/*\n$1\n*/#'
expect_pass 'a callback name with $ in it' contact/index.html 's#enquiryChecked#enquiry\$Checked#g'
expect 'robots.txt blocks the site' robots robots.txt 's#Allow: /#Disallow: /#'
expect 'robots.txt names the sitemap before launch' robots robots.txt 's#$#\nSitemap: https://bigshark.com.au/sitemap.xml\n#'

# Astro leaves ">" unescaped inside attribute values; a correct page with one must still pass.
expect_pass 'a ">" inside a description' contact/index.html 's#(<meta name="description" content=")#${1}Kitchen -> bathroom. #; s#(<meta property="og:description" content=")#${1}Kitchen -> bathroom. #'
expect_pass 'a ">" in an attribute before an id' contact/index.html 's#<section id="builder"#<section data-note="a>b" id="builder"#'

# The site address as SITE_URL may give it: with a trailing slash, or another domain. Build and check must agree.
for url in https://bigshark.com.au/ https://staging.example.com; do
  if (cd "$REPO" && SITE_URL=$url npx astro build --outDir "$TMP/url" >/dev/null 2>&1 &&
    SITE_URL=$url node scripts/check-site.ts "$TMP/url" >/dev/null 2>&1); then echo "PASS  SITE_URL=$url builds and passes"; else
    echo "FAIL  SITE_URL=$url fails the check"; (cd "$REPO" && SITE_URL=$url node scripts/check-site.ts "$TMP/url" 2>&1 | sed -n 2,4p); fail=1; fi
done

# The check runs inside `npm run build`: a dead link in a page source must stop it.
edit "$REPO/src/views/Thanks.astro" 's#</h1>#</h1><a href={pathIn(zh ? "zh" : "en", "/no-such-page/")}>x</a>#'
grep -q 'no-such-page' "$REPO/src/views/Thanks.astro" || { echo "FAIL  could not plant the dead link"; fail=1; }
out=$(cd "$REPO" && SITE_URL= npm run build 2>&1); code=$?
if [ $code -ne 0 ] && echo "$out" | grep -qF '[dead-link]'; then echo "PASS  npm run build runs the site check"; else
  echo "FAIL  npm run build did not stop on a dead link (exit $code)"; fail=1; fi
cp "$ROOT/src/views/Thanks.astro" "$REPO/src/views/Thanks.astro"

# The launch guard: skeleton off while launchTodo has an item must stop the build.
set_launch false
edit "$SITE" "s/^export const launchTodo: string\[\] = \[/export const launchTodo: string[] = [\n  'verify-site: an open item',/m"
out=$(cd "$REPO" && SITE_URL= npx astro build --outDir "$TMP/launch" 2>&1); code=$?
if [ $code -ne 0 ] && echo "$out" | grep -qF 'Not ready to launch'; then echo "PASS  launch guard stops a launch with open items"; else
  echo "FAIL  launch guard did not stop the build (exit $code)"; fail=1; fi
cp "$ROOT/src/data/site.ts" "$SITE"

# --- After launch (guard set aside, as if launchTodo were empty) ----------------------------------------------
set_launch false guard-off
# A launched site has its real Turnstile key; the test key is checked below.
edit "$SITE" "s/turnstileSiteKey: '[^']*'/turnstileSiteKey: '0x4AAAAAAAverifySiteKey'/"
BASE="$TMP/post"
if build "$BASE" && check "$BASE" >/dev/null 2>&1; then echo "PASS  the launched site passes the check"; else
  echo "FAIL  the launched site fails the check"; check "$BASE"; fail=1; fi
# The site key per build: Cloudflare's builds (CF_PAGES=1) carry the real key, a build on a computer the test key.
local_key=$(grep -o 'data-sitekey="[^"]*"' "$BASE/contact/index.html" | head -1)
cf_out=$(cd "$REPO" && CF_PAGES=1 SITE_URL= npx astro build --outDir "$TMP/cf" >/dev/null 2>&1 &&
  CF_PAGES=1 SITE_URL= node scripts/check-site.ts "$TMP/cf" 2>&1); cf_code=$?
cf_key=$(grep -o 'data-sitekey="[^"]*"' "$TMP/cf/contact/index.html" 2>/dev/null | head -1)
if [ "$local_key" = 'data-sitekey="1x00000000000000000000AA"' ] && [ "$cf_key" = 'data-sitekey="0x4AAAAAAAverifySiteKey"' ] && [ $cf_code -eq 0 ]; then
  echo "PASS  Cloudflare's build carries the real site key, a local build the test key"
else
  echo "FAIL  site key per build: local $local_key, Cloudflare $cf_key (check exit $cf_code)"; echo "$cf_out" | tail -3; fail=1
fi
expect 'public page with noindex after launch' noindex contact/index.html 's#</title>#</title><meta name="robots" content="noindex">#'
expect 'robots.txt without the sitemap after launch' robots robots.txt 's#Sitemap:[^\n]*##'
# The function, launched: a Turnstile test secret lets every token pass, so it must answer "not set up" (503).
fn=$(cd "$REPO" && node --input-type=module -e "
import { onRequestPost } from './functions/api/enquiry.ts'
// Stand-ins, so the check needs no network: Turnstile passes every token, the mail API refuses.
globalThis.fetch = async (url) => new Response(String(url).includes('turnstile') ? '{\"success\":true}' : '{}', { status: String(url).includes('turnstile') ? 200 : 500 })
const f = new FormData()
for (const [k, v] of Object.entries({ lang: 'en', name: 'Sam', phone: '0400000000', suburb: 'Newtown', 'cf-turnstile-response': 't' })) f.append(k, v)
const env = { TURNSTILE_SECRET: '1x0000000000000000000000000000000AA', RESEND_API_KEY: 'k', ENQUIRY_TO: 'a@b.au', ENQUIRY_FROM: 'c@d.au' }
const r = await onRequestPost({ request: new Request('https://x.au/api/enquiry', { method: 'POST', body: f }), env })
const demo = await onRequestPost({ request: new Request('https://x.au/api/enquiry', { method: 'POST', body: f }), env: { ...env, ENQUIRY_DEMO: '1' } })
console.log(r.status, demo.status)" 2>&1)
if [ "$fn" = "503 303" ]; then echo "PASS  launched: a Turnstile test secret is refused (503); preview (demo) may use it"; else
  echo "FAIL  launched with a Turnstile test secret the function answered: $fn (want 503 303)"; fail=1; fi
edit "$SITE" "s/turnstileSiteKey: '[^']*'/turnstileSiteKey: '1x00000000000000000000AA'/"
out=$(build "$TMP/testkey" && check "$TMP/testkey" 2>&1); code=$?
if [ $code -ne 0 ] && echo "$out" | grep -qF '[turnstile] /: site.turnstileSiteKey is a Cloudflare test key'; then
  echo "PASS  [turnstile] launched with Cloudflare's test key"; else
  echo "FAIL  [turnstile] stayed silent: launched with Cloudflare's test key (exit $code)"; fail=1; fi

# --- Nothing outside the temporary folder changed ---------------------------------------------------------------
if [ "$(fingerprint)" = "$before" ]; then echo "PASS  the repo and dist/ are unchanged"; else
  echo "FAIL  the run changed the repo or dist/"; fail=1; fi

[ $fail -eq 0 ] && echo "All site rules fire." || echo "Some site rules did not fire."
exit $fail
