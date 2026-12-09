// Validación de la firma de los avisos de Mercado Pago (header x-signature).
// Manifiesto: "id:<data.id>;request-id:<x-request-id>;ts:<ts>;" (se omite la parte que no venga),
// HMAC-SHA256 en hexadecimal con la clave secreta del webhook. data.id va en minúsculas.

export function leerFirma(header: string | null): { ts: string; v1: string } | null {
  if (!header) return null;
  const partes = Object.fromEntries(header.split(",").map((p) => p.split("=").map((x) => x.trim())).filter((p) => p.length === 2));
  return partes.ts && partes.v1 ? { ts: partes.ts, v1: partes.v1.toLowerCase() } : null;
}

export function manifiesto(dataId: string | null, requestId: string | null, ts: string): string {
  return `${dataId ? `id:${dataId.toLowerCase()};` : ""}${requestId ? `request-id:${requestId};` : ""}ts:${ts};`;
}

export async function hmacHex(clave: string, mensaje: string): Promise<string> {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", enc.encode(clave), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const firma = new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(mensaje)));
  return Array.from(firma, (b) => b.toString(16).padStart(2, "0")).join("");
}

function igualSeguro(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function firmaValida(o: { header: string | null; requestId: string | null; dataId: string | null; clave: string }): Promise<boolean> {
  const f = leerFirma(o.header);
  if (!f || !o.clave) return false;
  return igualSeguro(await hmacHex(o.clave, manifiesto(o.dataId, o.requestId, f.ts)), f.v1);
}
