#!/bin/sh
# Proves every lint layer really runs: writes a file that breaks each rule, checks the right rule reports it,
# then removes the files. Exits 1 if any rule stays silent. Run: npm run lint:verify (also a CI job).
cd "$(dirname "$0")/.." || exit 1
FIX=src/__lint_fixtures__
FN=functions/__lint_fixtures__
IGN=design/__lint_fixtures__
mkdir -p "$FIX" "$FN" "$IGN"
trap 'rm -rf "$FIX" "$FN" "$IGN"' EXIT
fail=0

# expect_rule <file> <rule id>: ESLint must report exactly this rule on this file.
expect_rule() {
  if npx eslint --format json "$1" 2>/dev/null | grep -q "\"ruleId\":\"$2\""; then
    echo "PASS  $2  ($1)"
  else
    echo "FAIL  $2 did not fire on $1"; fail=1
  fi
}

printf 'export const x = 1\ndebugger\n' >"$FIX/js.ts"
expect_rule "$FIX/js.ts" no-debugger                                  # @eslint/js recommended, .ts

printf 'export const f = (v: any) => v\n' >"$FIX/ts.ts"
expect_rule "$FIX/ts.ts" @typescript-eslint/no-explicit-any           # typescript-eslint recommended

printf 'const unused = 1\nexport {}\n' >"$FIX/unused.ts"
expect_rule "$FIX/unused.ts" @typescript-eslint/no-unused-vars        # typescript-eslint recommended

printf 'export const y = 1\ndebugger\n' >"$FN/fn.ts"
expect_rule "$FN/fn.ts" no-debugger                                   # functions/ is linted too

printf -- '---\ndebugger\n---\n<p>x</p>\n' >"$FIX/Front.astro"
expect_rule "$FIX/Front.astro" no-debugger                            # .astro frontmatter

printf '<p>x</p>\n<script>\n  debugger\n</script>\n' >"$FIX/Script.astro"
expect_rule "$FIX/Script.astro" no-debugger                           # .astro client <script>

printf '<div set:html="a" set:text="b"></div>\n' >"$FIX/Set.astro"
expect_rule "$FIX/Set.astro" astro/no-conflict-set-directives         # eslint-plugin-astro recommended

printf -- '---\nconst c = 1\n---\n<p>x</p>\n<style define:vars={{ c }}>\n  p { color: red; }\n</style>\n' >"$FIX/Vars.astro"
expect_rule "$FIX/Vars.astro" astro/no-unused-define-vars-in-style    # eslint-plugin-astro recommended

# Broken Astro syntax is stopped by the parser before any rule runs (astro/valid-compile covers what parses).
printf -- '---\nconst a = 1\n---\n<div>{a</div>\n' >"$FIX/Bad.astro"
if npx eslint "$FIX/Bad.astro" 2>&1 | grep -q 'Parsing error'; then
  echo "PASS  broken .astro syntax fails ESLint (parsing error)"
else
  echo "FAIL  broken .astro syntax passed ESLint"; fail=1
fi

# eslint-config-prettier must turn off rules that fight Prettier (no-unexpected-multiline is on in js recommended).
if npx eslint --print-config src/lib/enquiry.ts | grep -A1 '"no-unexpected-multiline"' | grep -Eq '^ *(0|"off")'; then
  echo "PASS  eslint-config-prettier turns no-unexpected-multiline off"
else
  echo "FAIL  eslint-config-prettier is not applied"; fail=1
fi

# Ignored folders stay ignored.
printf 'debugger\n' >"$IGN/ignored.ts"
if npx eslint --no-warn-ignored "$IGN/ignored.ts" >/dev/null 2>&1; then
  echo "PASS  design/ is ignored by ESLint"
else
  echo "FAIL  design/ is linted although it is in ignores"; fail=1
fi

# Prettier: each file breaks one setting; --check must reject it.
expect_unformatted() {
  if npx prettier --check "$1" >/dev/null 2>&1; then
    echo "FAIL  Prettier accepted $2 ($1)"; fail=1
  else
    echo "PASS  Prettier rejects $2"
  fi
}
printf "export const a = 1;\n" >"$FIX/semi.ts"
expect_unformatted "$FIX/semi.ts" 'a semicolon (semi: false)'
printf 'export const a = "x"\n' >"$FIX/quote.ts"
expect_unformatted "$FIX/quote.ts" 'double quotes (singleQuote)'
printf 'export const o = {\n  a: 1,\n  b: 2\n}\n' >"$FIX/comma.ts"
expect_unformatted "$FIX/comma.ts" 'a missing trailing comma (trailingComma: all)'
printf "export const s = ['aaaaaaaaaaaaaaaaaaaa', 'bbbbbbbbbbbbbbbbbbbb', 'cccccccccccccccccccc', 'dddddddddddddddddddd', 'eeeeeeeeee']\n" >"$FIX/width.ts"
expect_unformatted "$FIX/width.ts" 'a line over 110 characters (printWidth)'
printf 'export function f() {\n    return 1\n}\n' >"$FIX/indent.ts"
expect_unformatted "$FIX/indent.ts" '4-space indent (2 spaces from .editorconfig)'
printf '<div><p>x</p>   </div>\n' >"$FIX/Fmt.astro"
expect_unformatted "$FIX/Fmt.astro" 'an unformatted .astro file (prettier-plugin-astro)'

# A correctly written file must pass both, so the checks above fail for the right reason.
printf "export const ok = { a: 'x', b: 2 }\n" >"$FIX/ok.ts"
if npx eslint "$FIX/ok.ts" >/dev/null 2>&1 && npx prettier --check "$FIX/ok.ts" >/dev/null 2>&1; then
  echo "PASS  a clean file passes ESLint and Prettier"
else
  echo "FAIL  a clean file was rejected"; fail=1
fi

[ $fail -eq 0 ] && echo "All lint rules fire." || echo "Some lint rules did not fire."
exit $fail
