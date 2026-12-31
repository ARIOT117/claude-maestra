// Prueba la página de ejemplo con vapor en un navegador real.
// Uso: npm i --no-save playwright && node evals/efectos/prueba.mjs [carpeta-para-capturas]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const RAIZ = fileURLToPath(new URL('../../plugins/maestra/skills/direccion-visual/assets/', import.meta.url));
const SALIDA = process.argv[2];
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(RAIZ, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
}).listen(0);
await new Promise(ok => srv.once('listening', ok));
const URL_ = `http://127.0.0.1:${srv.address().port}/ejemplo-cafe/index.html`;

let mal = 0;
const ver = (n, ok, extra = '') => { if (!ok) mal++; console.log(ok ? 'ok   ' : 'FALLA', n, ok ? '' : extra); };
const gl = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const abrir = args => chromium.launch({ channel: process.env.CANAL || undefined, args });
const firma = p => p.evaluate(() => { const c = document.querySelector('.vapor'), d = document.createElement('canvas'); d.width = 80; d.height = 80; const x = d.getContext('2d'); return new Promise(ok => requestAnimationFrame(() => { x.drawImage(c, 0, 0, 80, 80); const a = x.getImageData(0, 0, 80, 80).data; let s = 0, n = 0; for (let i = 3; i < a.length; i += 4) { s = (s * 31 + a[i]) >>> 0; if (a[i] > 8) n++; } ok({ s, n }); })); });

let b = await abrir(gl);
for (const [nombre, width, height] of [['1440', 1440, 900], ['390', 390, 844], ['320', 320, 640]]) {
  const p = await b.newPage({ viewport: { width, height } });
  const err = []; p.on('pageerror', e => err.push(e.message)); p.on('console', m => m.type() === 'error' && err.push(m.text()));
  await p.goto(URL_); await p.waitForTimeout(2500);
  ver(`${nombre}: sin errores`, !err.length, err.join(' | '));
  ver(`${nombre}: sin desborde horizontal`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  ver(`${nombre}: el botón principal se puede tocar`, await p.evaluate(() => { const r = document.querySelector('.boton').getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.className === 'boton'; }));
  if (SALIDA) await p.screenshot({ path: path.join(SALIDA, `cafe-${nombre}.png`) });
  if (nombre === '1440') {
    await p.locator('.pausa').click();
    ver('detener: cambia el texto', (await p.locator('.pausa').textContent()) === 'Mover el vapor');
    ver('detener: se puede con teclado', await p.locator('.pausa').evaluate(e => { e.focus(); return document.activeElement === e; }));
  }
  await p.close();
}
{
  const c = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 1200, height: 800 } }); const p = await c.newPage();
  await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return g.call(this, t, { ...o, preserveDrawingBuffer: true }); }; });
  await p.goto(URL_); await p.waitForTimeout(1200); const a = await firma(p); await p.waitForTimeout(800); const d = await firma(p);
  ver('movimiento reducido: hay un cuadro fijo', a.n > 30, JSON.stringify(a));
  ver('movimiento reducido: no se mueve', a.s === d.s);
  ver('movimiento reducido: sin botón de detener', !(await p.locator('.pausa').isVisible()));
  await c.close();
}
{
  const c = await b.newContext({ viewport: { width: 1200, height: 800 } }); const p = await c.newPage();
  await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return g.call(this, t, { ...o, preserveDrawingBuffer: true }); }; });
  await p.goto(URL_); await p.waitForTimeout(1200); const a = await firma(p); await p.waitForTimeout(800); const d = await firma(p);
  ver('normal: el vapor se mueve', a.n > 30 && a.s !== d.s, JSON.stringify([a, d]));
  await p.locator('.pausa').click(); await p.waitForTimeout(200); const e = await firma(p); await p.waitForTimeout(600); const f = await firma(p);
  ver('detener: el vapor se queda quieto', e.s === f.s);
  await c.close();
}
await b.close();
b = await abrir(['--disable-gpu', '--disable-3d-apis']);
{
  const p = await b.newPage({ viewport: { width: 1200, height: 800 } }); const err = []; p.on('pageerror', e => err.push(e.message));
  await p.goto(URL_); await p.waitForTimeout(600);
  ver('sin WebGL: página completa y sin errores', !err.length && await p.locator('h1').isVisible() && await p.locator('.mesa img').isVisible(), err.join());
  ver('sin WebGL: sin botón de detener', !(await p.locator('.pausa').isVisible()));
}
await b.close(); srv.close();
console.log(mal ? `${mal} fallas` : 'Todo bien.');
process.exit(mal ? 1 : 0);
