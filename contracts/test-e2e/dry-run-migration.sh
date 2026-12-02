#!/usr/bin/env bash
# Dry run of a maintenance script (default script/migrate-wavax.mjs): forks live Fuji locally and runs it there with the real deployer key.
# Nothing is broadcast to Fuji. Reads PRIVATE_KEY from ../.env.
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; . ../.env; set +a
PORT=8546
anvil --fork-url https://api.avax-test.network/ext/bc/C/rpc --port $PORT --chain-id 43113 > /dev/null 2>&1 &
ANVIL=$!
trap 'kill $ANVIL 2>/dev/null || true' EXIT
for _ in $(seq 1 40); do cast block-number --rpc-url "http://127.0.0.1:$PORT" > /dev/null 2>&1 && break; sleep 0.5; done
LOCAL=1 RPC_URL="http://127.0.0.1:$PORT" node "${1:-script/migrate-wavax.mjs}"
