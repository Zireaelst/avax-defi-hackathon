#!/usr/bin/env bash
# Fresh anvil fork of Fuji -> deploy -> end-to-end test. Uses anvil's public dev keys only.
set -euo pipefail
cd "$(dirname "$0")/.."
PORT=${PORT:-8545}
pkill -f "anvil.*--port $PORT" 2>/dev/null || true
anvil --fork-url "${FORK_URL:-https://api.avax-test.network/ext/bc/C/rpc}" --port "$PORT" --chain-id 43113 > /dev/null 2>&1 &
ANVIL=$!
[ "${KEEP:-0}" = "1" ] || trap 'kill $ANVIL 2>/dev/null || true' EXIT
for _ in $(seq 1 40); do cast block-number --rpc-url "http://127.0.0.1:$PORT" > /dev/null 2>&1 && break; sleep 0.5; done
export RPC_URL="http://127.0.0.1:$PORT"
LOCAL=1 PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 node script/deploy.mjs
node test-e2e/e2e.mjs
