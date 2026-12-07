import dialogo from "../../public/voces/v901/dialogo.json";

// V9-01 "Vendió $120.000. Mirá cuánto le quedó": línea de tiempo de la voz (una frase atrás de otra, con su aire).
// La usan el video (src/v9/V901.tsx) y el generador de subtítulos .srt (scripts/srt-v901.ts): los dos dan los mismos tiempos.
// Cuentas: 12% de $120.000 = $14.400 − $5.000 (fiado al vecino) − $2.000 (vencido) = $7.400; cobrando el fiado, $7.400 + $5.000 = $12.400.

const FR = dialogo.frases as Record<string, { dur: number }>;
export const dur = (id: string) => FR[id]?.dur ?? 2;

/** Ganchos: 0 = principal, 1 = "De 120 mil… solo 7.400 fueron suyos", 2 = "¿Cuánto gana un kiosco?". Solo cambian los primeros segundos. */
export const GANCHOS: string[][] = [["h0a", "h0b"], ["ha"], ["hb1", "hb2", "hb3"]];
const CUERPO = ["p1", "p2", "p3a", "p3b", "p4a", "p4b", "p5a", "p5b", "p5c", "c1", "c2"];
const AIRE: Record<string, number> = { p1: 0.25, p2: 0.2, p3a: 0.25, p4a: 0.45, p5a: 0.35, p5c: 0.2, c1: 0.35 };

export function tiempos(gancho: number) {
  const ids = [...GANCHOS[gancho] ?? GANCHOS[0], ...CUERPO];
  const T: Record<string, number> = {};
  let c = 0.06;
  for (const id of ids) { c += AIRE[id] ?? 0.12; T[id] = c; c += dur(id); }
  T.h = 0.06; // arranque del gancho
  return { ids, T, total: c + 1.4 };
}

/** Texto de cada frase para los subtítulos (con números escritos como en pantalla). */
export const SUBS: Record<string, string> = {
  h0a: "Este kiosquero vendió $120.000 hoy.", h0b: "Mirá cuánto le quedó de verdad.",
  ha: "De $120.000 que vendió este kiosco, solo $7.400 fueron suyos.",
  hb1: "¿Cuánto gana un kiosco?", hb2: "Todos preguntan lo que vende.", hb3: "La pregunta es otra.",
  p1: "Antes de ver el número, comentá cuánto creés que le quedó.",
  p2: "Con 12% de margen, de los $120.000, $14.400 son ganancia.",
  p3a: "Le fió $5.000 al vecino.", p3b: "Se le vencieron $2.000 en el estante.",
  p4a: "Le quedaron $7.400.", p4b: "De $120.000.",
  p5a: "¿Y si cobrara ese fiado?", p5b: "Ya serían $12.400.",
  p5c: "En Claro te lo muestra cada noche: lo cerrás hablando 30 segundos.",
  c1: "Probalo 7 días gratis.", c2: "Link en la bio.",
};
