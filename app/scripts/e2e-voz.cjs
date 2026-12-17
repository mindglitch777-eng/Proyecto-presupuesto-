// Cierre por voz con un micrófono simulado (360 px): la ganancia aparece EN VIVO mientras se habla
// y, al tocar «Listo», se guarda sola y se ve el resultado, sin formulario. Requiere ENCLARO_MODO_PRUEBA=1.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const BASE = process.env.BASE || "http://127.0.0.1:3100";
const ok = (m) => console.log("✓ " + m);

// Reconocedor falso: cada vez que la prueba llama window.__decir(texto, final) entrega un resultado como Chrome.
const microfono = () => {
  const resultados = [];
  class Falso {
    constructor() { window.__rec = this; resultados.length = 0; }
    start() {}
    stop() { setTimeout(() => this.onend && this.onend(), 0); }
    abort() {}
  }
  window.webkitSpeechRecognition = Falso;
  window.SpeechRecognition = Falso;
  window.__decir = (texto, final) => {
    const ult = resultados[resultados.length - 1];
    if (ult && !ult.isFinal) resultados.pop();
    resultados.push({ isFinal: final, 0: { transcript: texto } });
    window.__rec.onresult({ resultIndex: 0, results: resultados.slice() });
  };
};

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, locale: "es-AR" });
  await ctx.addCookies([{ name: "enclaro_prueba", value: "1", url: BASE }]);
  await ctx.addInitScript(microfono);
  const page = await ctx.newPage();
  const errores = [];
  page.on("pageerror", (e) => errores.push(e.message));
  assert.equal((await page.request.post(BASE + "/prueba/reiniciar")).status(), 200);

  await page.goto(BASE + "/app/cierre", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Hablar" }).click();
  await page.getByText("Te escucho…").waitFor();
  await page.evaluate(() => window.__decir("vendí ciento veinte", false));
  await page.getByText("Tu ganancia, mientras hablás").waitFor();
  const antes = await page.locator("main").innerText();
  assert.match(antes, /Vendiste \$120\.000/);
  await page.evaluate(() => window.__decir("vendí ciento veinte mil, le pagué sesenta al proveedor y cinco de flete", true));
  await page.getByText(/pagaste \$65\.000/).waitFor();
  await page.screenshot({ path: "capturas/app-cierre-en-vivo.png" });
  ok("mientras hablás, la ganancia se actualiza en vivo");

  const t0 = Date.now();
  await page.getByRole("button", { name: "Listo" }).click();
  await page.getByText("Ganancia de hoy").waitFor();
  const seg = (Date.now() - t0) / 1000;
  const fin = await page.locator("main").innerText();
  for (const re of [/Lo que entendí/, /Vendiste\s*\$120\.000/, /Proveedor\s*\$60\.000/, /Flete\s*\$5\.000/]) assert.match(fin, re);
  assert.equal(await page.getByRole("button", { name: "Guardar cierre" }).count(), 0, "no debería pedir guardar");
  await page.screenshot({ path: "capturas/app-cierre-resultado-voz.png", fullPage: true });
  ok(`al tocar Listo se guarda solo y muestra el resultado en ${seg.toFixed(1)} s`);

  // Volver a decirlo reemplaza el cierre (no se suma)
  await page.getByRole("button", { name: "Volver a decirlo" }).click();
  await page.evaluate(() => window.__decir("no, vendí ciento cincuenta mil, todo en efectivo", true));
  await page.getByRole("button", { name: "Listo" }).click();
  await page.getByText(/«no, vendí ciento cincuenta mil/).waitFor();
  await page.getByText("Lo que entendí").waitFor();
  assert.match(await page.locator("main").innerText(), /Vendiste\s*\$150\.000/);
  await page.goto(BASE + "/app", { waitUntil: "networkidle" });
  assert.match(await page.locator("main").innerText(), /Entró a la caja: \$150\.000/);
  ok("volver a decirlo corrige el cierre del día (no lo duplica)");

  // Sin decir cuánto vendió: pide solo eso
  await page.goto(BASE + "/app/cierre?fecha=" + new Date(Date.now() - 3 * 3600e3 - 86400e3).toISOString().slice(0, 10), { waitUntil: "networkidle" });
  if (await page.getByRole("button", { name: "Hablar" }).isVisible().catch(() => false)) await page.getByRole("button", { name: "Hablar" }).click();
  else await page.getByRole("button", { name: "Volver a decirlo" }).click();
  await page.evaluate(() => window.__decir("le pagué 30 mil al proveedor", true));
  await page.getByRole("button", { name: "Listo" }).click();
  await page.getByText(/no cuánto vendiste en total/).waitFor();
  await page.locator("#ventas").fill("90000");
  await page.getByRole("button", { name: "Guardar cierre" }).click();
  await page.getByText("Ganancia de ese día").waitFor();
  ok("si no dijo cuánto vendió, pide solo ese dato");

  assert.deepEqual(errores, []);
  ok("sin errores de JavaScript");
  await b.close();
  console.log("\nTODO OK: cierre por voz.");
})().catch((e) => { console.error("✗ " + e.message); process.exit(1); });
