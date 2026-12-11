#!/usr/bin/env bash
# Publish data/snapshot to data/live, the copy the running site reads (lib/live-data.ts): products, offers, merchants, price
# history and coupons. Each file is replaced atomically (temp file + rename), stores first so an offer never points at a missing one.
# Run only after the price guard passed: by the daily job (cronmanager scripts/prices-nxtsmarthome.sh) after it commits the
# snapshot, and by deploy.sh before each build.
#   --keep-prev    keep the replaced copies in data/live-prev (deploy.sh puts them back on a rollback)
#   --revalidate   then ask the running site to re-render its pages (POST /api/revalidate/ with REVALIDATE_SECRET from .env.local)
set -euo pipefail
cd "$(dirname "$0")/.."
FILES=(merchants.json products.json offers.json price-history.json coupons.json)
KEEP=0; REVALIDATE=0
for a in "$@"; do case "$a" in --keep-prev) KEEP=1 ;; --revalidate) REVALIDATE=1 ;; *) echo "unknown flag: $a" >&2; exit 2 ;; esac; done
for f in "${FILES[@]}"; do
  node -e 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))' "data/snapshot/$f" || { echo "data/snapshot/$f does not parse: nothing published" >&2; exit 1; }
done
mkdir -p data/live
if [ "$KEEP" = 1 ]; then rm -rf data/live-prev; cp -a data/live data/live-prev; fi
for f in "${FILES[@]}"; do cp "data/snapshot/$f" "data/live/$f.tmp" && mv -f "data/live/$f.tmp" "data/live/$f"; done
echo "published data/live ($(git log -1 --format=%h -- data/snapshot 2>/dev/null || echo uncommitted))"
if [ "$REVALIDATE" = 1 ]; then
  SECRET="$(grep '^REVALIDATE_SECRET=' .env.local | cut -d= -f2-)"
  [ -n "$SECRET" ] || { echo "REVALIDATE_SECRET is missing from .env.local: pages keep their old prices until the next deploy" >&2; exit 1; }
  code=$(curl -s -o /dev/null -w '%{http_code}' -m 30 -X POST -H "x-revalidate-secret: $SECRET" http://127.0.0.1:3014/api/revalidate/ || true)
  [ "$code" = 200 ] || { echo "revalidate failed (HTTP $code): pages keep their old prices until the next deploy or a retry" >&2; exit 1; }
  echo "pages revalidated: they re-render with the new data on their next visit"
fi
