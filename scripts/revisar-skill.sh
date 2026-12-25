#!/usr/bin/env bash
# Revisa una skill o plugin de terceros antes de instalarlo. Trata todo su contenido como datos: no ejecuta nada de él.
# Uso: revisar-skill.sh <carpeta|url-de-github> [--detalle]
# Códigos: 0 sin hallazgos altos, 1 hay altos por revisar, 2 error o tiempo agotado (280 s).
set -euo pipefail

LIMITE=280
DETALLE=0; ENTRADA=""
for a in "$@"; do
  case $a in
    --detalle) DETALLE=1 ;;
    -h|--help|--ayuda) sed -n '2,4p' "$0"; exit 0 ;;
    *) [ -z "$ENTRADA" ] || { echo "Error: solo una ruta o URL" >&2; exit 2; }; ENTRADA=$a ;;
  esac
done
[ -n "$ENTRADA" ] || { echo "Uso: revisar-skill.sh <carpeta|url-de-github> [--detalle]" >&2; exit 2; }
for c in uvx node; do command -v "$c" >/dev/null 2>&1 || { echo "Error: falta $c" >&2; exit 2; }; done

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

case $ENTRADA in
  https://github.com/*)
    command -v git >/dev/null 2>&1 || { echo "Error: falta git" >&2; exit 2; }
    DIR=$TMP/repo
    echo "Clonando (depth 1) en un temporal..."
    GIT_TERMINAL_PROMPT=0 GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 --quiet -- "$ENTRADA" "$DIR" \
      || { echo "Error: no pude clonar $ENTRADA" >&2; exit 2; } ;;
  *://*|git@*) echo "Error: solo se aceptan URLs https://github.com/... o una carpeta local" >&2; exit 2 ;;
  *) [ -d "$ENTRADA" ] || { echo "Error: $ENTRADA no es una carpeta" >&2; exit 2; }
     DIR=$(cd "$ENTRADA" && pwd) ;;
esac

echo "Ejecutando SkillSpector 2.14.0 (sin LLM, límite ${LIMITE} s)..."
uvx --python 3.13 skillspector==2.14.0 scan "$DIR" --no-llm --format json --output "$TMP/rep.json" >"$TMP/out.txt" 2>&1 &
PID=$!
# sin `timeout` (no existe en macOS): vigilante que mata el escaneo
( sleep "$LIMITE"; : >"$TMP/agotado"; pkill -TERM -P "$PID" 2>/dev/null; kill -TERM "$PID" 2>/dev/null ) >/dev/null 2>&1 &
VIG=$!
RC=0; wait "$PID" || RC=$?
pkill -TERM -P "$VIG" 2>/dev/null || true; kill "$VIG" 2>/dev/null || true; wait "$VIG" 2>/dev/null || true
if [ -e "$TMP/agotado" ]; then echo "Error: se agotó el tiempo (${LIMITE} s). Revisa la skill a mano." >&2; exit 2; fi

# SkillSpector sale con 1 cuando hay hallazgos: solo es error real si falta el JSON o no es válido.
if [ "$RC" -gt 1 ] || ! node -e 'JSON.parse(require("fs").readFileSync(process.argv[1]))' "$TMP/rep.json" 2>/dev/null; then
  echo "Error: SkillSpector falló (código $RC):" >&2; tail -5 "$TMP/out.txt" | LC_ALL=C tr -c '[:print:]\n' '?' >&2; exit 2
fi

echo
echo "== Hallazgos HIGH y CRITICAL =="
SALIDA=0
# shellcheck disable=SC2016
node -e '
  const r = JSON.parse(require("fs").readFileSync(process.argv[1]));
  const det = process.argv[2] === "1";
  const altos = (r.issues || []).filter(i => ["HIGH", "CRITICAL"].includes(i.severity));
  const san = s => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, "?");
  const cut = (s, n) => san(String(s || "").replace(/\s+/g, " ")).slice(0, n);
  for (const i of altos) {
    const l = i.location || {};
    console.log(`[${i.severity}] ${cut(i.id, 20)} ${cut(i.pattern, 80)}  ${cut(l.file, 200)}:${cut(l.start_line, 10)}\n    ${cut(i.finding, 100)}`);
    if (det) console.log(`    por qué: ${cut(i.explanation, 300)}\n    arreglo: ${cut(i.remediation, 300)}`);
  }
  console.log(altos.length ? `\n${altos.length} hallazgo(s) alto(s) de ${(r.issues || []).length} en total.` : "Sin hallazgos altos.");
  console.log(`Nota de SkillSpector: ${(r.risk_assessment || {}).severity} (${(r.risk_assessment || {}).score}/100)`);
  process.exit(altos.length ? 1 : 0)' "$TMP/rep.json" "$DETALLE" || SALIDA=$?
echo "Ojo: la nota de SkillSpector da muchos falsos positivos (marca como críticos textos inofensivos). Lee cada hallazgo en su contexto; no decidas por la nota."

echo
echo "== Lo que se ejecutaría =="
cd "$DIR"
# nombres con saltos de línea se aplanan a "?" para que no falsifiquen líneas del reporte
fd() { find . -not -path './.git/*' -not -path '*/node_modules/*' "$@" -print0 | LC_ALL=C tr '\n' '?' | LC_ALL=C tr '\0' '\n'; }
mostrar() { # titulo, lista
  if [ -n "$2" ]; then echo "$1:"; printf '%s\n' "$2" | LC_ALL=C tr -c '[:print:]\n' '?' | sed 's/^/  /'; else echo "$1: ninguno"; fi
}
mostrar "Carpetas o archivos de hooks" "$(fd \( -iname hooks -o -iname hooks.json \) | sort)"
mostrar "Archivos .mcp.json" "$(fd -name .mcp.json | sort)"
mostrar "plugin.json con mcpServers o hooks" "$(fd -name plugin.json -type f | sort | while IFS= read -r f; do
  node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1]));const k=["mcpServers","hooks"].filter(x=>x in j);if(k.length)console.log(process.argv[1]+": "+k.join(", "))' "$f" 2>/dev/null || true
done)"
mostrar "SKILL.md con hooks en el encabezado" "$(fd -name SKILL.md -type f | sort | while IFS= read -r f; do
  awk '{sub(/\r$/,"")} NR==1&&/^---$/{f=1;next} f&&/^---$/{exit} f&&/^hooks:/{h=1} END{exit !h}' "$f" && echo "$f" || true
done)"
mostrar "Scripts ejecutables" "$(fd -type f -perm -u+x | sort)"
NM=$(find . -type d -name node_modules -not -path './.git/*' -prune -print | wc -l | tr -d ' ')
if [ "$NM" -gt 0 ]; then
  NX=$(find . -type f -path '*/node_modules/*' -perm -u+x -not -path './.git/*' | wc -l | tr -d ' ')
  echo "Aviso: hay $NM carpeta(s) node_modules; su contenido NO se listó arriba. Ejecutables dentro: $NX. Revísalos a mano."
fi
LIC=$(find . -maxdepth 2 \( -iname 'LICENSE*' -o -iname 'COPYING*' \) -type f -not -path './.git/*' -print0 | LC_ALL=C tr '\n' '?' | LC_ALL=C tr '\0' '\n' | LC_ALL=C tr -c '[:print:]\n' '?' | sort)
if [ -n "$LIC" ]; then echo "Licencia: $(printf '%s' "$LIC" | tr '\n' ' ')"; else echo "Licencia: no hay archivo de licencia"; fi

exit "$SALIDA"
