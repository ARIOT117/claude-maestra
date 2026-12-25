// Uso: PW_DIR=<carpeta con playwright instalado> node prueba.mjs <url-base> <carpeta-capturas>
// <url-base> sirve la carpeta assets/ de visor-3d, p. ej. http://localhost:8123
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";

const [base, capturas] = process.argv.slice(2);
if (!base || !capturas) { console.error("Uso: node prueba.mjs <url-base> <carpeta-capturas>"); process.exit(2); }
mkdirSync(capturas, { recursive: true });
const { chromium } = createRequire((process.env.PW_DIR || process.cwd()) + "/x.js")("playwright");

const GPU = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const browser = await chromium.launch({ args: GPU });
let fallos = 0;
const ok = (cond, msg, extra = "") => { console.log(`${cond ? "OK   " : "FALLA"} ${msg}${extra ? " -> " + extra : ""}`); if (!cond) fallos++; };

// Abre una página y junta errores de consola, excepciones y peticiones fallidas
async function abrir(ruta, { ancho = 1280, alto = 800, reducido = false, init, rutas } = {}) {
  const ctx = await browser.newContext({ viewport: { width: ancho, height: alto }, reducedMotion: reducido ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  page.errores = []; page.avisos = []; page.pedidas = [];
  page.on("console", (m) => (m.type() === "error" ? page.errores : m.type() === "warning" ? page.avisos : []).push(m.text()));
  page.on("pageerror", (e) => page.errores.push(String(e)));
  page.on("request", (r) => page.pedidas.push(r.url()));
  if (init) await page.addInitScript(init);
  if (rutas) await rutas(page);
  await page.goto(base + "/" + ruta);
  return page;
}
const sinWebGL = () => {
  const g = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); };
};
const estado = (p) => p.locator("#escenario").getAttribute("data-estado");
const esperar = (p, e) => p.waitForFunction((e) => document.querySelector("#escenario").dataset.estado === e, e, { timeout: 20000 });
const colores = (p) => p.evaluate(() => document.querySelector("model-viewer").model.materials.map((m) => [m.name, m.pbrMetallicRoughness.baseColorFactor.map((x) => +x.toFixed(3)).join(",")]));
const desborda = (p) => p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

