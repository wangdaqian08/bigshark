#!/bin/sh
# Proves the two-language text checks really run: breaks each rule on purpose in the real files, checks the result,
# then puts the files back. Exits 1 if any case gives the wrong result. Run: npm run i18n:verify (also a CI job).
cd "$(dirname "$0")/.." || exit 1
EN=src/locales/en.json
ZH=src/locales/zh.json
LOCK=src/locales/i18n.lock.json
PAGE=src/views/Thanks.astro
TMP=$(mktemp -d)
for f in "$EN" "$ZH" "$LOCK" "$PAGE"; do cp "$f" "$TMP/$(basename "$f")"; done
restore() { for f in "$EN" "$ZH" "$LOCK" "$PAGE"; do cp "$TMP/$(basename "$f")" "$f"; done; }
# The EXIT trap first ignores further signals, so a second Ctrl-C cannot cut the restore short.
trap 'trap "" INT TERM HUP; restore; rm -rf "$TMP"' EXIT
# dash (sh on Linux CI) skips the EXIT trap when a signal stops the script; exiting from a signal trap runs it,
# so the files are put back once.
trap 'exit 130' INT TERM HUP
fail=0

# expect <name> <pass|fail> <message or -> <command...>: check the exit code and the message, then restore the files.
expect() {
  name=$1 want=$2 msg=$3; shift 3
  out=$("$@" 2>&1); code=$?
  if { [ "$want" = fail ] && [ $code -ne 0 ] && echo "$out" | grep -qF "$msg"; } || { [ "$want" = pass ] && [ $code -eq 0 ]; }; then
    echo "PASS  $name"
  else
    echo "FAIL  $name (exit $code)"; echo "$out" | tail -5; fail=1
  fi
  restore
}
edit() { sed -i.bak "s/$2/$3/" "$1" && rm -f "$1.bak"; }

grep -q '"h1": "Got it",' "$EN" && grep -q '"h1": "已收到",' "$ZH" || { echo "FAIL  fixture text not found"; exit 1; }

edit "$EN" '"Got it"' '"Got it!"'
expect 'English changed alone: npm run build stops' fail 'thanks.h1: English changed, Chinese did not' npm run build

edit "$ZH" '"已收到"' '"已收悉"'
expect 'Chinese changed alone: stops' fail 'thanks.h1: Chinese changed, English did not' node scripts/i18n-lock.ts

edit "$EN" '"Got it"' '"Got it!"'; edit "$ZH" '"已收到"' '"已收悉"'
expect 'both languages changed: passes' pass - node scripts/i18n-lock.ts

edit "$EN" '"h1": "Got it",' '"h1": "Got it", "extra": "More",'
expect 'key in en.json only: stops' fail 'thanks.extra: only in en.json' node scripts/i18n-lock.ts

edit "$ZH" '"已收到"' '"已收到 {name}"'
expect 'different placeholders: stops' fail 'thanks.h1: placeholders differ' node scripts/i18n-lock.ts

edit "$EN" '"Got it"' '""'
expect 'empty text: stops' fail 'thanks.h1: empty, or not text' node scripts/i18n-lock.ts

# Built into the temp folder, so a failed build never leaves dist/ (served by the local preview) half empty.
edit "$PAGE" 'c\.h1' 'c.h11'
expect 'page uses a key that does not exist: the build stops' fail 'Text key "en.thanks.h11" is not in src/locales/en.json' npx astro build --outDir "$TMP/dist"

edit "$EN" '"Got it"' '"Got it!"'
expect 'one language changed, then confirmed: passes' pass - node scripts/i18n-lock.ts --confirm thanks.h1

edit "$EN" '"Got it"' '"Got it!"'; edit "$ZH" '"已收到"' '"已收悉"'
expect 'both changed but not recorded: CI stops' fail 'i18n.lock.json is out of date' node scripts/i18n-lock.ts --ci

expect 'nothing changed: CI passes' pass - node scripts/i18n-lock.ts --ci

[ $fail -eq 0 ] && echo "All text rules fire." || echo "Some text rules did not fire."
exit $fail
