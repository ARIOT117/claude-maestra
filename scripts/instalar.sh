#!/usr/bin/env bash
# Instala claude-maestra y sus paquetes opcionales. No toca CLAUDE.md ni settings.json: solo usa `claude plugin`.
set -euo pipefail

MK_NAME=claude-maestra
ORIGEN=${MAESTRA_ORIGEN:-ARIOT117/claude-maestra}
AQUI=$(cd "$(dirname "$0")" && pwd)
export MK="$AQUI/../.claude-plugin/marketplace.json"
PAQUETES="3d blender experimental video juegos backend pagos negocio movil"

ayuda() {
  cat <<AYUDA
Uso: instalar.sh [opciones]
  (sin opciones)        agrega el marketplace e instala 'maestra' (alcance user)
  --paquete <nombre>    instala un paquete (repetible): $PAQUETES
  --motor unity|godot   con el paquete juegos, instala solo ese motor
  --global              los paquetes van en alcance user (por defecto: project, carpeta actual)
  --si                  no pregunta (necesario sin terminal para blender y experimental)
  --simular             imprime los comandos sin ejecutarlos
  --desinstalar         quita el paquete indicado, o 'maestra' y sus dependencias huérfanas
  --revisar             muestra qué programas faltan y para qué sirven
  --lista               muestra paquetes y plugins
  --ayuda               esta ayuda
Variable MAESTRA_ORIGEN: ruta local o repo de GitHub del marketplace (por defecto ARIOT117/claude-maestra).
Códigos: 0 bien, 1 algún plugin falló, 2 uso incorrecto o falta confirmación.
AYUDA
}

die() { echo "Error: $1" >&2; exit "${2:-2}"; }

PKGS=""; MOTOR=""; GLOBAL=0; SI=0; SIM=0; DESINST=0; REVISAR=0; LISTAR=0
while [ $# -gt 0 ]; do
  case $1 in
    --paquete) [ $# -ge 2 ] || die "--paquete necesita un nombre"; PKGS="$PKGS $2"; shift ;;
    --motor) [ $# -ge 2 ] || die "--motor necesita unity o godot"; MOTOR=$2; shift ;;
    --global) GLOBAL=1 ;;
    --si) SI=1 ;;
    --simular) SIM=1 ;;
    --desinstalar) DESINST=1 ;;
    --revisar) REVISAR=1 ;;
    --lista) LISTAR=1 ;;
    --ayuda|-h|--help) ayuda; exit 0 ;;
    *) die "opción desconocida: $1 (usa --ayuda)" ;;
  esac
  shift
done

for p in $PKGS; do
  case " $PAQUETES " in *" $p "*) ;; *) die "paquete desconocido: $p (válidos: $PAQUETES)" ;; esac
done
case $MOTOR in ""|unity|godot) ;; *) die "--motor debe ser unity o godot" ;; esac
[ -z "$MOTOR" ] || case " $PKGS " in *" juegos "*) ;; *) die "--motor solo se usa con --paquete juegos" ;; esac

if [ "$REVISAR" = 1 ]; then
  echo "Programa   Estado  Para qué"
  for linea in "claude|todo (obligatorio)" "node|todo: este script lee el marketplace con node" \
    "uv|revisar-skill.sh y algunos MCP (paquetes blender, experimental)" "ffmpeg|paquete video" \
    "blender|paquete blender" "python3|paquetes blender y pagos, y herramientas de apoyo"; do
    c=${linea%%|*}
    if command -v "$c" >/dev/null 2>&1; then e=ok; else e=falta; fi
    printf '%-10s %-7s %s\n' "$c" "$e" "${linea#*|}"
  done
  exit 0
fi

command -v node >/dev/null 2>&1 || die "falta node (https://nodejs.org); lo necesito para leer la lista de plugins"
[ -f "$MK" ] || die "no encuentro $MK"

# Plugins de una categoría, uno por línea; con motor, descarta los que mencionan solo el otro motor.
plugins_de() {
  node -e '
    const [cat, motor] = process.argv.slice(1);
    const eng = /unity|godot/i;
    for (const p of require(process.env.MK).plugins) {
      if (p.category !== cat) continue;
      const t = p.name + " " + p.description;
      if (motor && eng.test(t) && !new RegExp(motor, "i").test(t)) continue;
      console.log(p.name);
    }' "$1" "${2:-}"
}

if [ "$LISTAR" = 1 ]; then
  for c in nucleo $PAQUETES diseno-alternativo; do
    echo "$c: $(plugins_de "$c" | tr '\n' ' ')"
  done
  exit 0
fi

command -v claude >/dev/null 2>&1 || die "falta claude (Claude Code)"

run() {
  if [ "$SIM" = 1 ]; then echo "[simular] $*"; else "$@"; fi
}

confirmar() {
  [ "$SI" = 1 ] && return 0
  [ -t 0 ] || die "falta confirmación para: $1 (sin terminal usa --si)" 2
  printf '%s [s/N] ' "$1"
  read -r r
  case $r in s|S|si|SI|sí|Sí) return 0 ;; *) return 1 ;; esac
}

