#!/usr/bin/env bash
# Publish a short, clearly marked Linux test to the selected source spool.
set -euo pipefail
umask 077
: "${MV_SPOOL:?Set MV_SPOOL to the spool directory used by mv-source}"
samples=${1:-3}
if [[ $# -gt 1 || ! "$samples" =~ ^[1-9][0-9]{0,2}$ || ! -d "$MV_SPOOL" ]]; then
  echo 'Usage: MV_SPOOL=/path/to/spool scripts/test-experiment-telemetry.sh [sample-count (1–999)]' >&2
  exit 2
fi
root=$(cd "$(dirname "$0")/.." && pwd)
validator=${MV_VALIDATOR:-"$root/target/release/mv-protocol"}
experiment="test-sleeping-processes-$(cat /proc/sys/kernel/random/uuid)"
run="$MV_SPOOL/$experiment"
mkdir "$run" "$run/definitions" "$run/pending"
sync "$run" "$MV_SPOOL"

tmp=
trap 'if [[ -n "$tmp" ]]; then rm -f -- "$tmp"; fi' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
publish() {
  local destination=$1
  sync "$tmp"
  ln -T -- "$tmp" "$destination"
  sync "$(dirname "$destination")"
  rm -- "$tmp"
  tmp=
}
definition="$run/definitions/00000001.json"
tmp=$(mktemp "$run/definitions/.definition.XXXXXXXX")
jq -n --arg id "$experiment" '{
  protocol_version:1, experiment_id:$id, version:1,
  title:"[TEST] Sleeping processes",
  description:"On-demand telemetry check. Counts Linux processes whose state is S (interruptible sleep), sampled every 30 seconds.",
  datasets:[{id:"processes",mode:"append",dimensions:[
    {id:"time",type:"time",domain:"temporal"},
    {id:"sleeping",label:"Processes in state S",type:"integer",domain:"discrete",min:0}
  ]}],
  widgets:[{id:"sleeping",title:"Processes in state S",kind:"chart",datasets:["processes"],
    option:{xAxis:{type:"time"},yAxis:{type:"value",min:0,minInterval:1},
      series:[{type:"line",name:"Processes in state S",encode:{x:"time",y:"sleeping"}}]}}],
  layout:[{title:"Process count",panels:[{title:"Process count",columns:1,widgets:["sleeping"]}]}]
}' > "$tmp"
"$validator" "$tmp" >/dev/null
publish "$definition"
printf 'Publishing %s to %s\n' "$experiment" "$run"

started=$SECONDS
for ((step=1; step<=samples; step++)); do
  count=$(LC_ALL=C ps -e -o s= | awk '$1 == "S" { count++ } END { print count+0 }')
  time=$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)
  id=$(cat /proc/sys/kernel/random/uuid)
  status=running
  if ((step == samples)); then status=completed; fi
  tmp=$(mktemp "$run/pending/.sample.XXXXXXXX")
  jq -n --arg exp "$experiment" --arg id "$id" --arg time "$time" \
    --arg status "$status" --argjson count "$count" '{
      protocol_version:1, experiment_id:$exp, measurement_id:$id, definition_version:1,
      observed_at:$time,status:$status,datasets:{processes:[{time:$time,sleeping:$count}]}
    }' > "$tmp"
  "$validator" "$definition" "$tmp" >/dev/null
  publish "$run/pending/$id.json"
  printf '%s  %s processes in state S\n' "$time" "$count"
  if ((step < samples)); then
    remaining=$((started + 30 * step - SECONDS))
    if ((remaining > 0)); then sleep "$remaining"; fi
  fi
done
