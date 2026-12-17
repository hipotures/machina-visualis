#!/usr/bin/env bash
# Exercise installer control flow without a real service or a Rust build.
set -euo pipefail
repo=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
mkdir -p "$tmp/repo/scripts" "$tmp/mock" "$tmp/home"
cp "$repo/scripts/install-mv-source.sh" "$tmp/repo/scripts/"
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
[[ -f $HOME/.config/systemd/user/mv-source.service ]]
[[ $(stat -c %a "$config") == 600 ]]
token=$(sed -n 's/^MV_SOURCE_TOKEN=//p' "$config")
[[ ${#token} == 64 ]]
! grep -Fq "$token" "$tmp/output"
spool=$(sed -n 's/^MV_SPOOL=//p' "$config")
touch "$spool/retained"
cp "$config" "$tmp/original"
bash "$installer" --no-linger </dev/null >/dev/null
cmp "$config" "$tmp/original"
[[ -f $spool/retained ]]
[[ $(wc -l < "$MOCK_RESTART_LOG") == 2 ]]
if bash "$installer" --bind 127.0.0.2:8790 --no-linger </dev/null; then exit 1; fi
cmp "$config" "$tmp/original"
printf 'Installer control-flow tests passed.\n'
