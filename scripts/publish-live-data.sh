#!/usr/bin/env bash
# Caller holds /run/nxt-publish.lock. Deployments seed prices on first install only.
set -Eeuo pipefail
cd "$(dirname "$0")/.."
SOURCE=data/snapshot
FILES=(merchants.json products.json coupons.json)
KEEP=0; REVALIDATE=0; PRICES=0
for a in "$@"; do
  case "$a" in
    --keep-prev) KEEP=1 ;;
    --revalidate) REVALIDATE=1 ;;
    --prices-from=/*) SOURCE=${a#*=}; PRICES=1; REVALIDATE=1 ;;
    *) echo "unknown flag: $a" >&2; exit 2 ;;
  esac
done
if (( PRICES )); then
  FILES=(offers.json price-history.json)
elif [[ ! -e data/live/offers.json && ! -e data/live/price-history.json ]]; then
  FILES+=(offers.json price-history.json)
elif [[ ! -s data/live/offers.json || ! -s data/live/price-history.json ]]; then
  echo 'Incomplete live prices. Restore the missing file before deploying.' >&2
  exit 1
fi
for f in "${FILES[@]}"; do
  node -e 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))' "$SOURCE/$f" || { echo "$SOURCE/$f does not parse: nothing published" >&2; exit 1; }
done
mkdir -p data/live
if [ "$REVALIDATE" = 1 ]; then
  SECRET="$(sed -n 's/^REVALIDATE_SECRET=//p' .env.local)"
  [ "${#SECRET}" -ge 32 ] || { echo "Missing revalidation secret" >&2; exit 1; }
  revalidate() {
    printf 'x-revalidate-secret: %s\n' "$SECRET" |
      curl -fsS --max-time 30 -X POST -H @- http://127.0.0.1:3014/api/revalidate/ |
      node -e 'if (JSON.parse(require("fs").readFileSync(0)).revalidated !== true) process.exit(1)'
  }
  if (( ! PRICES )); then npm run media:sync; fi
  backup=$(mktemp -d data/price-rollback.XXXXXXXX)
  cp -a data/live "$backup/live"
  rollback() {
    trap - ERR
    echo "Publication failed. Restoring previous live data." >&2
    for f in "${FILES[@]}"; do
      if [ -f "$backup/live/$f" ]; then mv -f "$backup/live/$f" "data/live/$f"; else rm -f "data/live/$f"; fi
      rm -f "data/live/$f.tmp"
    done
    revalidate || echo "Check the local revalidation endpoint before retrying." >&2
    rm -rf "$backup"
    exit 1
  }
  trap rollback ERR
fi
if [ "$KEEP" = 1 ]; then rm -rf data/live-prev; cp -a data/live data/live-prev; fi
for f in "${FILES[@]}"; do
  install -m 644 "$SOURCE/$f" "data/live/$f.tmp"
  mv -f "data/live/$f.tmp" "data/live/$f"
  cmp "$SOURCE/$f" "data/live/$f"
done
if [ "$REVALIDATE" = 1 ]; then
  revalidate
  node scripts/price-version.mjs
  trap - ERR
  rm -rf "$backup"
  echo "Local pages marked for regeneration"
fi
echo "Published data/live: ${FILES[*]}"
