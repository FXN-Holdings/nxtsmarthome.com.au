#!/usr/bin/env bash
# Publish data/snapshot to data/live, the copy the running site reads (lib/live-data.ts): products, offers, merchants, price
# history and coupons. Each file is replaced atomically (temp file + rename), stores first so an offer never points at a missing one.
# Run only after the price guard passed: by the weekly job (Crontab UI) after it commits the
# snapshot, and by deploy.sh before each build.
#   --keep-prev    keep the replaced copies in data/live-prev (deploy.sh puts them back on a rollback)
#   --revalidate   then ask the running site to re-render its pages (POST /api/revalidate/ with REVALIDATE_SECRET from .env.local)
set -Eeuo pipefail
cd "$(dirname "$0")/.."
FILES=(merchants.json products.json offers.json price-history.json coupons.json)
KEEP=0; REVALIDATE=0
for a in "$@"; do case "$a" in --keep-prev) KEEP=1 ;; --revalidate) REVALIDATE=1 ;; *) echo "unknown flag: $a" >&2; exit 2 ;; esac; done
for f in "${FILES[@]}"; do
  node -e 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))' "data/snapshot/$f" || { echo "data/snapshot/$f does not parse: nothing published" >&2; exit 1; }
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
  # The weekly publisher bypasses deploy.sh. Sync before touching live prices.
  npm run media:sync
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
  cp "data/snapshot/$f" "data/live/$f.tmp"
  mv -f "data/live/$f.tmp" "data/live/$f"
  cmp "data/snapshot/$f" "data/live/$f"
done
if [ "$REVALIDATE" = 1 ]; then
  revalidate
  node scripts/price-version.mjs
  trap - ERR
  rm -rf "$backup"
  echo "Local pages marked for regeneration"
fi
echo "Published data/live ($(git log -1 --format=%h -- data/snapshot 2>/dev/null || echo uncommitted))"
