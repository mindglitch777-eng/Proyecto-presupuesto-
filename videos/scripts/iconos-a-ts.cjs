// Pasa los SVG de assets/svg (Phosphor, MIT) a un módulo TS con el contenido de cada uno, para poder teñirlos con la paleta
// (como <img> saldrían siempre negros). Uso (desde videos/): node scripts/iconos-a-ts.cjs
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "..", "assets", "svg");
const out = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".svg"))) {
  const s = fs.readFileSync(path.join(dir, f), "utf8");
  out[f.replace(/\.svg$/, "")] = s.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").trim();
}
fs.writeFileSync(path.join(__dirname, "..", "src", "v10", "iconos-ph.ts"),
  "// Generado por scripts/iconos-a-ts.cjs desde assets/svg (Phosphor Icons, MIT). No editar a mano.\nexport const ICONOS: Record<string, string> = " + JSON.stringify(out, null, 1) + ";\n");
console.log(Object.keys(out).length, "íconos");
