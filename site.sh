#!/bin/sh
# Start, stop and check the local site.  Usage: ./site.sh start | stop | status | dev
# Only touches bigshark's ports (preview 8790, dev 4330), so other projects keep running.
cd "$(dirname "$0")" || exit 1

PREVIEW_PORT=8790
DEV_PORT=4330
LOG=.wrangler/site.log

running() { lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1; }
lan_ip() { ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null; }
show() {
  echo "  Computer: http://localhost:$1/"
  ip=$(lan_ip); [ -n "$ip" ] && echo "  Phone:    http://$ip:$1/  (same WiFi)"
}

case "$1" in
  start)
    if running $PREVIEW_PORT; then echo "Preview is already running."; show $PREVIEW_PORT; exit 0; fi
    echo "Building..."
    npm run build >/dev/null 2>&1 || { echo "Build failed. Run: npm run build"; exit 1; }
    mkdir -p .wrangler
    nohup npm run serve >"$LOG" 2>&1 &
    i=0; until running $PREVIEW_PORT; do
      i=$((i + 1)); [ $i -gt 30 ] && { echo "Preview did not start. Log: $LOG"; exit 1; }; sleep 1
    done
    echo "Preview started."; show $PREVIEW_PORT; echo "  Log: $LOG"
    ;;
  stop)
    pkill -f "wrangler pages dev ./dist --port $PREVIEW_PORT" 2>/dev/null
    npx astro dev stop >/dev/null 2>&1
    i=0; while { running $PREVIEW_PORT || running $DEV_PORT; } && [ $i -lt 10 ]; do i=$((i + 1)); sleep 1; done
    if running $PREVIEW_PORT || running $DEV_PORT; then echo "Something is still running. Check: ./site.sh status"; exit 1; fi
    echo "Stopped."
    ;;
  status)
    if running $PREVIEW_PORT; then echo "Preview: running"; show $PREVIEW_PORT; else echo "Preview: stopped"; fi
    if running $DEV_PORT; then echo "Dev:     running"; show $DEV_PORT; else echo "Dev:     stopped"; fi
    ;;
  dev)
    if running $DEV_PORT; then echo "Dev is already running."; show $DEV_PORT; exit 0; fi
    echo "Dev mode: the page refreshes when code changes. Press Ctrl+C to stop."; show $DEV_PORT
    exec npm run dev
    ;;
  *)
    echo "Usage: ./site.sh start | stop | status | dev"
    echo "  start   build, then run the preview in the background"
    echo "  stop    stop the preview and dev mode"
    echo "  status  show what is running, with its addresses"
    echo "  dev     run dev mode in this terminal"
    exit 1
    ;;
esac
