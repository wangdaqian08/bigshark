#!/bin/sh
# Proves the site check really runs: breaks each rule on purpose and checks the right rule reports it. Also proves
# the check is wired into `npm run build` and that the launch guard in src/data/site.ts still stops a launch with
# open items. Exits 1 if any case gives the wrong result. Run: npm run site:verify (also a CI job).
# It builds into a temporary folder and puts every source file back, so dist/ and the repo are left as they were.
cd "$(dirname "$0")/.." || exit 1
TMP=$(mktemp -d)
SITE=src/data/site.ts
PAGE=src/views/Thanks.astro
cp "$SITE" "$TMP/site.ts"
cp "$PAGE" "$TMP/Thanks.astro"
restore() { cp "$TMP/site.ts" "$SITE"; cp "$TMP/Thanks.astro" "$PAGE"; }
trap 'restore; rm -rf "$TMP"' EXIT
fail=0
# Portable in-place edit (GNU and BSD sed differ): perl reads the whole file, text or binary, on Linux CI and macOS.
edit() { perl -0777 -pi -e "$2" "$1"; }

npx astro build --outDir "$TMP/base" >/dev/null 2>&1 || { echo "FAIL  the site does not build"; exit 1; }

# expect <name> <rule> <perl edits…>: a fresh copy of the build, broken by the edits, must fail with [rule].
# Each edit is "<file under the build> <perl substitution>".
expect() {
  name=$1 rule=$2; shift 2
  rm -rf "$TMP/case" && cp -R "$TMP/base" "$TMP/case"
  while [ $# -gt 0 ]; do
    if [ "$2" = rm ]; then rm "$TMP/case/$1"; else edit "$TMP/case/$1" "$2"; fi
    shift 2
  done
  out=$(node scripts/check-site.ts "$TMP/case" 2>&1); code=$?
  if [ $code -ne 0 ] && echo "$out" | grep -qF "[$rule]"; then
    echo "PASS  [$rule] $name"
  else
    echo "FAIL  [$rule] stayed silent: $name (exit $code)"; echo "$out" | tail -3; fail=1
  fi
}

# The unbroken build must pass, so every case below fails for its own reason.
if node scripts/check-site.ts "$TMP/base" >/dev/null 2>&1; then echo "PASS  the unbroken build passes"; else
  echo "FAIL  the unbroken build fails the check"; node scripts/check-site.ts "$TMP/base"; fail=1; fi

expect '404 page missing' 404 404.html rm
expect 'a #id a link points to is gone' dead-link contact/index.html 's/ id="builder"//'
expect '404 language switch to /zh/404/' dead-link 404.html 's#href="/zh/"#href="/zh/404/"#'
expect 'Chinese page links to an English page' lang-link zh/index.html 's#href="/zh/projects/\#ryde"#href="/projects/\#ryde"#'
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
expect 'sitemap lists the thanks page' sitemap sitemap.xml 's#</urlset>#<url><loc>https://bigshark.com.au/thanks/</loc></url></urlset>#'
expect 'sitemap misses a page' sitemap sitemap.xml 's#<url><loc>https://bigshark.com.au/contact/</loc></url>##'
expect 'robots.txt blocks the site' robots robots.txt 's#Allow: /#Disallow: /#'
expect 'robots.txt names the sitemap before launch' robots robots.txt 's#$#\nSitemap: https://bigshark.com.au/sitemap.xml\n#'

# The check runs inside `npm run build`: a dead link in a page source must stop it.
edit "$PAGE" 's#</h1>#</h1><a href="/zh/no-such-page/">x</a>#'
out=$(npm run build 2>&1); code=$?
if [ $code -ne 0 ] && echo "$out" | grep -qF '[dead-link]'; then echo "PASS  npm run build runs the site check"; else
  echo "FAIL  npm run build did not stop on a dead link (exit $code)"; fail=1; fi
restore
npx astro build >/dev/null 2>&1 # that build wrote the broken page to dist/; build it again from the restored source

# The launch guard: skeleton off while launchTodo has items must stop the build.
edit "$SITE" 's/skeleton: true,/skeleton: false,/'
out=$(npx astro build --outDir "$TMP/launch" 2>&1); code=$?
if [ $code -ne 0 ] && echo "$out" | grep -qF 'Not ready to launch'; then echo "PASS  launch guard stops a launch with open items"; else
  echo "FAIL  launch guard did not stop the build (exit $code)"; fail=1; fi

# After launch (guard set aside for this test only): the build passes, and the after-launch rules fire.
edit "$SITE" 's/^if \(!site\.skeleton && launchTodo\.length\) \{/if (false) {/m'
if npx astro build --outDir "$TMP/base" >/dev/null 2>&1 && node scripts/check-site.ts "$TMP/base" >/dev/null 2>&1; then
  echo "PASS  the launched site passes the check"
else
  echo "FAIL  the launched site fails the check"; node scripts/check-site.ts "$TMP/base"; fail=1
fi
expect 'public page with noindex after launch' noindex contact/index.html 's#</title>#</title><meta name="robots" content="noindex">#'
expect 'robots.txt without the sitemap after launch' robots robots.txt 's#Sitemap:[^\n]*##'
restore

[ $fail -eq 0 ] && echo "All site rules fire." || echo "Some site rules did not fire."
exit $fail
