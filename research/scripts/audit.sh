#!/bin/zsh
# For every site in research/sites.json: Lighthouse (mobile, 1 run), a desktop screenshot, and the rendered HTML.
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"; export CHROME_PATH="$C"
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36"
python3 -I -c "import json;[print(s['domain'],s['url']) for s in json.load(open('research/sites.json'))]" | while read d u; do
  [ -s research/audit/raw/$d.report.json ] && { echo "skip $d"; continue; }
  npx -y lighthouse "$u" --quiet --chrome-flags="--headless=new" --output=json --output-path=research/audit/raw/$d.report.json >/dev/null 2>&1
  "$C" --headless=new --disable-gpu --hide-scrollbars --user-agent="$UA" --window-size=1440,900 --virtual-time-budget=9000 --screenshot=research/audit/raw/$d.png "$u" >/dev/null 2>&1
  sips -s format jpeg -s formatOptions 70 -Z 1000 research/audit/raw/$d.png --out research/audit/screens/$d.jpg >/dev/null 2>&1
  "$C" --headless=new --disable-gpu --user-agent="$UA" --virtual-time-budget=9000 --dump-dom "$u" 2>/dev/null > research/audit/raw/$d.html
  echo "done $d $(wc -c < research/audit/raw/$d.html)"
done
echo ALLDONE
