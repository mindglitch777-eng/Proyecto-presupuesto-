// Subtítulos .srt del V9-01 (una entrada por frase, partida en renglones de hasta 38 letras), con los mismos tiempos del video.
// Uso (desde videos/): npx tsx scripts/srt-v901.ts  → videos/salida/V9-01.srt, V9-01-gancho-a.srt, V9-01-gancho-b.srt
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { SUBS, dur, tiempos } from "../src/v9/v901tiempos";

const hms = (s: number) => {
  const ms = Math.max(0, Math.round(s * 1000));
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), x = Math.floor((ms % 60000) / 1000), r = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")},${String(r).padStart(3, "0")}`;
};
function renglones(t: string, max = 38) {
  const out: string[] = [];
  let l = "";
  for (const w of t.split(" ")) {
    if ((l + " " + w).trim().length > max && l) { out.push(l); l = w; } else l = (l + " " + w).trim();
  }
  if (l) out.push(l);
  return out;
}
const nombres = ["V9-01", "V9-01-gancho-a", "V9-01-gancho-b"];
nombres.forEach((n, g) => {
  const { ids, T } = tiempos(g);
  const bloques: string[] = [];
  let k = 1;
  for (const id of ids) {
    const lines = renglones(SUBS[id]);
    // más de 2 renglones: se parte en dos entradas, repartiendo el tiempo por letras
    const grupos = lines.length > 2 ? [lines.slice(0, 2), lines.slice(2)] : [lines];
    const total = grupos.reduce((s, x) => s + x.join(" ").length, 0);
    let a = T[id];
    for (const gr of grupos) {
      const d = (dur(id) * gr.join(" ").length) / total;
      bloques.push(`${k++}\n${hms(a)} --> ${hms(a + d)}\n${gr.join("\n")}\n`);
      a += d;
    }
  }
  writeFileSync(join(process.cwd(), "salida", `${n}.srt`), bloques.join("\n"));
  console.log(n, bloques.length, "subtítulos");
});
