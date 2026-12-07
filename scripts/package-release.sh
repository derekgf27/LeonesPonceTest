#!/usr/bin/env bash
# Packs the site's source for the server (no node_modules, builds or settings files).
#   bash scripts/package-release.sh          # release/leones-<time>.tar.gz (VPS)
#   bash scripts/package-release.sh --zip    # also a .zip (Hostinger shared hosting upload)
# Settings are NEVER included: .env files stay on this computer and are set on the server separately.
set -euo pipefail
cd "$(dirname "$0")/.."

STAMP="$(date +%Y%m%d-%H%M%S)"
mkdir -p release
FILES=(src public scripts deploy package.json package-lock.json next.config.ts tsconfig.json sanity.config.ts sanity.cli.ts)

tar -czf "release/leones-$STAMP.tar.gz" "${FILES[@]}"
echo "release/leones-$STAMP.tar.gz"

if [ "${1:-}" = "--zip" ]; then
  # Windows' built-in tar writes zip files; Git Bash's tar can't.
  WINTAR=/c/Windows/System32/tar.exe
  if [ -x "$WINTAR" ]; then
    "$WINTAR" -a -cf "release/leones-$STAMP.zip" "${FILES[@]}"
  else
    zip -qr "release/leones-$STAMP.zip" "${FILES[@]}"
  fi
  echo "release/leones-$STAMP.zip"
fi

# Safety check: no settings or secrets in the package.
if tar -tzf "release/leones-$STAMP.tar.gz" | grep -E '(^|/)\.env' | grep -v '\.env\.example$'; then
  echo "!! A settings file ended up in the package. Delete release/leones-$STAMP.* and check FILES." >&2
  exit 1
fi
