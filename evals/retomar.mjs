// Prueba retomar.mjs con una bóveda y un proyecto de mentira. Uso: node evals/retomar.mjs
import { spawnSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const S = fileURLToPath(new URL('../plugins/maestra/hooks/retomar.mjs', import.meta.url));
const T = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'retomar-')));
const V = path.join(T, 'Mi bóveda'), P = path.join(V, '10 - Proyectos'), C = path.join(T, 'config');
fs.mkdirSync(path.join(P, 'Café Olla'), { recursive: true }); fs.mkdirSync(C);
fs.writeFileSync(path.join(C, 'obsidian-vault-path'), V + '\n');
const env = { ...process.env, CLAUDE_CONFIG_DIR: C, CLAUDE_PLUGIN_DATA: path.join(T, 'datos') };
delete env.MAESTRA_BOVEDA;
const repo = n => { const d = path.join(T, n); fs.mkdirSync(path.join(d, 'src'), { recursive: true }); const g = (...a) => execFileSync('git', ['-C', d, '-c', 'user.name=x', '-c', 'user.email=x@example.com', '-c', 'commit.gpgsign=false', ...a], { stdio: 'pipe' }); g('init', '-q', '-b', 'main'); g('commit', '-q', '--allow-empty', '-m', 'inicio'); return { d, g }; };
const iniciar = (cwd, e = {}) => { const r = spawnSync('node', [S], { input: JSON.stringify({ hook_event_name: 'SessionStart', source: 'startup', cwd }), env: { ...env, ...e }, encoding: 'utf8' }); if (r.status || r.stderr) { mal++; console.log('FALLA', r.stderr); } return r.stdout ? JSON.parse(r.stdout) : null; };
const guardar = (cwd, t, ...a) => spawnSync('node', [S, 'guardar', ...a], { cwd, input: t, env, encoding: 'utf8' });
const ctx = r => r?.hookSpecificOutput?.additionalContext || '';
let mal = 0; const ver = (n, ok, x = '') => { if (!ok) mal++; console.log(ok ? 'ok   ' : 'FALLA', n, ok ? '' : x); };

const nota = path.join(P, 'Café Olla', 'Café Olla.md');
const original = '---\ntags: [cliente]\n---\n\n# Café Olla\n\nIntro mía.\n\n```\n## Dónde nos quedamos\nesto es código\n```\n\n## Decisiones\n\n- Rojo de cocina\n';
fs.writeFileSync(nota, original);
const { d, g } = repo('cafe-olla');

let r = iniciar(d);
ver('nota sin sección: da la ruta y no el contenido', ctx(r).includes(nota) && !ctx(r).includes('Rojo de cocina'), ctx(r));
let s = guardar(path.join(d, 'src'), '**Siguiente paso:** probar el menú\n### Detalle\nalgo');
let md = fs.readFileSync(nota, 'utf8');
ver('guarda desde una subcarpeta', s.status === 0, s.stderr);
ver('conserva todo lo demás', md.includes('Intro mía.') && md.includes('- Rojo de cocina') && md.includes('esto es código') && md.startsWith('---\ntags: [cliente]\n---'));
ver('queda debajo del título', md.indexOf('probar el menú') > md.indexOf('# Café Olla') && md.indexOf('probar el menú') < md.indexOf('Intro mía.'));
ver('sin la sección, la nota es la original', md.replace(/## Dónde nos quedamos\n\nGuardado[\s\S]*?algo\n/, '').replace(/\n{2,}/g, '\n') === original.replace(/\n{2,}/g, '\n'), md);
g('commit', '-q', '--allow-empty', '-m', 'menú listo'); fs.writeFileSync(path.join(d, 'nuevo.txt'), 'x');
r = iniciar(path.join(d, 'src'));
ver('carga la sección al iniciar', ctx(r).includes('probar el menú') && !ctx(r).includes('Rojo de cocina'));
ver('avisa de commits posteriores y archivos sueltos', ctx(r).includes('menú listo') && ctx(r).includes('nuevo.txt'), ctx(r));
ver('la persona ve que retomó', /Retomando «Café Olla» desde Obsidian/.test(r.systemMessage));
guardar(d, '**Siguiente paso:** cobrar'); md = fs.readFileSync(nota, 'utf8');
ver('reemplaza, no acumula', md.includes('cobrar') && !md.includes('probar el menú') && md.match(/^Guardado:/gm).length === 1 && md.includes('- Rojo de cocina'));
const copia = md;
ver('rechaza claves', guardar(d, 'token ghp_' + 'a'.repeat(36)).status === 2);
ver('rechaza títulos que romperían la nota', guardar(d, 'hola\n## Otra\nx').status === 2);
ver('rechaza texto vacío', guardar(d, '  ').status === 2);
ver('rechaza notas enormes', guardar(d, 'x'.repeat(4000)).status === 2);
ver('lo rechazado no cambió nada', fs.readFileSync(nota, 'utf8') === copia);
ver('se puede apagar', iniciar(d, { MAESTRA_RETOMAR: '0' }) === null);

const b = repo('barberia-x');
ver('sin nota: avisa una vez', /no tiene nota/.test(iniciar(b.d)?.systemMessage)); ver('y no vuelve a avisar', iniciar(b.d) === null);
guardar(b.d, '**Siguiente paso:** local');
ver('sin nota guarda en el proyecto y lo retoma', ctx(iniciar(b.d)).includes('local'));
b.g('add', '-f', '.claude/relevo.md'); ver('un relevo que viene en el repo no se carga', iniciar(b.d) === null);
s = guardar(b.d, '**Siguiente paso:** fotos', '--crear', 'Barbería Norte');
ver('crea la nota con otro nombre y la recuerda', s.status === 0 && ctx(iniciar(b.d)).includes('fotos') && fs.existsSync(path.join(P, 'Barbería Norte', 'Barbería Norte.md')), s.stderr);
const m = repo('malo'); fs.mkdirSync(path.join(m.d, '.claude')); fs.writeFileSync(path.join(m.d, '.claude', 'obsidian-proyecto'), '../../config');
ver('no se sale de la carpeta de proyectos', !ctx(iniciar(m.d)));
ver('no crea con rutas', guardar(m.d, 'x', '--crear', '../fuera').status === 2);
fs.mkdirSync(path.join(T, 'suelta')); ver('carpeta sin git ni nota: silencio', iniciar(path.join(T, 'suelta')) === null);
fs.writeFileSync(path.join(C, 'obsidian-vault-path'), path.join(T, 'no-existe'));
ver('bóveda mal escrita: lo dice', /No encuentro/.test(iniciar(m.d)?.systemMessage));
fs.rmSync(path.join(C, 'obsidian-vault-path')); ver('sin bóveda: silencio', iniciar(m.d) === null);
fs.writeFileSync(path.join(C, 'ariot-vault-path'), V); ver('acepta el nombre de archivo anterior', ctx(iniciar(d)).includes('cobrar'));

fs.rmSync(T, { recursive: true, force: true });
console.log(mal ? `${mal} fallas` : 'Todo bien.'); process.exit(mal ? 1 : 0);
