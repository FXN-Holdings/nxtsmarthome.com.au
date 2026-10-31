#!/usr/bin/env bash
# Cloudflare Pages build command: `bash scripts/pages-build.sh`, output directory `out`.
#
# Pages itself runs `npm run build:cloudflare`; this is the stricter local/manual equivalent.
# Content is read from Git only (content/articles/, data/snapshot/) — no CMS is contacted, so
# no CMS credentials are needed. The Geniuslink id is checked because affiliate links are
# injected after the export and a missing id ships a site with none; it is normally set in
# .env.production. Refuses to publish an export that is missing its pages or redirect rules.
set -euo pipefail
cd "$(dirname "$0")/.."

# .env.production is committed and holds the public build settings.
if [ -f .env.production ]; then set -a; . ./.env.production; set +a; fi

required=(NEXT_PUBLIC_GENIUSLINK_TSID)
missing=()
for name in "${required[@]}"; do
  [ -n "${!name:-}" ] || missing+=("$name")
done
if [ ${#missing[@]} -gt 0 ]; then
  echo "pages-build: missing environment variables: ${missing[*]}" >&2
  echo "Set them in Pages → Settings → Variables and Secrets (Production and Preview), then retry." >&2
  exit 1
fi

STATIC_EXPORT=1 npm run build:cloudflare

for f in out/index.html out/404.html out/_redirects out/_headers; do
  [ -s "$f" ] || { echo "pages-build: $f is missing or empty — not publishing." >&2; exit 1; }
done
lines=$(grep -cv '^\s*\(#\|$\)' out/_redirects || true)
if [ "$lines" -gt 2100 ]; then
  echo "pages-build: out/_redirects has $lines rules; Pages allows 2,000 static + 100 dynamic." >&2
  exit 1
fi
echo "pages-build: ok — $(find out -name '*.html' | wc -l) HTML files, $lines redirect rules."
