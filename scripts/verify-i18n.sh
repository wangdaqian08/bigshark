#!/bin/sh
# Proves the two-language text check really runs: changes a real text on purpose, checks the result, puts it back.
# Exits 1 if any case gives the wrong result. Run: npm run i18n:verify (also a CI job).
cd "$(dirname "$0")/.." || exit 1
F=src/text/thanks.ts
L=src/text/i18n.lock.json
TMP=$(mktemp -d)
cp "$F" "$TMP/text" && cp "$L" "$TMP/lock"
restore() { cp "$TMP/text" "$F" && cp "$TMP/lock" "$L"; }
trap 'restore; rm -rf "$TMP"' EXIT
fail=0
H1="h1: { en: 'Got it', zh: '收到了' }"

# expect <name> <pass|fail> <message or -> <command...>: run the command on the changed file, check exit code and output.
expect() {
  name=$1 want=$2 msg=$3; shift 3
  out=$("$@" 2>&1); code=$?
  if { [ "$want" = fail ] && [ $code -ne 0 ] && echo "$out" | grep -q "$msg"; } || { [ "$want" = pass ] && [ $code -eq 0 ]; }; then
    echo "PASS  $name"
  else
    echo "FAIL  $name (exit $code)"; echo "$out" | tail -5; fail=1
  fi
  restore
}
edit() { sed -i.bak "s/$1/$2/" "$F" && rm -f "$F.bak"; }

grep -q "$H1" "$F" || { echo "FAIL  fixture text not found in $F"; exit 1; }

edit "en: 'Got it'" "en: 'Got it!'"
expect 'English changed alone: npm run build stops' fail 'thanks.h1: English changed, Chinese did not' npm run build

edit "zh: '收到了'" "zh: '收到啦'"
expect 'Chinese changed alone: stops' fail 'thanks.h1: Chinese changed, English did not' node scripts/i18n-lock.ts

edit "$H1" "h1: { en: 'Got it!', zh: '收到啦' }"
expect 'both languages changed: passes' pass - node scripts/i18n-lock.ts

edit "$H1" "h1: { en: 'Got it' }"
expect 'Chinese left out: stops' fail 'thanks.h1: only one language' node scripts/i18n-lock.ts

edit "$H1" "h1: 'Got it'"
expect 'text with no language: stops' fail 'thanks.h1: no language' node scripts/i18n-lock.ts

edit "en: 'Got it'" "en: 'Got it!'"
expect 'one language changed, then confirmed: passes' pass - node scripts/i18n-lock.ts --confirm thanks.h1

edit "$H1" "h1: { en: 'Got it!', zh: '收到啦' }"
expect 'both changed but not recorded: CI stops' fail 'i18n.lock.json is out of date' node scripts/i18n-lock.ts --ci

expect 'nothing changed: CI passes' pass - node scripts/i18n-lock.ts --ci

[ $fail -eq 0 ] && echo "All text rules fire." || echo "Some text rules did not fire."
exit $fail
