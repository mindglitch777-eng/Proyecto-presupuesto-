import { describe, expect, it } from "vitest";
import { entenderCierre } from "@/lib/voz";

// Escenarios reales de audio (dictado de Android y iPhone), escritos sin mirar el lector.
// Cada caso: [frase, ventas, tarjeta/QR, gastos, fiados]. Si uno falla, se arregla el lector, no la frase.
type G = Partial<Record<"proveedor" | "flete" | "vuelto" | "otros", number>>;
type F = { nombre: string; monto: number }[];
type Caso = [string, number, number, G, F?];

const leer = (t: string) => {
  const r = entenderCierre(t, []);
  return { ventas: r.ventas, tarjeta: r.tarjeta, gastos: Object.fromEntries(r.gastos.map((x) => [x.categoria, x.monto])), fiados: r.fiados };
};

const grupos: Record<string, Caso[]> = {
  "muletillas y forma de hablar": [
    ["eh bueno, este, hoy vendí 130 mil", 130000, 0, {}],
    ["mirá, la verdad hoy vendimos 95 mil nomás", 95000, 0, {}],
    ["o sea vendí como 140 mil, viste", 140000, 0, {}],
    ["Che, hoy fue flojo, 60 mil vendí", 60000, 0, {}],
    ["hoy vendí más o menos unos ciento diez mil pesos", 110000, 0, {}],
    ["ehh vendí ehh 85 mil", 85000, 0, {}],
    ["Uf, hoy re bien: 320 mil", 320000, 0, {}],
    ["vendí 120 mil y nada más", 120000, 0, {}],
  ],
  "dictado con errores y mayúsculas": [
    ["Vendi 120 mil", 120000, 0, {}],
    ["VENDÍ 120 MIL", 120000, 0, {}],
    ["vendí 120 Mil pesos.", 120000, 0, {}],
    ["Vendí 120 mil. Le pagué 50 mil al proveedor.", 120000, 0, { proveedor: 50000 }],
    ["vendí $120.000.", 120000, 0, {}],
    ["vendí 120 mil,", 120000, 0, {}],
    ["vendí 120mil", 120000, 0, {}],
  ],
  "orden distinto": [
    ["le pagué 50 al proveedor y vendí 120", 120000, 0, { proveedor: 50000 }],
    ["con QR entraron 40 mil y en total vendí 110 mil", 110000, 40000, {}],
    ["5 mil de flete, 30 mil de proveedor y vendí 100 mil", 100000, 0, { proveedor: 30000, flete: 5000 }],
    ["el total de hoy 180 mil", 180000, 0, {}],
  ],
  "correcciones al hablar": [
    ["vendí 120 mil, no, perdón, 130 mil", 130000, 0, {}],
    ["vendí 120 mil, digo 125 mil", 125000, 0, {}],
    ["le pagué 40 al proveedor, no, 45", 0, 0, { proveedor: 45000 }],
  ],
  "medios de pago": [
    ["vendí 150 mil, 60 por Mercado Pago", 150000, 60000, {}],
    ["vendí 150 mil, 60 por transferencia", 150000, 60000, {}],
    ["vendí 150 mil, 60 con débito", 150000, 60000, {}],
    ["vendí 150 mil, 60 con el posnet", 150000, 60000, {}],
    ["vendí 150 mil, 60 por cuenta DNI", 150000, 60000, {}],
    ["vendí 150 mil, 90 en efectivo y 60 con QR", 150000, 60000, {}],
    ["vendí 150 mil y todo fue en efectivo", 150000, 0, {}],
    ["vendí 150 mil, 60 con tarjeta de crédito", 150000, 60000, {}],
  ],
  "gastos del día": [
    ["vendí 100 mil, pagué 40 mil a Coca", 100000, 0, { proveedor: 40000 }],
    ["vendí 100 mil, le pagué al de la Coca 40 mil", 100000, 0, { proveedor: 40000 }],
    ["vendí 100 mil, compré mercadería por 40 mil", 100000, 0, { proveedor: 40000 }],
    ["vendí 100 mil, gasté 4 mil de nafta", 100000, 0, { flete: 4000 }],
    ["vendí 100 mil, pagué el remis 3 mil", 100000, 0, { flete: 3000 }],
    ["vendí 100 mil, pagué la luz 20 mil", 100000, 0, { otros: 20000 }],
    ["vendí 100 mil, le pagué 15 mil a la chica que me ayuda", 100000, 0, { otros: 15000 }],
  ],
  "fiados en el audio": [
    ["vendí 100 mil y le fié 5 mil a Carlitos", 100000, 0, {}, [{ nombre: "Carlitos", monto: 5000 }]],
    ["vendí 100 mil, le fié 5 al Tano y 3 a Marta", 100000, 0, {}, [{ nombre: "Tano", monto: 5000 }, { nombre: "Marta", monto: 3000 }]],
    ["vendí 100 mil, a Rosa le fié 7 mil", 100000, 0, {}, [{ nombre: "Rosa", monto: 7000 }]],
    ["vendí 100 mil, fiado a Pedro 4 mil", 100000, 0, {}, [{ nombre: "Pedro", monto: 4000 }]],
  ],
  "cierres completos de un kiosco real": [
    ["Bueno hoy vendí 186 mil, 70 con QR, le pagué 60 al de la Coca, 4 mil de nafta y le fié 6 mil a la Negra", 186000, 70000, { proveedor: 60000, flete: 4000 }, [{ nombre: "Negra", monto: 6000 }]],
    ["Vendimos 240.000, por transferencia 100.000, proveedor 90.000", 240000, 100000, { proveedor: 90000 }],
    ["hoy entró 75 mil en total, 25 con tarjeta, no pagué nada", 75000, 25000, {}],
    ["Vendí doscientos mil, cincuenta mil con QR, le pagué ochenta mil al distribuidor y diez mil de flete", 200000, 50000, { proveedor: 80000, flete: 10000 }],
  ],
};

for (const [nombre, casos] of Object.entries(grupos)) {
  describe(`escenarios de audio: ${nombre}`, () => {
    for (const [frase, ventas, tarjeta, gastos, fiados] of casos) {
      it(frase, () => expect(leer(frase)).toEqual({ ventas, tarjeta, gastos, fiados: fiados ?? [] }));
    }
  });
}
