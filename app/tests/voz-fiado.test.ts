import { describe, expect, it } from "vitest";
import { entenderCierre } from "@/lib/voz";

// Fiados dichos en el cierre: no son gastos ni cambian lo vendido; van a Fiados a nombre de la persona.
describe("fiados en el cierre por voz", () => {
  const casos: [string, number, Record<string, number>, { nombre: string; monto: number }[]][] = [
    ["Vendí 120 mil, le pagué 40 al proveedor y le fié 15 al Tano.", 120000, { proveedor: 40000 }, [{ nombre: "Tano", monto: 15000 }]],
    ["vendí 90 mil, fiado 8 mil a Marta y 5 mil de flete", 90000, { flete: 5000 }, [{ nombre: "Marta", monto: 8000 }]],
    ["Hoy hice 150 lucas, a doña Rosa le fié 12 mil, pagué 70 al distribuidor", 150000, { proveedor: 70000 }, [{ nombre: "Doña Rosa", monto: 12000 }]],
    ["vendí 100 mil y le fié 6 mil a Juan Pérez", 100000, {}, [{ nombre: "Juan Perez", monto: 6000 }]],
    ["vendí 80 mil, le fié 4 mil", 80000, {}, [{ nombre: "", monto: 4000 }]],
  ];
  for (const [frase, ventas, gastos, fiados] of casos) {
    it(frase, () => {
      const r = entenderCierre(frase, []);
      expect(r.ventas).toBe(ventas);
      expect(Object.fromEntries(r.gastos.map((g) => [g.categoria, g.monto]))).toEqual(gastos);
      expect(r.fiados).toEqual(fiados);
    });
  }
  it("una frase sin fiado no inventa fiados", () => {
    expect(entenderCierre("Hoy vendí ciento veinte mil, le pagué sesenta mil al proveedor y cinco mil de flete", []).fiados).toEqual([]);
  });
});
