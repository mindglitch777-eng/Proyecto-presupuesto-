import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { firmaValida, leerFirma, manifiesto } from "@/lib/mp-firma";

vi.mock("server-only", () => ({}));

const CLAVE = "secreto-del-webhook";
const firmar = (m: string) => createHmac("sha256", CLAVE).update(m).digest("hex");

describe("firma de Mercado Pago", () => {
  it("arma el manifiesto como pide Mercado Pago (data.id en minúsculas)", () => {
    expect(manifiesto("ABC123", "req-1", "1700000000")).toBe("id:abc123;request-id:req-1;ts:1700000000;");
    expect(manifiesto(null, "req-1", "17")).toBe("request-id:req-1;ts:17;");
  });
  it("lee ts y v1 del header", () => {
    expect(leerFirma("ts=1704908010,v1=ABCDEF")).toEqual({ ts: "1704908010", v1: "abcdef" });
    expect(leerFirma("cualquier cosa")).toBeNull();
  });
  it("acepta la firma correcta y rechaza la trucha", async () => {
    const v1 = firmar("id:123;request-id:r-9;ts:1704908010;");
    expect(await firmaValida({ header: `ts=1704908010,v1=${v1}`, requestId: "r-9", dataId: "123", clave: CLAVE })).toBe(true);
    expect(await firmaValida({ header: `ts=1704908010,v1=${v1}`, requestId: "r-9", dataId: "124", clave: CLAVE })).toBe(false);
    expect(await firmaValida({ header: `ts=1704908011,v1=${v1}`, requestId: "r-9", dataId: "123", clave: CLAVE })).toBe(false);
    expect(await firmaValida({ header: null, requestId: "r-9", dataId: "123", clave: CLAVE })).toBe(false);
  });
});

describe("webhook /api/mercadopago", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
  const aviso = (headers: Record<string, string>, id = "999") =>
    new Request(`https://x.dev/api/mercadopago?data.id=${id}&type=subscription_authorized_payment`, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify({ type: "subscription_authorized_payment", data: { id } }),
    });

  it("sin la clave del webhook cargada no procesa nada", async () => {
    vi.stubEnv("MP_WEBHOOK_SECRET", "");
    const { POST } = await import("@/app/api/mercadopago/route");
    expect((await POST(aviso({}))).status).toBe(503);
  });
  it("aviso con firma trucha → 401 y no consulta a Mercado Pago", async () => {
    vi.stubEnv("MP_WEBHOOK_SECRET", CLAVE);
    const f = vi.fn();
    vi.stubGlobal("fetch", f);
    const { POST } = await import("@/app/api/mercadopago/route");
    expect((await POST(aviso({ "x-signature": "ts=1,v1=00", "x-request-id": "r" }))).status).toBe(401);
    expect(f).not.toHaveBeenCalled();
  });
  it("aviso firmado → consulta el dato real y acredita el pago con la clave de cobro", async () => {
    vi.stubEnv("MP_WEBHOOK_SECRET", CLAVE);
    vi.stubEnv("MP_ACCESS_TOKEN", "token-mp");
    vi.stubEnv("ENCLARO_COBRO_CLAVE", "c".repeat(64));
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://base.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "clave-publica");
    const user = "11111111-2222-3333-4444-555555555555";
    const llamadas: { url: string; body?: string }[] = [];
    vi.stubGlobal("fetch", vi.fn(async (u: string | URL | Request, init?: RequestInit) => {
      const url = String(u instanceof Request ? u.url : u);
      llamadas.push({ url, body: typeof init?.body === "string" ? init.body : undefined });
      if (url.includes("/authorized_payments/999")) return Response.json({ id: 999, preapproval_id: "pre-1", transaction_amount: 12900, payment: { id: 555, status: "approved" } });
      if (url.includes("/preapproval/pre-1")) return Response.json({ id: "pre-1", status: "authorized", external_reference: user });
      if (url.includes("/rpc/cobro_pago")) return Response.json("acreditado");
      return new Response("no", { status: 404 });
    }));
    const { POST } = await import("@/app/api/mercadopago/route");
    const ts = "1704908010";
    const r = await POST(aviso({ "x-signature": `ts=${ts},v1=${firmar(`id:999;request-id:r-1;ts:${ts};`)}`, "x-request-id": "r-1" }));
    expect(r.status).toBe(200);
    const rpc = llamadas.find((l) => l.url.includes("/rpc/cobro_pago"));
    expect(JSON.parse(rpc!.body!)).toMatchObject({ p_user: user, p_payment_id: "555", p_monto: 12900, p_estado: "approved", p_clave: "c".repeat(64) });
  });
});
