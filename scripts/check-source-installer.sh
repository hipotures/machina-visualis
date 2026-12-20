#!/usr/bin/env bash
# Exercise installer control flow without a real service or a Rust build.
set -euo pipefail
repo=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
mkdir -p "$tmp/repo/scripts" "$tmp/mock" "$tmp/home"
cp "$repo/scripts/install-mv-source.sh" "$repo/scripts/machina-visualis" "$tmp/repo/scripts/"
cp -R "$repo/skills" "$repo/protocol" "$tmp/repo/"
touch "$tmp/repo/Cargo.toml"
export HOME="$tmp/home" PATH="$tmp/mock:$PATH"
export MOCK_RESTART_LOG="$tmp/restarts"
cat > "$tmp/mock/cargo" <<'EOF'
#!/usr/bin/env bash
set -eu
while (($#)); do
    if [[ $1 == --target-dir ]]; then
        mkdir -p "$2/release"
        printf '#!/bin/sh\nexit 0\n' > "$2/release/mv-source"
        printf '#!/bin/sh\nexit 0\n' > "$2/release/mv-protocol"
        exit 0
    fi
    shift
done
exit 1
EOF
cat > "$tmp/mock/systemctl" <<'EOF'
#!/usr/bin/env bash
if [[ $1 == is-active ]]; then exit 3; fi
if [[ $* == '--user restart mv-source.service' ]]; then echo restart >> "$MOCK_RESTART_LOG"; fi
exit 0
EOF
printf '#!/bin/sh\nexit 0\n' > "$tmp/mock/curl"
chmod +x "$tmp/mock/"*
installer="$tmp/repo/scripts/install-mv-source.sh"
bash -n "$installer"
bash "$installer" --help >/dev/null
if bash "$installer" --bind 0.0.0.0:8790 --no-linger </dev/null; then exit 1; fi
bash "$installer" --bind 127.0.0.1:8790 --no-linger >"$tmp/output"
config="$HOME/.config/machina-visualis/source.env"
[[ -x $HOME/.local/bin/mv-source ]]
[[ -x $HOME/.local/bin/mv-protocol ]]
cli="$HOME/.local/bin/machina-visualis"
[[ -x $cli ]]
"$cli" --skill | cmp - "$repo/skills/experiment-telemetry/SKILL.md"
"$cli" doctor
"$cli" validate example.json
[[ -f $HOME/.local/share/machina-visualis/protocol/README.md ]]
for location in .agents .claude .gemini/config; do
    cmp "$repo/skills/experiment-telemetry/SKILL.md" "$HOME/$location/skills/experiment-telemetry/SKILL.md"
done
[[ -f $HOME/.config/systemd/user/mv-source.service ]]
[[ $(stat -c %a "$config") == 600 ]]
token=$(sed -n 's/^MV_SOURCE_TOKEN=//p' "$config")
[[ ${#token} == 64 ]]
! grep -Fq "$token" "$tmp/output"
spool=$(sed -n 's/^MV_SPOOL=//p' "$config")
[[ $("$cli" spool) == "$spool" ]]
touch "$spool/retained"
printf "old skill" > "$HOME/.agents/skills/experiment-telemetry/SKILL.md"
if "$cli" doctor >/dev/null; then exit 1; fi
cp "$config" "$tmp/original"
bash "$installer" --no-linger </dev/null >/dev/null
cmp "$config" "$tmp/original"
"$cli" doctor
[[ -f $spool/retained ]]
[[ $(wc -l < "$MOCK_RESTART_LOG") == 2 ]]
if bash "$installer" --bind 127.0.0.2:8790 --no-linger </dev/null; then exit 1; fi
cmp "$config" "$tmp/original"
printf 'Installer control-flow tests passed.\n'
