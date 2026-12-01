#!/usr/bin/env bash
set -euo pipefail

LIMIT="${MAX_LINES:-100}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

files=()
while IFS= read -r -d '' file; do
  files+=("$file")
done < <(
  find . -type f \( -name '*.ts' -o -name '*.tsx' -o -name '*.js' -o -name '*.jsx' \
    -o -name '*.kt' -o -name '*.kts' \) \
    -not -path './node_modules/*' \
    -not -path './.git/*' \
    -not -path '*/build/*' \
    -not -path '*/.gradle/*' \
    -not -path './coverage/*' \
    -not -path './android/.cxx/*' \
    -not -name '*.d.ts' \
    -not -name '*.gen.*' \
    -not -name '*.generated.*' \
    -print0
)

failed=0
for file in "${files[@]}"; do
  lines="$(awk 'END { print NR }' "$file")"
  if (( lines > LIMIT )); then
    printf '%5d  %s\n' "$lines" "${file#./}"
    failed=1
  fi
done

if (( failed )); then
  echo
  echo "Falha: arquivo acima de ${LIMIT} linhas. Extraia componente/hook/função antes de crescer."
  exit 1
fi

echo "OK: ${#files[@]} arquivos de código, nenhum acima de ${LIMIT} linhas."