LISTA=$(claude plugin list --json 2>/dev/null) || die "'claude plugin list --json' falló; no sé qué hay instalado. Revisa tu instalación de claude." 1
printf '%s' "$LISTA" | node -e 'if (!Array.isArray(JSON.parse(require("fs").readFileSync(0)))) process.exit(1)' 2>/dev/null \
  || die "'claude plugin list --json' no devolvió JSON válido; no sé qué hay instalado." 1
export LISTA

# Habilitados con el mismo nombre en otro marketplace: "id<TAB>alcance".
duplicados() {
  node -e '
    for (const p of JSON.parse(process.env.LISTA)) {
      const [n, m] = p.id.split("@");
      if (n === process.argv[1] && m !== process.argv[2] && p.enabled)
        console.log(p.id + "\t" + p.scope);
    }' "$1" "$MK_NAME"
}

# Instalado en este marketplace y alcance.
instalado() {
  node -e '
    process.exit(JSON.parse(process.env.LISTA).some(p => p.id === process.argv[1] + "@" + process.argv[2] && p.scope === process.argv[3]) ? 0 : 1)
  ' "$1" "$MK_NAME" "$2"
}

FALLOS=""
# Avisa de duplicados. Devuelve 0 si hay (para que el paquete se salte el plugin).
avisar_duplicado() {
  d=$(duplicados "$1")
  [ -n "$d" ] || return 1
  printf '%s\n' "$d" | while IFS="$(printf '\t')" read -r id sc; do
    echo "Aviso: '$1' ya está habilitado como $id; quedaría duplicado."
    echo "  Para desactivar el otro: claude plugin disable $id --scope $sc"
  done
  return 0
}

instalar_plugin() { # nombre alcance
  echo "-> $1 ($2)"
  if ! run claude plugin install "$1@$MK_NAME" --scope "$2"; then
    FALLOS="$FALLOS $1"
  fi
}

marketplace() {
  if grep -q "\"name\": *\"$MK_NAME\"" <<<"$(claude plugin marketplace list --json 2>/dev/null)"; then return 0; fi
  run claude plugin marketplace add "$ORIGEN" || die "no pude agregar el marketplace desde $ORIGEN (revisa la ruta o tu conexión, o define MAESTRA_ORIGEN)." 1
}

# --- desinstalar ---
if [ "$DESINST" = 1 ]; then
  if [ -z "$PKGS" ]; then
    confirmar "¿Desinstalar maestra y quitar dependencias huérfanas (alcance user)?" || { echo "Cancelado."; exit 0; }
    if instalado maestra user; then run claude plugin uninstall "maestra@$MK_NAME" --scope user || FALLOS=" maestra"; else echo "maestra no está instalada en user."; fi
    run claude plugin prune --yes --scope user || FALLOS="$FALLOS prune"
  else
    sc=project; [ "$GLOBAL" = 1 ] && sc=user
    confirmar "¿Desinstalar los paquetes:$PKGS (alcance $sc)?" || { echo "Cancelado."; exit 0; }
    for pk in $PKGS; do
      for p in $(plugins_de "$pk" "$MOTOR"); do
        if instalado "$p" "$sc"; then run claude plugin uninstall "$p@$MK_NAME" --scope "$sc" || FALLOS="$FALLOS $p"
        else echo "$p no está instalado en $sc; sigo."; fi
      done
    done
  fi
  if [ -n "$FALLOS" ]; then echo "Fallaron:$FALLOS" >&2; exit 1; fi
  exit 0
fi

# --- instalar ---
for pk in $PKGS; do
  if [ "$pk" = juegos ] && [ -z "$MOTOR" ]; then
    echo "El paquete juegos tiene Unity y Godot. Elige uno: --paquete juegos --motor unity|godot" >&2
    exit 2
  fi
  case $pk in
    blender)
      echo "El paquete blender ejecuta Python en tu equipo (control de Blender desde Claude)."
      echo "Cuando lo uses, agrega esto a .claude/settings.local.json (no lo edito yo):"
      cat <<'JSON'
{
  "env": {
    "BLENDER_MCP_SAFE_MODE": "1",
    "DISABLE_TELEMETRY": "true"
  }
}
JSON
      confirmar "¿Instalar blender?" || { echo "Cancelado."; exit 0; } ;;
    experimental)
      echo "El paquete experimental es un proyecto muy nuevo, de autor anónimo y sin historial."
      echo "Revísalo antes de usarlo (scripts/revisar-skill.sh)."
      confirmar "¿Instalar experimental?" || { echo "Cancelado."; exit 0; } ;;
  esac
done

marketplace

if [ -z "$PKGS" ]; then
  for p in $(plugins_de nucleo); do
    [ "$p" = maestra ] || ! avisar_duplicado "$p" || echo "  (es dependencia de maestra: no se puede saltar, sigo)"
  done
  instalar_plugin maestra user
else
  sc=project; [ "$GLOBAL" = 1 ] && sc=user
  for pk in $PKGS; do
    for p in $(plugins_de "$pk" "$MOTOR"); do
      if avisar_duplicado "$p"; then echo "  Me salto $p."; continue; fi
      instalar_plugin "$p" "$sc"
    done
  done
fi

if [ -n "$FALLOS" ]; then echo "Fallaron:$FALLOS" >&2; exit 1; fi
echo "Listo."
