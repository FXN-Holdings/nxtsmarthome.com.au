#!/usr/bin/env bash
#
# Deploy nxtsmarthome.com.au (Next.js server on this host, behind nginx; nxtsmarthome-com-au.service on 127.0.0.1:3014).
#
#   ./deploy.sh            build from the working tree, swap it in, restart
#   ./deploy.sh --pull     git pull --ff-only first
#   ./deploy.sh --install  npm ci first (after package.json / package-lock.json changed)
#
# The build goes into .next-new while the site keeps serving from .next; only when it succeeds are they swapped
# (the old build is kept in .next-prev) and the service restarted. If the restarted site does not answer 200, the old
# build is put back. Refuses a dirty working tree unless --allow-dirty (the tree IS production).
# Prices, offers, products, price history and coupons no longer need a deploy (lib/live-data.ts, scripts/publish-live-data.sh):
# deploy for code, articles, the sitemap's product list, redirects and anything else built in.
# The Cloudflare Pages / R2 setup this replaced (2-9 Dec 2026) is in git history before the local-hosting change.
set -euo pipefail
cd "$(dirname "$0")"
# Share the weekly publisher's lock so builds cannot swap data during a price refresh.
exec 9>/run/nxt-publish.lock
flock -n 9 || { echo "Another publish is running" >&2; exit 1; }

PULL=0; INSTALL=0; ALLOW_DIRTY=0
for a in "$@"; do
  case "$a" in
    --pull) PULL=1 ;;
    --install) INSTALL=1 ;;
    --allow-dirty) ALLOW_DIRTY=1 ;;
    *) echo "unknown flag: $a" >&2; exit 2 ;;
  esac
done

export PATH=/usr/local/lib/nodejs/current/bin:$PATH
export NODE_OPTIONS=--max-old-space-size=2048

[ "$PULL" = 1 ] && git pull --ff-only
# The Strapi sync in every build refreshes this tracked price seed, so a change there never blocks a deploy.
CHANGES=$(git status --porcelain -- . ':(exclude)data/snapshot/offers.json')
if [ -n "$CHANGES" ] && [ "$ALLOW_DIRTY" = 0 ]; then
  echo "working tree is dirty -- commit, stash, or pass --allow-dirty" >&2
  echo "$CHANGES" >&2
  exit 1
fi
[ "$INSTALL" = 1 ] && npm ci --no-audit --no-fund

# Verify images before publishing live data or building cover URLs.
npm run media:sync

# Refresh site content while retaining live Strapi prices.
scripts/publish-live-data.sh --keep-prev
restore_live() { [ -d data/live-prev ] && rm -rf data/live && mv data/live-prev data/live && echo "data/live restored" >&2 || true; }

rm -rf .next-new
BUILD_LOG="$(mktemp -t nxtsmarthome-com-au-build-XXXXXX.log)"
if ! NEXT_DIST_DIR=.next-new npm run build 2>&1 | tee "$BUILD_LOG"; then
  echo "build failed -- the previous build is still serving. Log: $BUILD_LOG" >&2
  rm -rf .next-new
  restore_live
  exit 1
fi
rm -f "$BUILD_LOG"

rm -rf .next-prev
[ -d .next ] && mv .next .next-prev
mv .next-new .next
systemctl restart nxtsmarthome-com-au.service

for _ in $(seq 1 20); do
  sleep 2
  code=$(curl -s -o /dev/null -w '%{http_code}' -m 20 -H 'Host: nxtsmarthome.com.au' http://127.0.0.1:3014/ || true)
  [ "$code" = "200" ] && { node scripts/price-version.mjs; echo "deployed: $(git log --oneline -1)"; exit 0; }
done
echo "site did not return 200 after restart -- rolling back to the previous build" >&2
if [ -d .next-prev ]; then
  rm -rf .next-failed; mv .next .next-failed; mv .next-prev .next
  restore_live
  systemctl restart nxtsmarthome-com-au.service
  echo "rolled back; the failed build is in .next-failed. Check: journalctl -u nxtsmarthome-com-au -n 50 / /var/log/nxtsmarthome-com-au.log" >&2
fi
exit 1
