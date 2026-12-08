# En Claro · Estado de la app

> Antes de tocar la app, leé este archivo. Al terminar, actualizalo.
> Última actualización: 08/12/2026 (mini admin).

## Links

- App en producción: https://en-claro-14do.netlify.app
- Socios fundadores: https://en-claro-14do.netlify.app/fundadores
- Admin (solo el dueño): https://en-claro-14do.netlify.app/admin
- Informe de pruebas: https://claude.ai/artifact/3757SvLftn3ZRyv4wnvQvC
- Fuente única del producto: `app/BRIEF.md` · Errores conocidos y arreglos: `app/PROBLEMAS.md`

## Lo que ya funciona

| Qué | Dónde |
|---|---|
| Landing + calculadora "tu número del día" + lista de espera | `/`, `lib/calculadora.ts`, `/api/lista-espera` |
| Registro, entrar y salir (email + contraseña). Las contraseñas **no se recuperan** (decisión del dueño) | `/registrarme`, `/entrar`, `/recuperar` (solo explica) |
| Socios fundadores: cupo de 100 controlado por la base ($12.900; lleno → $19.900) | `/fundadores`, `cupo_fundadores()`, `lugares_fundadores()` |
| Prueba gratis de **7 días** (desde el 02/12; antes 14) | trigger `prueba_de_7_dias` |
| Bienvenida: negocio → gastos fijos + comisión → 5 productos → "wow" + recordatorio .ics | `/app/bienvenida` |
| Cierre del día por voz o a mano (entiende ventas por rubro, gastos, tarjeta/QR y fiados: "le fié 15 al Tano") | `/app/cierre`, `lib/voz.ts`, `lib/rubros.ts` |
| Tu día: ganancia real, lo que entró a la caja, lo más vendido, "te quedan pocos" | `/app` |
| Fiados con semáforo y recordatorio por WhatsApp | `/app/fiados` |
| Precios: ranking de margen y precio sugerido | `/app/precios` |
| Depósito: plata dormida | `/app/deposito` |
| Foto de factura (se lee en el celular, gratis) + "el proveedor aumentó X%" + carteles PNG | `/app/factura`, `lib/factura.ts`, `lib/carteles.ts` |
| Ajustes y "darme de baja" | `/app/ajustes`, `/baja` |
| Bloqueo al vencer: resumen en solo lectura + link de pago de Mercado Pago según el plan + WhatsApp | `/suscribirme` |
| Seguridad: `has_access()` + RLS en todas las tablas, vencimiento automático diario (pg_cron) | `supabase/migrations/` |
| **Mini admin** (solo `ADMIN_EMAIL`): contadores (en prueba, pagando, vencidos, plata por mes, fundadores x/100, lista de espera), filtros y buscador, botones «Pagó: +30 días», «+7 días de prueba», «Bloquear/Desbloquear» (piden confirmación y quedan anotados en `subscription_events`), lista de espera con WhatsApp y CSV. Para cualquier otro, /admin no existe | `/admin`, `lib/admin.ts`, `lib/admin-servidor.ts`, `scripts/e2e-admin.cjs` |
| Instalable en el celular (PWA) y pantalla sin conexión | `manifest.ts`, `/offline` |
| Pruebas: unitarias (`npm test`), base (`npm run test:db`), recorrido real en Chrome Android y Safari iPhone (Actions, todas las noches) | `tests/`, `scripts/e2e-*.cjs` |

## Lo que falta

1. **Fase 5 · cobro automático con Mercado Pago** (suscripción mensual, webhook que habilita solo). Hoy se habilita a mano (ver abajo).
2. **Fase 6 · resto del admin:** registros y pagos por video, churn y LTV (el mini admin ya está).
3. **Legal:** términos y privacidad están como borrador (falta revisión de abogado) y "Borrar mi cuenta y todos mis datos" en Ajustes.
4. Mails (bienvenida, aviso de fin de prueba, recibos): en pausa, el dueño no quiere mails por ahora.

## Cómo se habilita a alguien que pagó (mientras no haya cobro automático)

1. La persona paga con el link de Mercado Pago de `/suscribirme` y te pasa el **mail con el que se registró**.
2. Entrá a https://en-claro-14do.netlify.app/admin con tu cuenta, buscá el mail y tocá **«Pagó: +30 días»**.
   Si paga antes de vencer, los 30 días se suman al final y no pierde días. El plan y el precio no se tocan.
3. La persona recarga la app y ya tiene acceso.

Si el admin no anda, el mismo cambio por SQL (pedíselo al chat de Claude con el conector de Supabase):

```sql
select public.admin_accion(u.id, 'pagado', 'pagó por link') from auth.users u where lower(u.email) = lower('mail@ejemplo.com');
```

## Variables en Netlify

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (solo servidor), `NEXT_PUBLIC_LINK_PAGO_FUNDADOR` ($12.900),
`NEXT_PUBLIC_LINK_PAGO` ($19.900), `NEXT_PUBLIC_WHATSAPP`, `APP_URL`, `HOST_CANONICO`, `ADMIN_EMAIL` (tu mail para entrar al admin; varios separados por coma). Nunca `ENCLARO_MODO_PRUEBA` en producción.

## Cambios de base de datos

- Aplicados: todo lo que está en `supabase/migrations/` (último: `20261202000000_prueba_7_dias.sql`).
- **Pendientes de aplicar:**
  - `supabase/pendiente/20261208_admin.sql` — funciones del mini admin (`admin_usuarios`, `admin_lista_espera`, `admin_accion`), solo para la clave secreta del servidor. No cambia tablas ni datos. Probado en `supabase/tests/04-admin.test.sql`.
- Los cambios nuevos se dejan en `supabase/pendiente/` y los aplica el chat de Claude con el conector de Supabase.

## Reglas de trabajo

- Esta parte del repo es solo la app (`app/`). Los videos (`videos/`) los maneja otra sesión: no se tocan.
- Rama de trabajo de la app: `ccr-a2a72fb7-oo68gx`.
