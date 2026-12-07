#!/usr/bin/env bash
set -euo pipefail
# Only use exact candidate push evidence. Missing evidence is a pending review,
# never an implicit pass. Read-only token and bounded artifact size.
mkdir -p location-audit-output
out="$RUNNER_TEMP/location-browser.json"
rm -f "$out"
runs="$(gh api "/repos/$GITHUB_REPOSITORY/actions/workflows/art-remaster-check.yml/runs?branch=art-remaster&event=push&head_sha=$CANDIDATE&per_page=20")"
run="$(jq -r --arg s "$CANDIDATE" --arg wanted "${REVIEWED_RUN:-}" '[.workflow_runs[] | select(.head_sha==$s and .head_branch=="art-remaster" and .event=="push" and .status=="completed" and .conclusion=="success") | select($wanted=="" or (.id|tostring)==$wanted)][0].id // empty' <<< "$runs")"
if [[ "$run" =~ ^[0-9]+$ ]]; then
 artifacts="$(gh api "/repos/$GITHUB_REPOSITORY/actions/runs/$run/artifacts?per_page=100")"
 aid="$(jq -r '[.artifacts[]|select(.name=="browser-render-evidence" and .expired==false and .size_in_bytes>0 and .size_in_bytes<80000000)][0].id // empty' <<< "$artifacts")"
 if [[ "$aid" =~ ^[0-9]+$ ]]; then
  zip="$RUNNER_TEMP/location-evidence.zip"
  if timeout 90 gh api "/repos/$GITHUB_REPOSITORY/actions/artifacts/$aid/zip" > "$zip"; then
   unzip -p "$zip" browser.json > "$out" 2>/dev/null || unzip -p "$zip" audit-output/browser.json > "$out" 2>/dev/null || rm -f "$out"
   if [[ -s "$out" ]] && jq -e 'type=="array"' "$out" >/dev/null; then
    echo "LOCATION_BROWSER_JSON=$out" >> "$GITHUB_ENV"
    jq -n --arg sha "$CANDIDATE" --arg run "$run" --arg aid "$aid" '{candidate:$sha,run_id:($run|tonumber),artifact_id:($aid|tonumber)}' > location-audit-output/browser-source.json
   else rm -f "$out"; fi
  fi
  rm -f "$zip"
 fi
fi
