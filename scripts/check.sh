#!/usr/bin/env bash
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
root=$PWD
scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
# Include local edits and new source files, but never copy ignored DBs or secrets.
git ls-files --cached --others --exclude-standard -z |
  while IFS= read -r -d '' file; do
    if [[ -f "$file" ]]; then printf '%s\0' "$file"; fi
  done | tar --null -T - -cf - | tar -xf - -C "$scratch"
cd "$scratch"
git init -q
pnpm install --frozen-lockfile
pnpm dev:setup
pnpm db:generate
diff -ru "$root/db/migrations" db/migrations
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
