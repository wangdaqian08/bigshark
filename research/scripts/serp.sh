#!/bin/zsh
# Fetch Google AU result pages with the local Chrome (results are localised to this machine's Sydney IP).
# usage: serp.sh <slug> "<query>"   -> research/serp/raw/<slug>-p1.html, -p2.html
C="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36"
slug=$1; q=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote_plus(sys.argv[1]))" "$2")
for p in 1 2; do
  start=$(( (p-1)*10 ))
  "$C" --headless=new --disable-gpu --user-agent="$UA" --virtual-time-budget=6000 --dump-dom \
    "https://www.google.com.au/search?q=$q&hl=en&gl=au&start=$start" 2>/dev/null > "research/serp/raw/$slug-p$p.html"
  sleep 4
done
