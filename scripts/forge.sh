#!/usr/bin/env bash
set -euo pipefail
export PATH="$HOME/.local/node24/bin:$PATH"
exec forge "$@"