// ---------- visor-producto ----------
{
  const p = await abrir("visor-producto.html");
  await esperar(p, "listo");
  ok(p.errores.length === 0, "visor: consola sin errores", p.errores.join(" | "));
  const antes = await colores(p);
  await p.getByRole("button", { name: "Azul marino" }).click();
  const despues = await colores(p);
  const cambiados = despues.filter((d, i) => d[1] !== antes[i][1]).map((d) => d[0]);
  ok(cambiados.join() === "Pintura", "visor: el color cambia solo Pintura", `cambiados=${cambiados}`);
  ok((await p.getByRole("button", { name: "Azul marino" }).getAttribute("aria-pressed")) === "true", "visor: aria-pressed en el color elegido");
  ok((await p.locator("#vivo").textContent()) === "Color: Azul marino", "visor: región aria-live anuncia el color");
  // autorrotación se detiene al interactuar
  ok(await p.locator("model-viewer").evaluate((e) => e.hasAttribute("auto-rotate")), "visor: arranca con autorrotación");
  const caja = await p.locator("model-viewer").boundingBox();
  await p.mouse.move(caja.x + 100, caja.y + 100); await p.mouse.down(); await p.mouse.move(caja.x + 200, caja.y + 120, { steps: 5 }); await p.mouse.up();
  ok(!(await p.locator("model-viewer").evaluate((e) => e.hasAttribute("auto-rotate"))), "visor: la autorrotación se detiene al arrastrar");
  ok((await p.locator("model-viewer").evaluate((e) => getComputedStyle(e).touchAction)) === "pan-y", "visor: touch-action pan-y");
  // cámara con botones
  await p.getByRole("button", { name: "Arriba" }).click();
  await p.waitForTimeout(1500);
  const phi = await p.locator("model-viewer").evaluate((e) => e.getCameraOrbit().phi);
  ok(phi < 0.2, "visor: botón Arriba lleva la cámara arriba", `phi=${phi.toFixed(2)}`);
  // teclado
  await p.getByRole("button", { name: "Rojo cardenal" }).focus();
  await p.keyboard.press("Tab"); await p.keyboard.press("Enter");
  ok((await p.getByRole("button", { name: "Azul marino" }).getAttribute("aria-pressed")) === "true", "visor: Tab + Enter elige color");
  await p.keyboard.press("Tab"); await p.keyboard.press("Space");
  ok((await p.getByRole("button", { name: "Verde bosque" }).getAttribute("aria-pressed")) === "true", "visor: Tab + Espacio elige color");
  const foco = await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return [s.outlineStyle, s.outlineWidth]; });
  ok(foco[0] !== "none" && parseFloat(foco[1]) >= 2, "visor: foco visible con teclado", foco.join(" "));
  await p.context().close();
}
for (const [ancho, alto] of [[320, 700], [390, 844], [1440, 900]]) {
  const p = await abrir("visor-producto.html", { ancho, alto });
  await esperar(p, "listo");
  await p.getByRole("button", { name: "Verde bosque" }).click();
  await p.waitForTimeout(1200);
  ok(!(await desborda(p)), `visor: sin scroll horizontal a ${ancho}px`);
  if (ancho !== 320) await p.screenshot({ path: `${capturas}/visor-${ancho}.png`, fullPage: true });
  await p.context().close();
}
{
  const p = await abrir("visor-producto.html", { rutas: (p) => p.route("**/visor-producto.html", async (r) => { const t = await (await r.fetch()).text(); r.fulfill({ body: t.replace('MATERIAL_COLOR: "Pintura"', 'MATERIAL_COLOR: "NoExiste"'), contentType: "text/html" }); }) });
  await esperar(p, "listo");
  await p.waitForTimeout(300);
  const aviso = p.avisos.find((a) => a.includes("NoExiste"));
  ok(aviso && aviso.includes("Pintura") && aviso.includes("Vidrio"), "visor: material inexistente avisa con lista de nombres", aviso);
  ok(await p.locator("#colores").isHidden(), "visor: material inexistente oculta los colores");
  ok(p.errores.length === 0, "visor: material inexistente no produce errores", p.errores.join(" | "));
  await p.context().close();
}
{
  const p = await abrir("visor-producto.html", { ancho: 390, alto: 844, rutas: (p) => p.route("**/producto.glb", (r) => r.fulfill({ status: 404, body: "no" })) });
  await esperar(p, "error");
  ok(await p.locator("h1").isVisible() && await p.locator(".precio").isVisible() && await p.locator(".accion").isVisible(), "visor: con GLB 404 se ve nombre, precio y acción");
  ok(await p.locator("#poster").isVisible() && (await p.locator("#mensaje").textContent()).includes("No se pudo cargar"), "visor: GLB 404 muestra imagen y mensaje");
  await p.screenshot({ path: `${capturas}/visor-error-390.png`, fullPage: true });
  await p.context().close();
}
{
  const p = await abrir("visor-producto.html", { ancho: 390, alto: 844, init: sinWebGL });
  await esperar(p, "sin-webgl");
  ok(await p.locator("#poster").isVisible() && await p.locator("h1").isVisible(), "visor: sin WebGL muestra imagen y ficha");
  ok(await p.locator(".precio").isVisible() && await p.locator(".accion").isVisible(), "visor: sin WebGL siguen visibles precio y acción");
  ok(!p.pedidas.some((u) => u.includes("jsdelivr")), "visor: sin WebGL no descarga el visor");
  ok(p.errores.length === 0, "visor: sin WebGL sin errores de consola", p.errores.join(" | "));
  await p.screenshot({ path: `${capturas}/visor-sinwebgl-390.png`, fullPage: true });
  await p.context().close();
}
{
  const p = await abrir("visor-producto.html", { reducido: true });
  await esperar(p, "listo");
  ok(!(await p.locator("model-viewer").evaluate((e) => e.hasAttribute("auto-rotate"))), "visor: movimiento reducido sin autorrotación");
  await p.getByRole("button", { name: "Frente" }).click();
  const theta = await p.locator("model-viewer").evaluate((e) => e.getCameraOrbit().theta);
  ok(Math.abs(theta - Math.PI / 2) < 0.05, "visor: movimiento reducido salta a la vista sin interpolar", `theta=${theta.toFixed(3)}`);
  await p.context().close();
}
{ // carga diferida: con el escenario lejos de la pantalla no se pide ni el visor ni el GLB
  const p = await abrir("visor-producto.html", { ancho: 390, alto: 600, rutas: (p) => p.route("**/visor-producto.html", async (r) => { const t = await (await r.fetch()).text(); r.fulfill({ body: t.replace("<main>", '<div style="height:4000px"></div><main>'), contentType: "text/html" }); }) });
  await p.waitForTimeout(1500);
  const pide = () => p.pedidas.some((u) => u.includes("jsdelivr") || u.endsWith("producto.glb"));
  const nombre = await p.locator("model-viewer").evaluate((e) => [e.getAttribute("alt"), e.getAttribute("aria-label")]);
  ok(nombre.every((n) => n && n.includes("Auto compacto")), "visor: nombre accesible desde el inicio, antes de cargar", nombre[0]);
  ok(!pide(), "visor: carga diferida, nada se pide con el escenario fuera de pantalla");
  await p.locator("#escenario").scrollIntoViewIfNeeded();
  await esperar(p, "listo");
  ok(pide(), "visor: carga diferida, al acercarse se pide y carga");
  await p.context().close();
}

