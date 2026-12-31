// Avisa cuando una conversación ya no rinde. No llama a ningún modelo ni manda nada fuera del equipo.
// Señales: dos correcciones seguidas, muchos errores en un mismo turno o demasiado contexto.
// MAESTRA_AVISO_CLEAR=0 lo apaga. MAESTRA_AVISO_TOKENS cambia el primer aviso de contexto (120000).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const TOKENS = Number(process.env.MAESTRA_AVISO_TOKENS) || 120000;
const PASO = Math.round(TOKENS / 2);
const ERRORES = 6;
const COLA = 3 * 1024 * 1024;

const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const CORRIGE = new RegExp([
  '^no\\b[,. ]*(asi|era|es (eso|asi)|me refer|quer|quiero|te ped|lo |la |hagas)', '^(eso|asi) no\\b',
  '\\bsigue (igual|sin|mal|fallando|saliendo|dando|roto|rota)', '\\b(todavia|aun) (no|sigue|falla|sale)\\b',
  '\\b(ya )?te (dije|pedi|habia dicho|comente)\\b', '\\botra vez (lo mismo|falla|sale|esta mal|el mismo)', '\\bmismo (error|problema)\\b',
  '\\bno (funciona|funciono|jala|jalo|sirve|sirvio|quedo|cambio nada|se arreglo|me entendiste|es lo que)\\b', '\\besta mal\\b',
  '\\bstill (not|broken|failing|wrong|doesn)', "\\bthat'?s (not|wrong)\\b", '\\bsame (error|issue)\\b', "\\byou didn'?t\\b"
].join('|'));
// Un mensaje largo suele ser un encargo nuevo, no una corrección.
const esCorreccion = t => t.length <= 400 && CORRIGE.test(plano(t.trim()));

function lineas(archivo) {
  const fd = fs.openSync(archivo, 'r');
  try {
    const { size } = fs.fstatSync(fd);
    const n = Math.min(size, COLA);
    const buf = Buffer.alloc(n);
    fs.readSync(fd, buf, 0, n, size - n);
    const ls = buf.toString('utf8').split('\n');
    if (size > n) ls.shift();
    return ls.flatMap(l => { try { return l ? [JSON.parse(l)] : []; } catch { return []; } }).filter(x => !x.isSidechain);
  } finally { fs.closeSync(fd); }
}

// Texto escrito por la persona, o null si es un resultado de herramienta, un comando o un aviso del sistema.
function textoPersona(x) {
  if (x.type !== 'user' || x.isMeta || x.isCompactSummary) return null;
  const c = x.message?.content;
  if (Array.isArray(c) && c.some(b => b.type === 'tool_result')) return null;
  const t = (typeof c === 'string' ? c : (c || []).filter(b => b.type === 'text').map(b => b.text).join('\n')).trim();
  return !t || t.startsWith('<') || t.startsWith('[Request interrupted') ? null : t;
}

function leer() {
  const e = JSON.parse(fs.readFileSync(0, 'utf8'));
  let historia = [];
  try { historia = lineas(e.transcript_path); } catch { /* sesión nueva: aún no hay archivo */ }
  const id = String(e.session_id || 'x').replace(/[^\w-]/g, '');
  const dir = process.env.CLAUDE_PLUGIN_DATA || path.join(os.tmpdir(), 'maestra');
  const archivo = path.join(dir, `aviso-${id}.json`);
  let estado = {};
  try { estado = JSON.parse(fs.readFileSync(archivo, 'utf8')); } catch { /* primera vez */ }
  const guardar = s => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(archivo, JSON.stringify(s));
    for (const f of fs.readdirSync(dir)) {
      if (!f.startsWith('aviso-')) continue;
      const p = path.join(dir, f);
      if (Date.now() - fs.statSync(p).mtimeMs > 14 * 864e5) fs.rmSync(p, { force: true });
    }
  };
  return { e, historia, estado, guardar };
}

function alEnviar({ e, historia, estado, guardar }) {
  const ahora = String(e.prompt || '').trim();
  const previos = historia.map(textoPersona).filter(Boolean);
  if (previos.at(-1) === ahora) previos.pop(); // por si el mensaje ya quedó en el historial
  const n = previos.length + 1;
  if (!esCorreccion(ahora) || !previos.slice(-2).some(esCorreccion)) return null;
  if (estado.corr && n - estado.corr < 4) return null; // no repetir en cada mensaje
  guardar({ ...estado, corr: n });
  return {
    systemMessage: 'Ya van dos correcciones sobre lo mismo. Suele salir mejor empezar limpio: /maestra:relevo guarda lo aprendido y luego /clear.',
    hookSpecificOutput: {
      hookEventName: 'UserPromptSubmit',
      additionalContext: 'La persona corrigió dos veces lo mismo. No hagas un tercer parche a ciegas. Usa la skill maestra:relevo para dejar por escrito qué se intentó y por qué falló, dile en una frase que conviene /clear y dale el mensaje para retomar. Si ya dijo que quiere seguir aquí, sigue, pero busca la causa antes de tocar código.'
    }
  };
}

function alTerminar({ historia, estado, guardar }) {
  const uso = historia.filter(x => x.type === 'assistant' && x.message?.usage).at(-1)?.message.usage;
  const total = uso ? (uso.input_tokens || 0) + (uso.cache_read_input_tokens || 0) + (uso.cache_creation_input_tokens || 0) : 0;
  const desde = historia.findLastIndex(x => textoPersona(x));
  const fallos = historia.slice(desde + 1).flatMap(x => Array.isArray(x.message?.content) ? x.message.content : [])
    .filter(b => b.type === 'tool_result' && b.is_error).length;

  let limite = estado.ctx || TOKENS;
  if (total < limite - PASO) limite = Math.max(TOKENS, (Math.floor(total / PASO) + 1) * PASO); // hubo /compact
  if (total >= limite) {
    guardar({ ...estado, ctx: (Math.floor(total / PASO) + 1) * PASO });
    return { systemMessage: `Esta conversación ya carga unos ${Math.round(total / 1000)} mil tokens y cada mensaje los vuelve a usar. Si vas a cambiar de tarea: /maestra:relevo y luego /clear. Si sigues con lo mismo, puedes continuar.` };
  }
  if (limite !== (estado.ctx || TOKENS)) guardar({ ...estado, ctx: limite });
  if (fallos >= ERRORES) {
    return { systemMessage: `Hubo ${fallos} errores en este turno. Si no avanzó, no insistas aquí: /maestra:relevo y luego /clear.` };
  }
  return null;
}

try {
  if (process.env.MAESTRA_AVISO_CLEAR !== '0') {
    const d = leer();
    const r = d.e.hook_event_name === 'UserPromptSubmit' ? alEnviar(d) : d.e.hook_event_name === 'Stop' ? alTerminar(d) : null;
    if (r) process.stdout.write(JSON.stringify(r));
  }
} catch { /* un aviso nunca debe estorbar el trabajo */ }
