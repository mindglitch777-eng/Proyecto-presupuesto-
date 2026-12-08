import { NextResponse } from "next/server";
import { csvListaEspera } from "@/lib/admin";
import { listaEspera, quienMira } from "@/lib/admin-servidor";

export const dynamic = "force-dynamic";

// La lista de espera en CSV (abre en Excel o Google Sheets). Solo el dueño; para cualquier otro no existe.
export async function GET() {
  if ((await quienMira()) !== "admin") return new NextResponse(null, { status: 404 });
  const csv = "﻿" + csvListaEspera(await listaEspera()); // la marca BOM hace que Excel lea bien los acentos
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lista-de-espera-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
