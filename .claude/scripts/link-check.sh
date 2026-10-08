#!/usr/bin/env bash
# Checks every external link in the portfolio source. Prints one line per URL: STATUS<TAB>URL
# Usage: .claude/scripts/link-check.sh   (run from the repo root)
set -u
src="artifacts/juhi-portfolio"
grep -rhoE "https?://[^\"' )\`<>]+" "$src/src" "$src/index.html" \
  | grep -vE '^https?://(www\.w3\.org|fonts\.(googleapis|gstatic)\.com)' \
  | sort -u > "${TMPDIR:-/tmp}/portfolio-links.txt"
total=$(wc -l < "${TMPDIR:-/tmp}/portfolio-links.txt" | tr -d ' ')
while IFS= read -r url; do
  code=$(curl -sS -o /dev/null -L --max-time 20 -A 'Mozilla/5.0 (Macintosh) link-check' -w '%{http_code}' "$url" 2>/dev/null || echo 000)
  printf '%s\t%s\n' "$code" "$url"
done < "${TMPDIR:-/tmp}/portfolio-links.txt"
echo "TOTAL	$total"
