#!/usr/bin/env bash
# Deja un equipo con los mismos plugins, skills, agentes y reglas. No pisa archivos tuyos; con --actualizar
# renueva la jerarquía y sus agentes, y guarda antes una copia.
set -euo pipefail

AQUI=$(cd "$(dirname "$0")" && pwd)
DEST=${CLAUDE_CONFIG_DIR:-$HOME/.claude}
# Con red lenta, 120 s no alcanzan para clonar un marketplace.
export CLAUDE_CODE_PLUGIN_GIT_TIMEOUT_MS=${CLAUDE_CODE_PLUGIN_GIT_TIMEOUT_MS:-300000}
SIM=0; ACT=0
for a in "$@"; do
  case $a in
    --simular) SIM=1 ;;
    --actualizar) ACT=1 ;;
    *) echo "Uso: instalar.sh [--simular] [--actualizar]  (destino: \$CLAUDE_CONFIG_DIR o ~/.claude)"
       echo "  --actualizar  renueva jerarquia-modelos y sus agentes; lo anterior queda en ~/.claude/respaldo-maestra/"
       case $a in --ayuda|-h|--help) exit 0 ;; *) exit 2 ;; esac ;;
  esac
done

if [ "$SIM" = 0 ]; then
  for c in claude node git; do
    command -v "$c" >/dev/null 2>&1 || { echo "Error: falta $c" >&2; exit 2; }
  done
fi

run() { if [ "$SIM" = 1 ]; then echo "[simular] $*"; else "$@" </dev/null; fi; }
FALLOS=""
DISTINTOS=""
fallo() { echo "  Falló: $1" >&2; FALLOS="$FALLOS $1"; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT

# --- plugins ---
tiene_mk() {
  claude plugin marketplace list --json 2>/dev/null </dev/null |
    node -e 'process.exit(JSON.parse(require("fs").readFileSync(0)).some(m => m.name === process.argv[1]) ? 0 : 1)' "$1"
}
# "on", "off" o nada si no está instalado en user.
estado() {
  claude plugin list --json 2>/dev/null </dev/null |
    node -e 'const p = JSON.parse(require("fs").readFileSync(0)).find(p => p.id === process.argv[1] && p.scope === "user");
      if (p) console.log(p.enabled ? "on" : "off")' "$1"
}

VISTOS=" "
while read -r id repo quiero; do
  case $id in ""|\#*) continue ;; esac
  case $quiero in on|off) ;; *) fallo "$id (estado inválido en plugins.txt)"; continue ;; esac
  mk=${id#*@}
  case $VISTOS in *" $mk "*) ;; *)
    VISTOS="$VISTOS$mk "
    if [ "$SIM" = 1 ] || ! tiene_mk "$mk"; then
      run claude plugin marketplace add "$repo" || fallo "marketplace:$mk"
    fi ;;
  esac
  echo "-> $id ($quiero)"
  hay=""
  [ "$SIM" = 1 ] || hay=$(estado "$id") || { fallo "$id"; continue; }
  if [ -z "$hay" ]; then
    run claude plugin install "$id" --scope user || { fallo "$id"; continue; }
    hay=on
    [ "$SIM" = 1 ] || hay=$(estado "$id") || { fallo "$id"; continue; }
  fi
  if [ "$hay" != "$quiero" ]; then
    accion=enable; [ "$quiero" = off ] && accion=disable
    run claude plugin "$accion" "$id" --scope user || fallo "$id"
  fi
done < "$AQUI/plugins.txt"

# --- archivos ---
# Copia solo si no existe; si existe y es distinto, avisa. Lo que sobre en el destino no cuenta.
copiar() { # origen destino
  if [ ! -e "$2" ]; then
    if [ "$SIM" = 1 ]; then echo "[simular] copiar -> $2"; return 0; fi
    mkdir -p "$(dirname "$2")" && cp -R "$1" "$2" && rm -rf "$2/.git" && echo "Copiado: $2"
  elif [ -n "$(LC_ALL=C diff -rq -x .git "$1" "$2" 2>&1 | grep -vF "Only in $2")" ]; then
    echo "Aviso: $2 ya existe y es distinto; no lo toco."
    DISTINTOS="$DISTINTOS\n  $2"
  else
    echo "Ya estaba: $2"
  fi
}

