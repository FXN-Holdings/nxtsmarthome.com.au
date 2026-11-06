#!/usr/bin/env bash
# Weekly retailer prices/offers refresh for nxtsmarthome.com.au. Runs from cronmanager (cron.fxnstudio.com), Sundays.
#
# Source: DataForSEO Google Shopping Sellers (Australia), keyed on each product's googleProductId (about $0.001 a
# product, so about $0.23 a run for the 229 products that have one). It updates retailer prices, availability and the
# per-retailer price history in public/data/products.json (see scripts/refresh-prices-dataforseo.mjs). The site is a
# static export, so a change only reaches visitors after a commit and push (Cloudflare Pages rebuilds). That step is
# OFF by default: set AUTO_DEPLOY=1 to commit and push products.json.
#
#   ./scripts/weekly-prices.sh                    refresh, leave the change uncommitted for review
#   AUTO_DEPLOY=1 ./scripts/weekly-prices.sh      refresh, then commit and push only products.json
#   PLAN=1 ./scripts/weekly-prices.sh             print the plan and cost; no network, no spend
#   LIMIT=5 ./scripts/weekly-prices.sh            a small test
#
# Needs DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD in static/.env.local. Aborts, spending nothing, if products.json already
# has uncommitted changes (they would be mixed into the refresh), or if the estimate is over MAX_COST (default 1).
set -uo pipefail
export PATH=/usr/local/lib/nodejs/current/bin:$PATH
SITE="$(cd "$(dirname "$0")/.." && pwd)"
cd "$SITE" || exit 1
FILE=public/data/products.json
echo "=== $(date -u '+%F %T') UTC nxtsmarthome weekly prices"

if [ "${PLAN:-0}" = "1" ]; then
  exec node scripts/refresh-prices-dataforseo.mjs ${LIMIT:+--limit=$LIMIT}
fi

if ! git diff --quiet -- "$FILE"; then
  echo "$FILE has uncommitted changes (last week's refresh not reviewed yet?); refusing to refresh over them." >&2
  exit 2
fi

node scripts/refresh-prices-dataforseo.mjs --run --add-offers --max-cost="${MAX_COST:-1}" ${LIMIT:+--limit=$LIMIT} || exit 1

if git diff --quiet -- "$FILE"; then
  echo "No price changes this week."
  exit 0
fi
git --no-pager diff --stat -- "$FILE" | tail -1

if [ "${AUTO_DEPLOY:-0}" = "1" ]; then
  git add "$FILE" &&
    git commit -q -m "Weekly prices and offers refresh ($(date -u +%F))" &&
    git push origin main &&
    echo "Committed and pushed; Cloudflare Pages is rebuilding."
else
  echo "Changes left uncommitted for review (AUTO_DEPLOY=1 would commit and push them)."
fi
