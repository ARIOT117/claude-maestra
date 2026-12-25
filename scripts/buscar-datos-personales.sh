#!/usr/bin/env bash
# Antes de publicar: busca secretos, correos y rutas personales en los archivos y en TODO el historial git.
# Uso (desde el repo): scripts/buscar-datos-personales.sh [término-extra ...]
# Códigos: 0 limpio, 1 encontró algo, 2 no es un repo git.
set -euo pipefail

cd "$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "Error: no estoy dentro de un repo git" >&2; exit 2; }
YO=scripts/buscar-datos-personales.sh   # no se busca a sí mismo
EXCL=(":(exclude)$YO")
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
TAB=$(printf '\t')
HALLADO=0
export LC_ALL=C

SECRETOS='sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|xox[bp]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{30,}'
CORREOS='[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'
RUTAS='/(home|Users)/[A-Za-z0-9._-]+'
EXTRAS=""
# shellcheck disable=SC2016
for t in "$@"; do EXTRAS="$EXTRAS|$(printf '%s' "$t" | sed 's/[][\.*^$(){}?+|/]/\\&/g')"; done
EXTRAS=${EXTRAS#|}

# Líneas añadidas en todo el historial, también en merges (-m) y en binarios o archivos con -diff (--text):
# "hash<TAB>archivo<TAB>línea". Las cabeceras se distinguen del contenido por estado (dentro o fuera de un hunk).
git -c core.quotepath=off log --all -p -m --text --no-ext-diff --no-textconv --format='@@%h' -- . "${EXCL[@]}" 2>/dev/null \
  | tr -d '\000' | awk -v OFS='\t' '
  /^@@[0-9a-f]+$/ { h = substr($0, 3); hunk = 0; next }
  /^diff --git / { hunk = 0; next }
  !hunk && /^\+\+\+ / { f = substr($0, 5); sub(/^b\//, "", f); sub(/\t$/, "", f); next }
  /^@@ -/ { hunk = 1; next }
  hunk && /^\+/ { print h, f, substr($0, 2) }' > "$T/anadidas"

# Correos que no cuentan como hallazgo (exactos).
PERMITIDOS='^noreply@anthropic\.com$|^[^@ ]+@users\.noreply\.github\.com$|^noreply@github\.com$|^[^@ ]+@example\.(com|org)$'

# categoría, regex, opciones de grep (-i), enmascarar (1 = no mostrar el valor completo)
buscar() {
  local nombre=$1 re=$2 i=$3 mask=$4 n f l m h x
  echo "== $nombre =="
  { git grep -nIao"$i" --untracked -E -e "$re" -- . "${EXCL[@]}" 2>/dev/null || true; } | while IFS= read -r x; do
    m=${x#*:*:}; if [ -n "$(filtrar "$nombre" "$m")" ]; then echo "  archivo ${x%%:*}:$(echo "${x#*:}" | cut -d: -f1): $(ver "$m" "$mask")"; fi
  done > "$T/o"
  { grep -aE"$i" -e "$re" "$T/anadidas" 2>/dev/null || true; } | while IFS="$TAB" read -r h f l; do
    { printf '%s\n%s\n' "$l" "$f" | grep -aoE"$i" -e "$re" || true; } | while IFS= read -r m; do
      if [ -n "$(filtrar "$nombre" "$m")" ]; then echo "  historial $h $f: $(ver "$m" "$mask")"; fi
    done
  done >> "$T/o"
  tr -c '[:print:]\n' '?' < "$T/o" | sort -u > "$T/u"
  n=$(wc -l < "$T/u" | tr -d ' ')
  head -50 "$T/u"
  if [ "$n" -gt 50 ]; then echo "  (lista recortada: se muestran 50 de $n)"; fi
  if [ "$n" -gt 0 ]; then HALLADO=1; else echo "  nada"; fi
}
ver() { if [ "$2" = 1 ]; then printf '%s...' "${1:0:6}"; else printf '%s' "${1:0:200}"; fi; }
# Imprime el valor si cuenta como hallazgo (los correos permitidos no).
filtrar() {
  case $1 in
    correos) printf '%s' "$2" | grep -vE "$PERMITIDOS" || true ;;
    *) printf '%s' "$2" ;;
  esac
}

buscar secretos "$SECRETOS" "" 1
buscar correos "$CORREOS" "" 0
buscar rutas "$RUTAS" "" 0
[ -z "$EXTRAS" ] || buscar "términos extra" "$EXTRAS" i 0

echo "== autores y correos de commits (revisa que sean los que quieres publicar) =="
git log --all --format='%an <%ae>%n%cn <%ce>' | tr -c '[:print:]\n' '?' | sort -u | sed 's/^/  /'
if git log --all --format='%ae%n%ce' | grep -vE "^\$|$PERMITIDOS" >/dev/null; then
  echo "  Ojo: hay correos de commit que no son noreply."; HALLADO=1
fi

if [ "$HALLADO" = 1 ]; then echo "RESULTADO: hay datos por revisar. No publiques todavía."; exit 1; fi
echo "RESULTADO: limpio."
