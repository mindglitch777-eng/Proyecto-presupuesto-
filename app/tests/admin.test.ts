import { describe, expect, it } from "vitest";
import { csvListaEspera, esAdmin, filtrar, linkWhatsapp, puedeExtenderPrueba, resumen, vencimiento, type Cuenta } from "@/lib/admin";

const cuenta = (c: Partial<Cuenta>): Cuenta => ({
  user_id: "u", email: "a@b.com", negocio: "K", rubro: "kiosco", ciudad: "Posadas", estado: "trial", plan: "mensual", precio: 19900,
  prueba_hasta: null, pago_hasta: null, bloqueado_desde: null, bienvenida_hecha: true, cierres: 0, ultimo_cierre: null, utm_content: null, creado: "2026-12-01T12:00:00Z", ...c,
});

describe("admin", () => {
  it("solo entra el mail de ADMIN_EMAIL (sin importar mayúsculas ni espacios)", () => {
    expect(esAdmin("Duenio@Mail.com", " duenio@mail.com , otro@mail.com")).toBe(true);
    expect(esAdmin("otro@mail.com", "duenio@mail.com,otro@mail.com")).toBe(true);
    expect(esAdmin("intruso@mail.com", "duenio@mail.com")).toBe(false);
    expect(esAdmin("duenio@mail.com", "")).toBe(false);
    expect(esAdmin("duenio@mail.com", undefined)).toBe(false);
    expect(esAdmin("", "duenio@mail.com")).toBe(false);
  });

  it("resumen: estados, fundadores y plata por mes", () => {
    const r = resumen([
      cuenta({ estado: "active", plan: "fundador", precio: 12900, cierres: 5 }),
      cuenta({ estado: "past_due", precio: 19900 }),
      cuenta({ estado: "trial", bienvenida_hecha: false }),
      cuenta({ estado: "blocked" }),
    ]);
    expect(r).toMatchObject({ total: 4, prueba: 1, pagando: 2, vencidos: 1, fundadores: 1, porMes: 32800, conBienvenida: 3, con3Cierres: 1 });
  });

  it("filtra por estado y busca por mail, negocio o ciudad", () => {
    const l = [cuenta({ email: "marta@x.com", estado: "trial" }), cuenta({ negocio: "Don Tito", estado: "expired" }), cuenta({ ciudad: "Oberá", estado: "active" })];
    expect(filtrar(l, "prueba")).toHaveLength(1);
    expect(filtrar(l, "vencidos")[0].negocio).toBe("Don Tito");
    expect(filtrar(l, "todos", "obe")).toHaveLength(1);
    expect(filtrar(l, "todos", "MARTA")).toHaveLength(1);
  });

  it("vencimiento en criollo y +7 días solo a quien nunca pagó", () => {
    const ahora = new Date("2026-12-08T15:00:00Z");
    expect(vencimiento(cuenta({ estado: "trial", prueba_hasta: "2026-12-11T15:00:00Z" }), ahora)).toBe("Prueba hasta el 11/12 (3 días)");
    expect(vencimiento(cuenta({ estado: "active", pago_hasta: "2027-01-07T15:00:00Z" }), ahora)).toBe("Pagó hasta el 07/01");
    expect(vencimiento(cuenta({ estado: "expired", prueba_hasta: "2026-12-06T15:00:00Z" }), ahora)).toBe("Venció el 06/12");
    expect(puedeExtenderPrueba(cuenta({ estado: "expired" }))).toBe(true);
    expect(puedeExtenderPrueba(cuenta({ estado: "expired", pago_hasta: "2026-11-01T00:00:00Z" }))).toBe(false);
    expect(puedeExtenderPrueba(cuenta({ estado: "active", pago_hasta: "2027-01-01T00:00:00Z" }))).toBe(false);
  });

  it("CSV seguro para Excel y WhatsApp con saludo", () => {
    const csv = csvListaEspera([{ numero: 1, nombre: '=HYPERLINK("x")', whatsapp: "5493764123456", rubro: "kiosco", ciudad: "Posadas, Misiones", numero_del_dia: 48000, utm_content: null, creado: "2026-12-01T10:00:00Z" }]);
    expect(csv.split("\n")[1]).toBe(`1,"'=HYPERLINK(""x"")",5493764123456,kiosco,"Posadas, Misiones",48000,,2026-12-01`);
    expect(linkWhatsapp("+54 9 3764 123456", "Rubén Acosta")).toMatch(/^https:\/\/wa\.me\/5493764123456\?text=Hola%20Rub%C3%A9n/);
  });
});
