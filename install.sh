#!/bin/sh
set -eu

REPO="nosleepman1/taaruu"
REF="${TAARUU_REF:-main}"
TARGET="${TAARUU_TARGET:-auto}"
PROFILE="${TAARUU_PROFILE:-frontend-all}"
INSTALL_DIR="${HOME}/.taaruu"
BIN_DIR="${HOME}/.local/bin"

fail() {
  printf "taaruu install error: %s\n" "$1" >&2
  exit 1
}

command -v node >/dev/null 2>&1 || fail "Node.js >= 20 is required. Install Node.js first."
command -v curl >/dev/null 2>&1 || fail "curl is required."
command -v tar >/dev/null 2>&1 || fail "tar is required."

NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
if [ "${NODE_MAJOR}" -lt 20 ]; then
  fail "Node.js >= 20 is required (found $(node -v))."
fi

case "${REF}" in
  v*) ARCHIVE_URL="https://github.com/${REPO}/archive/refs/tags/${REF}.tar.gz" ;;
  *)  ARCHIVE_URL="https://github.com/${REPO}/archive/refs/heads/${REF}.tar.gz" ;;
esac

TMP_DIR="$(mktemp -d)"
cleanup() {
  rm -rf "${TMP_DIR}"
}
trap cleanup EXIT INT TERM

printf "Downloading Taaruu (%s)...\n" "${REF}"
curl -fsSL "${ARCHIVE_URL}" -o "${TMP_DIR}/taaruu.tar.gz"
tar -xzf "${TMP_DIR}/taaruu.tar.gz" -C "${TMP_DIR}"

EXTRACTED_DIR="$(find "${TMP_DIR}" -mindepth 1 -maxdepth 1 -type d | head -n 1)"
[ -n "${EXTRACTED_DIR}" ] || fail "Failed to extract Taaruu archive."

rm -rf "${INSTALL_DIR}"
mv "${EXTRACTED_DIR}" "${INSTALL_DIR}"

mkdir -p "${BIN_DIR}"
cat > "${BIN_DIR}/taaruu" <<'EOF'
#!/bin/sh
exec node "$HOME/.taaruu/scripts/cli.mjs" "$@"
EOF
chmod +x "${BIN_DIR}/taaruu"

printf "Installing Taaruu globally (target: %s, profile: %s)...\n" "${TARGET}" "${PROFILE}"
node "${INSTALL_DIR}/scripts/cli.mjs" install-global --target "${TARGET}" --profile "${PROFILE}"

printf "\nTaaruu installed successfully.\n"
case ":${PATH}:" in
  *":${BIN_DIR}:"*) ;;
  *) printf "Add %s to your PATH:\n  export PATH=\"%s:\$PATH\"\n" "${BIN_DIR}" "${BIN_DIR}" ;;
esac
printf "Next: run 'taaruu doctor .' or 'taaruu init' inside any React, Next.js, or Expo project.\n"
