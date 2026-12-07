#!/usr/bin/env bash
set -euo pipefail
[[ "$GITHUB_REPOSITORY" == "t8661360-jpg/pingtung-county-3d-preview" ]]
[[ "$CANDIDATE" =~ ^[0-9a-f]{40}$ && "$EXPECTED_MAIN" =~ ^[0-9a-f]{40}$ && "$RUN_ID" =~ ^[0-9]+$ && "$ARTIFACT_ID" =~ ^[0-9]+$ ]]
[[ "$(git rev-parse HEAD)" == "$EXPECTED_MAIN" ]]
[[ "$(git ls-remote origin refs/heads/main | cut -f1)" == "$EXPECTED_MAIN" ]]
[[ "$(git ls-remote origin refs/heads/art-remaster | cut -f1)" == "$CANDIDATE" ]]
# Do not change the repository's Pages settings. Require the existing branch-root source.
gh api "/repos/$GITHUB_REPOSITORY/pages" | jq -e '.source.branch=="main" and .source.path=="/"' >/dev/null
public="https://t8661360-jpg.github.io/pingtung-county-3d-preview/art-preview/release-info.json"
online() { curl -fsSL --max-time 15 "$public?sha=$CANDIDATE" 2>/dev/null | jq -e --arg s "$CANDIDATE" '.candidate_sha==$s' >/dev/null; }
if online; then
 echo "Already deployed: $CANDIDATE" >> "$GITHUB_STEP_SUMMARY"; exit 0
fi
if [[ ! -f art-preview/release-info.json ]] || ! jq -e --arg s "$CANDIDATE" '.candidate_sha==$s' art-preview/release-info.json >/dev/null; then
 git fetch --no-tags origin "$CANDIDATE"
 # Only copy known static public files. Never execute candidate code with write permissions.
 allowed=(.nojekyll README.md README.txt audit bay-demo county-atlas-license.txt county-map-sources.md county-v5-audit.md index.html scenic-v30)
 git ls-tree -r "$CANDIDATE" -- "${allowed[@]}" | awk '$1!="100644" && $1!="100755" {bad=1} END {exit bad}'
 temp="$(mktemp -d)"; trap 'rm -rf "$temp"' EXIT
 git archive "$CANDIDATE" "${allowed[@]}" | tar -x -C "$temp"
 test -s "$temp/index.html"
 test -s "$temp/scenic-v30/county-entry.js"
 git rm -r -- art-preview
 mkdir -p art-preview
 cp -a "$temp/." art-preview/
 jq -n --arg s "$CANDIDATE" --arg r "$RUN_ID" --arg a "$ARTIFACT_ID" '{candidate_sha:$s,ci_run_id:($r|tonumber),browser_artifact_id:($a|tonumber)}' > art-preview/release-info.json
 git add -- art-preview
 git diff --cached --name-only | awk '$0 !~ /^art-preview\// {bad=1} END {exit bad}'
 git config user.name 'github-actions[bot]'
 git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
 git commit -m "Publish reviewed county candidate $CANDIDATE"
 [[ "$(git ls-remote origin refs/heads/art-remaster | cut -f1)" == "$CANDIDATE" ]]
 git push origin HEAD:refs/heads/main
fi
# GITHUB_TOKEN pushes do not automatically trigger branch-based Pages builds.
# Request the documented Pages build endpoint; do not claim success on HTTP error.
latest="$(gh api "/repos/$GITHUB_REPOSITORY/pages/builds/latest" 2>/dev/null || printf '{}')"
if ! jq -e '.status=="building" or .status=="queued"' <<< "$latest" >/dev/null; then
 gh api -X POST "/repos/$GITHUB_REPOSITORY/pages/builds" >/dev/null
fi
for attempt in {1..12}; do
 if online; then echo "Verified live candidate: $CANDIDATE" >> "$GITHUB_STEP_SUMMARY"; exit 0; fi
 sleep 10
done
echo "Pages build requested, but live version not verified. Next check must verify before declaring success." >> "$GITHUB_STEP_SUMMARY"
exit 1
