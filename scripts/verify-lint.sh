#!/bin/sh
# Proves every lint layer really runs: writes a file that breaks each rule, checks the right rule reports it,
# then removes the files. Exits 1 if any rule stays silent. Run: npm run lint:verify (also a CI job).
cd "$(dirname "$0")/.." || exit 1
FIX=src/__lint_fixtures__
FN=functions/__lint_fixtures__
IGN=design/__lint_fixtures__
mkdir -p "$FIX" "$FN" "$IGN"
# The EXIT trap first ignores further signals, so a second Ctrl-C cannot cut the clean-up short.
trap 'trap "" INT TERM HUP; rm -rf "$FIX" "$FN" "$IGN"' EXIT
# dash (sh on Linux CI) skips the EXIT trap when a signal stops the script; exiting from a signal trap runs it.
trap 'exit 130' INT TERM HUP
fail=0

# expect_rule <file> <rule id>: ESLint must report exactly this rule on this file.
# Only reported messages count: the JSON also lists suppressed ones (silenced by a comment) under the same ruleId.
reported() { node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>process.exit(JSON.parse(s)[0].messages.some(m=>m.ruleId===process.argv[1])?0:1))" "$1"; }
expect_rule() {
  if npx eslint --format json "$1" 2>/dev/null | reported "$2"; then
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

printf '<div set:html={"<b>x</b>"} />\n' >"$FIX/Html.astro"
expect_rule "$FIX/Html.astro" astro/no-set-html-directive              # set:html skips escaping (eslint.config.mjs)

# An internal link as plain text loses the page language, in each of the three ways it can be written.
printf '<a href="/projects/">x</a>\n' >"$FIX/Link1.astro"
expect_rule "$FIX/Link1.astro" local/internal-link                    # href="/…"
printf "<a href={'/projects/'}>x</a>\n" >"$FIX/Link2.astro"
expect_rule "$FIX/Link2.astro" local/internal-link                    # href={'/…'}
printf -- '---\nconst n = 1\n---\n<a href={`/projects/#${n}`}>x</a>\n' >"$FIX/Link3.astro"
expect_rule "$FIX/Link3.astro" local/internal-link                    # href={`/…`}
printf -- '---\nconst x = true\n---\n<a href={x ? "/projects/" : "/contact/"}>x</a>\n' >"$FIX/Link4.astro"
expect_rule "$FIX/Link4.astro" local/internal-link                    # href={x ? "/…" : "/…"}
printf -- '---\nconst y = "a"\n---\n<a href={"/projects/" + y}>x</a>\n' >"$FIX/Link5.astro"
expect_rule "$FIX/Link5.astro" local/internal-link                    # href={"/…" + y}
printf -- '---\nconst x = ""\n---\n<a href={x || "/zh/"}>x</a>\n' >"$FIX/Link6.astro"
expect_rule "$FIX/Link6.astro" local/internal-link                    # href={x || "/…"}
printf '{[1, 2].map((n) => <a href="/projects/">{n}</a>)}\n' >"$FIX/Link7.astro"
expect_rule "$FIX/Link7.astro" local/internal-link                    # inside a .map() list
# …and the right way passes: href() / pathIn(), a same-page #id, tel:, another site.
printf -- '---\nconst href = (p: string) => p\n---\n<a href={href("/projects/")}>a</a><a href={href("/a/") + "#x"}>e</a><a href="#x">b</a><a href="tel:1">c</a><a href="https://example.com/">d</a>\n' >"$FIX/LinkOk.astro"
if npx eslint "$FIX/LinkOk.astro" >/dev/null 2>&1; then echo "PASS  links written with href(), #id, tel: or another site pass"; else
  echo "FAIL  an allowed link was rejected"; npx eslint "$FIX/LinkOk.astro"; fail=1; fi

# Comments cannot switch rules off (noInlineConfig): each planted comment must leave its rule firing.
printf '/* eslint-disable */\ndebugger\nexport {}\n' >"$FIX/Off1.ts"
expect_rule "$FIX/Off1.ts" no-debugger                                # a blanket eslint-disable is ignored
printf '// eslint-disable-next-line no-debugger\ndebugger\nexport {}\n' >"$FIX/Off2.ts"
expect_rule "$FIX/Off2.ts" no-debugger                                # a named disable is ignored
printf '{/* eslint local/internal-link: off */}\n<a href="/projects/">x</a>\n' >"$FIX/Off3.astro"
expect_rule "$FIX/Off3.astro" local/internal-link                     # an inline rule setting is ignored
printf '{/* eslint-disable-next-line astro/no-set-html-directive */}\n<div set:html={"x"} />\n' >"$FIX/Off4.astro"
expect_rule "$FIX/Off4.astro" astro/no-set-html-directive             # a disable for set:html is ignored
rm "$FIX"/Off*

# The exceptions live in eslint.config.mjs, one file each. Every tracked source file is asked: it is linted (only the
# folders below may be ignored), comments cannot switch rules there, and each protected rule is an error except in its
# one allowed file. Widening an override, ignoring a folder or allowing comments again for a folder fails here.
# A crash of the check is a failure too, never an empty PASS.
exceptions=$(node --input-type=module -e "
import { ESLint } from 'eslint'
import { execSync } from 'node:child_process'
const allowed = { 'astro/no-set-html-directive': 'src/components/BusinessSchema.astro', 'no-control-regex': 'src/lib/enquiry.ts' }
const protectedRules = ['astro/no-set-html-directive', 'local/internal-link', 'no-control-regex']
const level = (v) => ({ off: 0, warn: 1, error: 2 })[Array.isArray(v) ? v[0] : v] ?? (Array.isArray(v) ? v[0] : v)
const eslint = new ESLint()
const files = execSync(\"git ls-files '*.astro' '*.ts' '*.mjs'\").toString().split('\\n').filter(Boolean)
const mayIgnore = ['design/', 'research/', 'questionnaire/']
for (const f of files) {
  if (await eslint.isPathIgnored(f)) {
    if (!mayIgnore.some((dir) => f.startsWith(dir))) console.log(f + ': ignored by ESLint, so no rule checks it')
    continue
  }
  const config = await eslint.calculateConfigForFile(f)
  if (config.linterOptions?.noInlineConfig !== true) console.log(f + ': comments can switch rules here (noInlineConfig)')
  const rules = config.rules ?? {}
  for (const r of protectedRules) {
    if (r !== 'no-control-regex' && !f.endsWith('.astro')) continue // the Astro rules only apply to .astro files
    const want = allowed[r] === f ? 0 : 2
    if (level(rules[r]) !== want) console.log(f + ': ' + r + ' is ' + rules[r] + ', want ' + want)
  }
}") || exceptions="the exception check crashed (exit $?)"
if [ -z "$exceptions" ]; then echo "PASS  every tracked file is linted, without rule comments, exceptions in their one file"; else
  echo "FAIL  rules do not apply everywhere:"; echo "$exceptions"; fail=1; fi
# A rule comment does nothing now, so ESLint warns about it, and lint allows no warnings: one left in the code fails.
printf '/* global foo */\nexport const a = 1 // eslint-disable-line\n' >"$FIX/Left.ts"
if npx eslint --max-warnings 0 "$FIX/Left.ts" >/dev/null 2>&1; then echo "FAIL  a rule comment left in the code passes lint"; fail=1
else echo "PASS  a rule comment left in the code fails lint (ESLint warns, --max-warnings 0)"; fi
rm "$FIX/Left.ts"
if grep -q '"lint": "eslint \. --max-warnings 0' package.json; then echo "PASS  npm run lint allows no warnings"; else
  echo "FAIL  npm run lint must run eslint with --max-warnings 0"; fail=1; fi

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
