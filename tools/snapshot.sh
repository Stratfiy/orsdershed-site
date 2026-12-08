#!/usr/bin/env bash
# Saves the pages of the live site, exactly as served, into original/.
set -uo pipefail
BASE="https://www.ordershed.com"
OUT="original"
rm -rf "$OUT"; mkdir -p "$OUT"
: > "$OUT/_status.txt"
get() {  # get <url path> <file under original/>
  local path="$1" file="$OUT/$2"
  mkdir -p "$(dirname "$file")"
  local res
  res=$(curl -sS --retry 3 --max-time 40 -o "$file" -w '%{http_code} %{redirect_url}' "$BASE$path" || echo "000")
  echo "$path $res" >> "$OUT/_status.txt"
}
get /sitemap.xml sitemap.xml
get /robots.txt robots.txt
for f in styles.css app.js assets/favicon.svg assets/social-card.png assets/social-card.svg; do get "/$f" "$f"; done
get / index.html
grep -o '<loc>[^<]*</loc>' "$OUT/sitemap.xml" | sed -e 's#<loc>##' -e 's#</loc>##' -e 's#^https\?://[^/]*##' | sort -u | while read -r p; do
  [ -z "$p" ] && continue
  [ "$p" = "/" ] && continue
  get "$p" "${p#/}index.html"
done
cat "$OUT/_status.txt"
