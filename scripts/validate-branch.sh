#!/usr/bin/env bash
set -euo pipefail

branch="${GITHUB_HEAD_REF:-$(git rev-parse --abbrev-ref HEAD)}"
target="${GITHUB_BASE_REF:-}"

if [[ -z "$target" ]]; then
  echo "Sem base de PR; nada a validar."
  exit 0
fi

case "$branch" in
  feature/*|release/*|hotfix/*) ;;
  *)
    echo "::error::Branch '$branch' fora do GitFlow (feature/*, release/*, hotfix/*)."
    exit 1
    ;;
esac

case "$branch:$target" in
  feature/*:develop) ;;
  release/*:main|release/*:develop) ;;
  hotfix/*:main|hotfix/*:develop) ;;
  main:develop) ;;
  *)
    echo "::error::Destino inválido: '$branch' -> '$target'."
    exit 1
    ;;
esac

echo "OK: $branch -> $target"