// ---------- escena-scroll ----------
{
  const p = await abrir("escena-scroll.html");
  await p.waitForTimeout(1500);
  ok(await p.evaluate(() => window.__escena === undefined && window.__pruebaEscena === undefined), "escena: la copia normal no expone ganchos de prueba");
  await p.context().close();
}
const posicion = (p, f) => p.evaluate(async (f) => {
  const s = document.querySelector("#recorrido");
  scrollTo(0, s.offsetTop + f * (s.offsetHeight - innerHeight));
  await new Promise((r) => setTimeout(r, 400));
  const { camara, ruedas } = window.__pruebaEscena;
  return JSON.stringify([camara.position.toArray(), camara.quaternion.toArray(), ruedas.map((r) => r.rotation.z)]);
}, f);
{
  const p = await abrir("escena-scroll.html", { init: () => {
    window.__pruebaEscena = {};
    window.__raf = 0; const r = window.requestAnimationFrame; window.requestAnimationFrame = (f) => (window.__raf++, r(f));
  } });
  await p.waitForFunction(() => window.__pruebaEscena.camara);
  await p.waitForTimeout(500);
  const a0 = await posicion(p, 0), a5 = await posicion(p, 0.5);
  const a1 = await posicion(p, 1);
  const b5 = await posicion(p, 0.5), b0 = await posicion(p, 0);
  ok(a0 === b0 && a5 === b5 && a0 !== a1, "escena: progreso 0 a 1 a 0 deja la misma cámara y rotación de rueda");
  ok(p.errores.length === 0, "escena: consola sin errores", p.errores.join(" | "));
  const fov = await p.evaluate(() => window.__pruebaEscena.camara.fov);
  ok(fov === 16, "escena: fov 16", String(fov));
  // rueda = -(distancia / radio); 0.45 y 24 son RADIO y RECORRIDO de la plantilla
  let rueda = true; const detalle = [];
  for (const f of [0, 0.2, 0.5, 0.8, 1]) {
    await posicion(p, f);
    const [x, rz] = await p.evaluate(() => [window.__pruebaEscena.auto.position.x, window.__pruebaEscena.ruedas.map((r) => r.rotation.z)]);
    rueda = rueda && Math.abs(x - f * 24) < 0.2 && rz.every((z) => Math.abs(z + x / 0.45) < 1e-6);
    detalle.push(`${f}: x=${x.toFixed(2)} rz=${rz[0].toFixed(3)}`);
  }
  ok(rueda, "escena: rotation.z de cada rueda = -(distancia/radio) en varios progresos", detalle.join(" | "));
  await posicion(p, 0);
  await p.waitForTimeout(300);
  const n = await p.evaluate(() => window.__raf); await p.waitForTimeout(1000);
  ok((await p.evaluate(() => window.__raf)) === n, "escena: sin bucle de render en reposo");
  const t = await p.locator(".paso").evaluateAll((l) => l.map((e) => +getComputedStyle(e).opacity));
  ok(t[0] === 1 && t[1] === 0 && t[2] === 0, "escena: en p=0 solo se ve el primer texto", t.join());
  // destruir(): pagehide persistido no destruye; no persistido libera todo y nada renderiza después
  const cuadros = () => p.evaluate(() => window.__pruebaEscena.renderer.info.render.frame);
  await p.evaluate(() => dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true })));
  const c0 = await cuadros(); await posicion(p, 0.3);
  ok((await cuadros()) > c0, "escena: pagehide con persisted=true no destruye (sigue renderizando)");
  await p.evaluate(() => dispatchEvent(new PageTransitionEvent("pagehide", { persisted: false })));
  const c1 = await cuadros(), rafAntes = await p.evaluate(() => window.__raf);
  await posicion(p, 0.7); await p.waitForTimeout(300);
  ok((await cuadros()) === c1 && (await p.evaluate(() => window.__raf)) === rafAntes, "escena: tras destruir() no se renderiza ni se pide frame");
  const mem = await p.evaluate(() => window.__pruebaEscena.renderer.info.memory);
  ok(mem.geometries === 0 && mem.textures === 0, "escena: destruir() libera geometrías y texturas", JSON.stringify(mem));
  await p.context().close();
}
{ // contexto perdido y restaurado
  const p = await abrir("escena-scroll.html", { init: () => { window.__pruebaEscena = {}; } });
  await p.waitForFunction(() => window.__pruebaEscena.camara);
  await p.evaluate(() => { window.__ext = document.querySelector("canvas").getContext("webgl2").getExtension("WEBGL_lose_context"); window.__ext.loseContext(); });
  await p.waitForTimeout(300);
  ok(await p.locator("#recorrido.sin-lienzo").count() === 1, "escena: webglcontextlost muestra el respaldo");
  await p.evaluate(() => window.__ext.restoreContext());
  await p.waitForTimeout(500);
  ok(await p.locator("#recorrido.sin-lienzo").count() === 0, "escena: webglcontextrestored recupera el lienzo");
  await p.context().close();
}
for (const [ancho, alto] of [[320, 640], [390, 844], [1440, 900]]) {
  const p = await abrir("escena-scroll.html", { ancho, alto, init: () => { window.__pruebaEscena = {}; } });
  await p.waitForFunction(() => window.__pruebaEscena.camara);
  ok(!(await desborda(p)), `escena: sin scroll horizontal a ${ancho}px`);
  if (ancho !== 320) {
    for (const f of [0, 0.5, 1]) { await posicion(p, f); await p.screenshot({ path: `${capturas}/escena-${ancho}-p${f * 100}.png` }); }
  }
  await p.context().close();
}
{ // DPR máximo 2 aunque el dispositivo tenga factor 3
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  const p = await ctx.newPage();
  await p.addInitScript(() => { window.__pruebaEscena = {}; });
  await p.goto(base + "/escena-scroll.html");
  await p.waitForFunction(() => window.__pruebaEscena.camara);
  await p.waitForTimeout(500);
  const [pr, ancho, css] = await p.evaluate(() => { const c = document.querySelector("canvas"); return [window.__pruebaEscena.renderer.getPixelRatio(), c.width, c.clientWidth]; });
  ok(pr === 2 && ancho === css * 2, "escena: DPR limitado a 2 con deviceScaleFactor 3", `pixelRatio=${pr} canvas=${ancho}/${css}`);
  await ctx.close();
}
for (const [nombre, opciones] of [["movimiento reducido", { reducido: true }], ["sin WebGL", { init: sinWebGL }]]) {
  const p = await abrir("escena-scroll.html", { ancho: 390, alto: 844, ...opciones });
  await p.waitForTimeout(1500);
  const o = await p.locator(".paso").evaluateAll((l) => l.map((e) => +getComputedStyle(e).opacity));
  ok(o.every((x) => x === 1) && await p.locator("#recorrido.estatica").count() === 1, `escena: ${nombre} da composición estática con los 3 textos`, o.join());
  const alto2 = await p.evaluate(() => document.querySelector("#recorrido").offsetHeight);
  ok(alto2 < 2500, `escena: ${nombre} sin sección de scroll larga`, String(alto2));
  ok(!(await desborda(p)), `escena: ${nombre} sin scroll horizontal`);
  ok(p.errores.length === 0, `escena: ${nombre} sin errores de consola`, p.errores.join(" | "));
  await p.screenshot({ path: `${capturas}/escena-${nombre.replace(/ /g, "-")}-390.png`, fullPage: true });
  await p.context().close();
}

await browser.close();
console.log(fallos ? `\n${fallos} comprobaciones fallaron` : "\nTodo en verde");
process.exit(fallos ? 1 : 0);
