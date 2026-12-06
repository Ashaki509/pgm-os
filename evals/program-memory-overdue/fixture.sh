#!/usr/bin/env bash
# Copies the fictional example workspace into the run's folder as ./pgm-workspace,
# where the program-memory skill looks for it.
set -euo pipefail
case_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cp -R "$case_dir/../../examples/workspace" ./pgm-workspace
