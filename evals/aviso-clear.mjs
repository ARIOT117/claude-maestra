// Prueba el aviso de /clear con conversaciones simuladas. Uso: node evals/aviso-clear.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOOK = fileURLToPath(new URL('../plugins/maestra/hooks/aviso-clear.mjs', import.meta.url));
const T = fs.mkdtempSync(path.join(os.tmpdir(), 'aviso-'));
const yo = t => ({ type: 'user', message: { role: 'user', content: t } });
const claude = (n = 1000) => ({ type: 'assistant', message: { role: 'assistant', content: [], usage: { input_tokens: 5, cache_read_input_tokens: n, cache_creation_input_tokens: 0 } } });
const fallo = { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', is_error: true, content: 'x' }] } };
let mal = 0;

function correr(sesion, evento, historia, prompt, env = {}) {
  const f = path.join(T, `${sesion}.jsonl`);
  fs.writeFileSync(f, historia.map(x => JSON.stringify(x)).join('\n') + '\n');
  const r = spawnSync('node', [HOOK], { input: JSON.stringify({ hook_event_name: evento, session_id: sesion, transcript_path: f, prompt }), env: { ...process.env, CLAUDE_PLUGIN_DATA: path.join(T, 'datos'), ...env }, encoding: 'utf8' });
  if (r.status !== 0 || r.stderr) { mal++; console.log('FALLA código', r.status, r.stderr); }
  return r.stdout ? JSON.parse(r.stdout) : null;
}
function ver(nombre, obtenido, esperado) {
  const ok = Boolean(obtenido) === esperado;
  if (!ok) mal++;
  console.log(ok ? 'ok   ' : 'FALLA', nombre);
}
const base = [yo('hazme el menú de la cafetería'), claude(), yo('no funciona el botón'), claude()];

ver('una corrección no avisa', correr('a', 'UserPromptSubmit', base.slice(0, 2), 'no funciona el boton'), false);
ver('dos correcciones avisan', correr('b', 'UserPromptSubmit', base, 'sigue igual'), true);
ver('no repite en el mensaje siguiente', correr('b', 'UserPromptSubmit', [...base, yo('sigue igual'), claude()], 'todavía no jala'), false);
ver('sin acentos también', correr('c', 'UserPromptSubmit', base, 'todavia no sale'), true);
ver('un encargo nuevo no avisa', correr('d', 'UserPromptSubmit', base, 'ahora agrega la sección de horarios'), false);
ver('«no, gracias» no avisa', correr('e', 'UserPromptSubmit', base, 'no, gracias, así está bien'), false);
ver('un mensaje largo no cuenta', correr('f', 'UserPromptSubmit', base, 'no funciona ' + 'detalle '.repeat(80)), false);
ver('un resultado de herramienta no es la persona', correr('g', 'UserPromptSubmit', [yo('hola'), claude(), fallo, claude()], 'sigue igual'), false);
ver('poco contexto no avisa', correr('h', 'Stop', [yo('hola'), claude(60000)]), false);
ver('mucho contexto avisa', correr('h', 'Stop', [yo('hola'), claude(130000)]), true);
ver('no repite con casi lo mismo', correr('h', 'Stop', [yo('hola'), claude(140000)]), false);
ver('vuelve a avisar más arriba', correr('h', 'Stop', [yo('hola'), claude(185000)]), true);
ver('tras compactar no avisa', correr('h', 'Stop', [yo('hola'), claude(30000)]), false);
ver('y se rearma al volver a crecer', correr('h', 'Stop', [yo('hola'), claude(125000)]), true);
ver('seis errores en un turno avisan', correr('i', 'Stop', [yo('hola'), claude(), ...Array(6).fill(fallo)]), true);
ver('errores de otro turno no cuentan', correr('j', 'Stop', [yo('hola'), ...Array(6).fill(fallo), yo('sigue'), claude()]), false);
ver('se puede apagar', correr('k', 'UserPromptSubmit', base, 'sigue igual', { MAESTRA_AVISO_CLEAR: '0' }), false);
const roto = spawnSync('node', [HOOK], { input: 'esto no es json', encoding: 'utf8' });
ver('una entrada rota no estorba', roto.status !== 0 || roto.stdout, false);

fs.rmSync(T, { recursive: true, force: true });
console.log(mal ? `${mal} fallas` : 'Todo bien.');
process.exit(mal ? 1 : 0);
