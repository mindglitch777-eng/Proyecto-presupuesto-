// Mini admin a 360 px con datos de ejemplo (servidor con ENCLARO_MODO_PRUEBA=1): contadores, filtros, botones y CSV.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const BASE = process.env.BASE || "http://127.0.0.1:3100";
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, deviceScaleFactor: 1, locale: "es-AR" });
  const page = await ctx.newPage();
  const ok = (t) => console.log("✓", t);
  const errores = [];
  page.on("pageerror", (e) => errores.push(String(e)));

  // Sin la cookie de prueba y sin sesión: manda a entrar
  await page.goto(BASE + "/admin");
  await page.getByRole("heading", { name: "Admin de En Claro" }).waitFor();
  await page.getByLabel("Usuario").waitFor();
  assert.equal(await page.getByText("Entra por mes").count(), 0);
  assert.equal((await page.request.get(BASE + "/admin/lista-espera")).status(), 404);
  await page.screenshot({ path: "capturas/admin-entrar.png" });
  await page.getByLabel("Usuario").fill("admin");
  await page.getByLabel("Contraseña").fill("mal");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.getByRole("alert").waitFor();
  assert.equal(await page.getByLabel("Usuario").inputValue(), "admin", "el usuario tiene que quedar escrito después de un error");
  ok("sin sesión: /admin pide usuario y contraseña y el CSV no existe");

  await ctx.addCookies([{ name: "enclaro_prueba", value: "1", url: BASE }]);
  assert.equal((await page.request.post(BASE + "/prueba/reiniciar")).status(), 200);
  await page.goto(BASE + "/admin", { waitUntil: "networkidle" });
  await page.getByText("Entra por mes").waitFor();
  await page.getByText("2 de 100").waitFor(); // fundadores del ejemplo: Marta y Sol
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 360), "scroll horizontal");
  await page.screenshot({ path: "capturas/admin.png", fullPage: true });
  ok("resumen y cuentas a 360 px");

  // Pagó: Don Tito (vencido) pasa a Pagando
  const tito = page.locator("article", { hasText: "Almacén Don Tito" });
  page.once("dialog", (d) => d.accept());
  await tito.getByRole("button", { name: "Pagó: +30 días" }).click();
  await tito.getByText("Listo: le sumaste 30 días. Estado: Pagando.").waitFor();
  await page.reload();
  await page.locator("article", { hasText: "Almacén Don Tito" }).getByText(/Pagó hasta el/).waitFor();
  ok("pagó +30 días: vencido → pagando");

  // Cancelar el aviso no hace nada
  const nuevo = page.locator("article", { hasText: "nuevo@ejemplo.com" });
  page.once("dialog", (d) => d.dismiss());
  await nuevo.getByRole("button", { name: "Bloquear" }).click();
  await page.waitForTimeout(400);
  assert.equal(await nuevo.getByText("Listo").count(), 0);
  ok("si cancelás la confirmación, no toca nada");

  // Filtro y búsqueda
  await page.goto(BASE + "/admin?ver=prueba", { waitUntil: "networkidle" });
  assert.equal(await page.locator("article").count(), 2);
  await page.getByPlaceholder(/negocio o ciudad/).fill("marta");
  await page.getByRole("button", { name: "Buscar" }).click();
  await page.waitForURL(/q=marta/);
  assert.equal(await page.locator("article").count(), 1);
  ok("filtro En prueba y búsqueda");

  // Lista de espera y CSV
  await page.goto(BASE + "/admin?ver=espera", { waitUntil: "networkidle" });
  await page.getByText("#12 · Rubén Acosta").waitFor();
  assert.match(await page.getByRole("link", { name: "WhatsApp" }).first().getAttribute("href"), /^https:\/\/wa\.me\/5493764123456\?text=/);
  await page.screenshot({ path: "capturas/admin-espera.png", fullPage: true });
  const csv = await page.request.get(BASE + "/admin/lista-espera");
  assert.equal(csv.status(), 200);
  assert.match(await csv.text(), /numero,nombre,whatsapp/);
  ok("lista de espera con WhatsApp y CSV");

  assert.deepEqual(errores, []);
  await b.close();
  console.log("TODO OK: mini admin.");
})().catch((e) => { console.error(e); process.exit(1); });
