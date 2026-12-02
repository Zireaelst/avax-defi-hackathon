#!/usr/bin/env bash
# Fetches the pinned Uniswap sources and builds the canonical v4 artifacts the deploy script uses.
# v2 and v3 are deployed from the official npm build artifacts, so their init code hashes match the
# ones hardcoded in the periphery routers.
set -euo pipefail
cd "$(dirname "$0")/.."
V4_PERIPHERY_COMMIT=c6e4754
npm install --no-audit --no-fund
if [ ! -d lib/v4-periphery ]; then
  git clone --recurse-submodules https://github.com/Uniswap/v4-periphery.git lib/v4-periphery
  git -C lib/v4-periphery checkout "$V4_PERIPHERY_COMMIT"
  git -C lib/v4-periphery submodule update --init --recursive
fi
(cd lib/v4-periphery && forge build --skip test --skip script)
(cd lib/v4-periphery/lib/v4-core && forge build --skip test --skip script)
forge build
