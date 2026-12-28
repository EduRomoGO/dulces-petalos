#!/usr/bin/env bash
# Prepare a clone for local development. It is safe to run again: it never
# overwrites an existing .env.local.

set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

required_node=$(tr -d '[:space:]' <.nvmrc)
nvm_script="${NVM_DIR:-$HOME/.nvm}/nvm.sh"
node_switched=false

node_major() {
  node --version 2>/dev/null | sed 's/^v//; s/\..*//' || true
}

step() {
  printf '\n==> %s\n' "$1"
}

# The names of the variables that a file sets, sorted for comm.
variable_names() {
  sed -nE 's/^[[:space:]]*(export[[:space:]]+)?([A-Za-z_][A-Za-z0-9_]*)[[:space:]]*=.*/\2/p' "$1" | LC_ALL=C sort -u
}

step "Node $required_node"
if [ "$(node_major)" != "$required_node" ] && [ -s "$nvm_script" ]; then
  # `npm run` exports npm_config_prefix, and nvm refuses to run with it.
  unset npm_config_prefix
  # nvm does not support `set -e` and `set -u`.
  set +eu
  . "$nvm_script" --no-use
  nvm install "$required_node"
  set -eu
  node_switched=true
fi
if [ "$(node_major)" != "$required_node" ]; then
  echo "This project needs Node $required_node. Install it, or install nvm (https://github.com/nvm-sh/nvm), and run this script again." >&2
  exit 1
fi
echo "Using Node $(node --version)"

step "Dependencies"
npm ci

step "Environment variables"
if [ -e .env.local ]; then
  echo ".env.local already exists: left as it is"
  missing=$(LC_ALL=C comm -23 <(variable_names .env.example) <(variable_names .env.local))
  if [ -n "$missing" ]; then
    echo "It lacks these variables, which .env.example explains:"
    printf '%s\n' "$missing" | sed 's/^/  - /'
  fi
else
  cp .env.example .env.local
  echo "Created .env.local from .env.example"
fi

step "Chromium for the tests"
npx playwright install --only-shell chromium

step "Ready"
if [ "$node_switched" = true ]; then
  echo "This terminal still uses another Node version. Run: nvm use"
fi
echo "Start the application with: npm run dev"
