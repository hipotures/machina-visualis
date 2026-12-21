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
cat > "$tmp/mock/curl" <<'EOF'
#!/usr/bin/env bash
case "${*: -1}" in
    http://0.0.0.0:*|http://\[::\]:*) exit 1 ;;
esac
EOF
cat > "$tmp/mock/ip" <<'EOF'
#!/usr/bin/env bash
cat <<'ADDRESSES'
lo               UNKNOWN        127.0.0.1/8 ::1/128
ens18            UP             192.168.1.100/24
ens19            UP             192.168.100.100/24 fe80::1/64
ens20            UP             192.168.3.53/24
wlan0            DOWN
docker0          DOWN           172.17.0.1/16
ADDRESSES
EOF
chmod +x "$tmp/mock/"*
installer="$tmp/repo/scripts/install-mv-source.sh"
bash -n "$installer"
bash "$installer" --help >/dev/null
if bash "$installer" --bind 127.0.0.1:0 --no-linger </dev/null; then exit 1; fi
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
# First-install interactive menu, exercised in an isolated pseudo-terminal.
mkdir -p "$tmp/menu-home"
printf '3\n' | script -q -e -c "HOME='$tmp/menu-home' bash '$installer' --no-linger" /dev/null > "$tmp/menu-output"
grep -Fxq 'MV_SOURCE_BIND=192.168.100.100:8790' "$tmp/menu-home/.config/machina-visualis/source.env"
for item in '192.168.1.100:8790 (ens18)' '192.168.100.100:8790 (ens19)' '192.168.3.53:8790 (ens20)' '127.0.0.1:8790 (localhost)' '0.0.0.0:8790 (all IPv4 interfaces)'; do
    grep -Fq "$item" "$tmp/menu-output"
done
if grep -Eq 'wlan0|docker0|172\.17\.0\.1|fe80:' "$tmp/menu-output"; then exit 1; fi
mkdir -p "$tmp/localhost-home" "$tmp/custom-home"
printf '5\n' | script -q -e -c "HOME='$tmp/localhost-home' bash '$installer' --no-linger" /dev/null > "$tmp/localhost-output"
grep -Fxq 'MV_SOURCE_BIND=127.0.0.1:8790' "$tmp/localhost-home/.config/machina-visualis/source.env"
printf '6\n192.168.3.53:8888\n' | script -q -e -c "HOME='$tmp/custom-home' bash '$installer' --no-linger" /dev/null > "$tmp/custom-output"
grep -Fxq 'MV_SOURCE_BIND=192.168.3.53:8888' "$tmp/custom-home/.config/machina-visualis/source.env"
mkdir -p "$tmp/all-home" "$tmp/ipv6-home" "$tmp/all-explicit-home"
printf '1\n' | script -q -e -c "HOME='$tmp/all-home' bash '$installer' --no-linger" /dev/null > "$tmp/all-output"
grep -Fxq 'MV_SOURCE_BIND=0.0.0.0:8790' "$tmp/all-home/.config/machina-visualis/source.env"
grep -Fq '1) 0.0.0.0:8790 (all IPv4 interfaces)' "$tmp/all-output"
printf '\n' | script -q -e -c "HOME='$tmp/default-home' bash '$installer' --no-linger" /dev/null > "$tmp/default-output"
grep -Fxq 'MV_SOURCE_BIND=0.0.0.0:8790' "$tmp/default-home/.config/machina-visualis/source.env"
HOME="$tmp/noninteractive-home" bash "$installer" --no-linger </dev/null > "$tmp/noninteractive-output"
grep -Fxq 'MV_SOURCE_BIND=0.0.0.0:8790' "$tmp/noninteractive-home/.config/machina-visualis/source.env"
HOME="$tmp/all-explicit-home" bash "$installer" --bind 0.0.0.0:8790 --no-linger > "$tmp/all-explicit-output"
grep -Fxq 'MV_SOURCE_BIND=0.0.0.0:8790' "$tmp/all-explicit-home/.config/machina-visualis/source.env"
HOME="$tmp/ipv6-home" bash "$installer" --bind '[::]:8790' --no-linger > "$tmp/ipv6-output"
grep -Fxq 'MV_SOURCE_BIND=[::]:8790' "$tmp/ipv6-home/.config/machina-visualis/source.env"
printf 'Installer control-flow tests passed.\n'
