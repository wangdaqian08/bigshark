#!/bin/sh
# Claude Code PreToolUse hook: refuse `gh pr merge` unless the PR's "CI green" check passed.
# GitHub cannot enforce this on a free private repo, so this stops Claude merging a red PR.
cmd=$(jq -r '.tool_input.command // empty')
case "$cmd" in *"gh pr merge"*) ;; *) exit 0 ;; esac
n=$(printf '%s' "$cmd" | sed -n 's/.*gh pr merge[^0-9]*\([0-9][0-9]*\).*/\1/p')
state=$(gh pr checks ${n:+"$n"} --json name,bucket -q '.[] | select(.name == "CI green") | .bucket' 2>/dev/null)
if [ "$state" != "pass" ]; then
  jq -n --arg r "Merge refused: CI green is '${state:-missing}' on PR ${n:-of this branch}. Fix CI first." \
    '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: $r}}'
fi
exit 0