# Como copiar, pero con --actualizar guarda lo anterior y pone lo nuevo. Solo para archivos propios del kit.
RESP="$DEST/respaldo-maestra/$(date +%Y%m%d-%H%M%S)"
renovar() { # origen destino
  if [ "$ACT" = 1 ] && [ -e "$2" ] && ! LC_ALL=C diff -rq "$1" "$2" >/dev/null 2>&1; then
    if [ "$SIM" = 1 ]; then echo "[simular] renovar -> $2 (copia en $RESP)"; return 0; fi
    local r="$RESP/${2#"$DEST"/}"
    mkdir -p "$(dirname "$r")" && mv "$2" "$r" && cp -R "$1" "$2" && echo "Renovado: $2"
  else
    copiar "$1" "$2"
  fi
}

copiar "$AQUI/CLAUDE.md" "$DEST/CLAUDE.md" || fallo CLAUDE.md
renovar "$AQUI/skills/jerarquia-modelos" "$DEST/skills/jerarquia-modelos" || fallo jerarquia-modelos
for a in "$AQUI"/skills/jerarquia-modelos/agents/*.md; do
  renovar "$a" "$DEST/agents/${a##*/}" || fallo "${a##*/}"
done

# Baja solo las carpetas pedidas, en el commit fijado.
bajar() { # repo ruta commit carpeta
  if [ ! -d "$4" ]; then
    git init -q "$4" && git -C "$4" remote add origin "https://github.com/$1" || return 1
  fi
  git -C "$4" cat-file -e "$3^{commit}" 2>/dev/null ||
    git -C "$4" fetch -q --depth 1 --filter=blob:none origin "$3" </dev/null || return 1
  git -C "$4" checkout -q "$3" -- "$2" </dev/null
}

while read -r nombre repo ruta commit _; do
  case $nombre in ""|\#*) continue ;; .*|*[!A-Za-z0-9._-]*) fallo "$nombre (nombre inválido)"; continue ;; esac
  d="$DEST/skills/$nombre"
  if [ "$SIM" = 1 ]; then echo "[simular] $nombre: $repo/$ruta@${commit:0:12} -> $d"; continue; fi
  r="$T/${repo//\//_}"
  bajar "$repo" "$ruta" "$commit" "$r" || { fallo "$nombre"; continue; }
  # Ajuste local: sin esta línea Claude puede invocarla solo, como pide CLAUDE.md.
  if [ "$nombre" = thermo-nuclear-code-quality-review ]; then
    sed -i.orig '/^disable-model-invocation:/d' "$r/$ruta/SKILL.md" && rm "$r/$ruta/SKILL.md.orig"
  fi
  # Cuando la skill es el repo entero, sobra lo que no es la skill.
  [ "$ruta" != . ] || rm -rf "$r/.claude-plugin" "$r/AGENTS.md"
  copiar "$r/$ruta" "$d" || fallo "$nombre"
done < "$AQUI/skills.txt"

# --- skills que se usan a mano ---
# Solo agrega las que no tengas configuradas; el resto de settings.json queda igual.
manuales() {
  node -e '
    const fs = require("fs"), [lista, archivo, sim, resp] = process.argv.slice(1);
    const nombres = fs.readFileSync(lista, "utf8").split("\n").filter(l => l && !l.startsWith("#")).map(l => l.split(" ")[0]);
    const antes = fs.existsSync(archivo) ? fs.readFileSync(archivo, "utf8") : "{}";
    const s = JSON.parse(antes), o = s.skillOverrides || {};
    const faltan = nombres.filter(n => !(n in o));
    if (!faltan.length) { console.log("Skills manuales: ya estaban."); process.exit(0); }
    if (sim === "1") { console.log("[simular] solo con /nombre: " + faltan.join(", ")); process.exit(0); }
    for (const n of faltan) o[n] = "user-invocable-only";
    s.skillOverrides = o;
    if (antes !== "{}") { fs.mkdirSync(resp, { recursive: true }); fs.writeFileSync(resp + "/settings.json", antes, { mode: 0o600 }); }
    fs.writeFileSync(archivo, JSON.stringify(s, null, 2) + "\n");
    console.log("Solo con /nombre: " + faltan.join(", "));
  ' "$AQUI/skills-manuales.txt" "$DEST/settings.json" "$SIM" "$RESP"
}
manuales || fallo settings.json

[ ! -d "$RESP" ] || echo "Lo anterior quedó en $RESP"
[ -z "$DISTINTOS" ] || printf 'No se instalaron porque ya tienes una versión distinta:%b\n' "$DISTINTOS"
if [ -n "$FALLOS" ]; then echo "Fallaron:$FALLOS" >&2; exit 1; fi
echo "Listo. Abre una sesión nueva de Claude Code."
