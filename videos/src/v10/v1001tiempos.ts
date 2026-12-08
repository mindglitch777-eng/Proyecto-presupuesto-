import dialogo from "../../public/voces/v1001/dialogo.json";

// V10-01: línea de tiempo de la voz (cada frase arranca en su toma o apenas termina la anterior). La usan el video y el .srt.
const FR = dialogo.frases as Record<string, { dur: number }>;
export const dur = (id: string) => FR[id]?.dur ?? 4;
const OBJ: [string, number][] = [["v1", 0.1], ["v2", 4.0], ["v3", 6.0], ["v4", 10.5], ["v5", 14.5], ["v6", 17.5], ["v7", 24.0], ["v8", 28.0]];

export function tiempos() {
  const T: Record<string, number> = {};
  let fin = 0;
  for (const [id, a] of OBJ) { T[id] = Math.max(a, fin + 0.15); fin = T[id] + dur(id); }
  return { ids: OBJ.map(([id]) => id), T, total: Math.max(30, fin + 0.9) };
}

export const SUBS: Record<string, string> = {
  v1: "Este kiosco vendió $120.000 hoy. Mirá cuánto le quedó.",
  v2: "Comentá cuánto creés.",
  v3: "Con 12% de margen, $14.400 son ganancia.",
  v4: "$5.000 fiados, $2.000 vencidos.",
  v5: "Le quedaron $7.400. De $120.000.",
  v6: "En Claro te lo muestra cada noche, cerrando la caja hablando.",
  v7: "Cobrando ese fiado, ya son $12.400.",
  v8: "Probalo 7 días gratis. Link en la bio.",
};
