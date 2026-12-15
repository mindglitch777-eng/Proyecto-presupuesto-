# En Claro · Estado de la app

> Antes de tocar la app, leé este archivo. Al terminar, actualizalo.
> Última actualización: 08/12/2026 (mini admin).

## Links

- App en producción (Cloudflare Workers, gratis): https://en-claro.mindglitch777.workers.dev
- Socios fundadores: https://en-claro.mindglitch777.workers.dev/fundadores
- Admin (solo el dueño): https://en-claro.mindglitch777.workers.dev/admin
- Vieja en Netlify (congelada en la versión del 20/11 porque se acabaron los créditos): https://en-claro-14do.netlify.app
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
| Cierre del día por voz o a mano (entiende ventas por rubro, gastos, tarjeta/QR y fiados: "le fié 15 al Tano"). **Desde el 15/12: sin formulario.** Mientras hablás se ve la ganancia en vivo; al tocar «Listo» se guarda solo y muestra el resultado con «Lo que entendí», «Volver a decirlo» y «Corregir a mano». Solo pide algo si no dijo cuánto vendió, si la tarjeta supera lo vendido o si falta a quién le fió. Con cierre ya guardado, la pantalla abre en el resultado | `/app/cierre`, `components/app/Cierre.tsx`, `lib/voz.ts`, `lib/rubros.ts`, pruebas `tests/voz-escenarios.test.ts` (45 escenarios de audio) y `scripts/e2e-voz.cjs` (micrófono simulado) |
| Tu día: ganancia real, lo que entró a la caja, lo más vendido, "te quedan pocos" | `/app` |
| Fiados con semáforo y recordatorio por WhatsApp | `/app/fiados` |
| Precios: ranking de margen y precio sugerido | `/app/precios` |
| Depósito: plata dormida | `/app/deposito` |
| Foto de factura (se lee en el celular, gratis) + "el proveedor aumentó X%" + carteles PNG | `/app/factura`, `lib/factura.ts`, `lib/carteles.ts` |
| Ajustes y "darme de baja" | `/app/ajustes`, `/baja` |
| Bloqueo al vencer: resumen en solo lectura + link de pago de Mercado Pago según el plan + WhatsApp | `/suscribirme` |
| Seguridad: `has_access()` + RLS en todas las tablas, vencimiento automático diario (pg_cron) | `supabase/migrations/` |
| **Mini admin** con **usuario y contraseña propios** (usuario `admin`, separado de las cuentas de la app; la contraseña la tiene el dueño, cifrada en `admin_panel`; 5 fallos = 15 min bloqueado; sesión de 30 días): contadores (en prueba, pagando, vencidos, plata por mes, fundadores x/100, lista de espera), filtros y buscador, botones «Pagó: +30 días», «+7 días de prueba», «Bloquear/Desbloquear» (piden confirmación y quedan anotados en `subscription_events`), lista de espera con WhatsApp y CSV. Para cualquier otro, /admin no existe | `/admin`, `lib/admin.ts`, `lib/admin-servidor.ts`, `scripts/e2e-admin.cjs` |
| **Legal** (Ley 24.240, Res. 424/2020 y 316/2018, Ley 25.326): términos y privacidad vigentes; casilla obligatoria al registrarse (queda guardada la versión aceptada); **Botón de arrepentimiento** (10 días, sin entrar a la cuenta, da n.º de trámite) en la portada y el pie; **Darme de baja** con un botón; **Borrar mi cuenta y todos mis datos** en Ajustes (escribir BORRAR); pestaña **Trámites** en el admin con aviso de pendientes y «Marcar atendido» | `/terminos`, `/privacidad`, `/arrepentimiento`, `/baja`, `/cuenta-borrada`, `lib/legal.ts`, `app/acciones-legales.ts` |
| Instalable en el celular (PWA) y pantalla sin conexión | `manifest.ts`, `/offline` |
| Pruebas: unitarias (`npm test`), base (`npm run test:db`), recorrido real en Chrome Android y Safari iPhone (Actions, todas las noches) | `tests/`, `scripts/e2e-*.cjs` |

## Lo que falta

0. Los scripts de grabación de videos (`scripts/grabar-v8*.cjs`) esperan el cierre viejo («Esto es lo que entendí» + «Guardar cierre»): si se vuelven a usar, adaptarlos al flujo nuevo.

1. **Fase 5 · cobro automático con Mercado Pago: código hecho y base aplicada (10/12), en pausa por decisión del dueño (10/12: por ahora cobro manual con los links + «Pagó: +30 días» en el admin; el corte al vencer ya es automático)**. falta que el dueño cargue en Cloudflare `MP_ACCESS_TOKEN` y `MP_WEBHOOK_SECRET` y configure el webhook en Mercado Pago. Hasta entonces `/suscribirme` muestra los links de pago de siempre.
   Cómo funciona: `/suscribirme` crea una suscripción mensual (preapproval sin plan, `external_reference` = id de la cuenta; en prueba arranca al terminar la prueba) y manda a Mercado Pago. El aviso llega a `/api/mercadopago` (firma `x-signature` validada, se consulta el dato real a la API) y la base suma 30 días sola (`cobro_pago`, idempotente). Rechazado → "Atrasado" (3 días de gracia). Baja o borrar cuenta → se cancela también en Mercado Pago. El servidor escribe en la base con `ENCLARO_COBRO_CLAVE` (secreto en Cloudflare, hash en `cobro_config`), sin la clave secreta de Supabase. Código: `lib/mercadopago.ts`, `lib/mp-firma.ts`, `app/api/mercadopago/route.ts`, `app/suscribirme/`, migración `20261210000000_cobro_mercadopago.sql`, pruebas `tests/mercadopago.test.ts` y `supabase/tests/07-cobro.test.sql`.
2. **Fase 6 · resto del admin:** registros y pagos por video, churn y LTV (el mini admin ya está).
3. **Legal, del dueño:** CUIT y nombre/razón social del titular (`lib/legal.ts` o `NEXT_PUBLIC_CUIT`), inscribir la base en el Registro de la AAIP (Ley 25.326 art. 21, gratis, por TAD) y una revisión de abogado. La baja **no corta el cobro de Mercado Pago sola**: al ver el trámite en el admin, cancelar el cobro a mano.
4. Mails (bienvenida, aviso de fin de prueba, recibos): en pausa, el dueño no quiere mails por ahora.

## Cómo se habilita a alguien que pagó (mientras no haya cobro automático)

1. La persona paga con el link de Mercado Pago de `/suscribirme` y te pasa el **mail con el que se registró**.
2. Entrá a https://en-claro.mindglitch777.workers.dev/admin con usuario `admin` y tu contraseña del admin, buscá el mail y tocá **«Pagó: +30 días»**.
   Si paga antes de vencer, los 30 días se suman al final y no pierde días. El plan y el precio no se tocan.
3. La persona recarga la app y ya tiene acceso.

Si el admin no anda, el mismo cambio por SQL (pedíselo al chat de Claude con el conector de Supabase):

```sql
select public.admin_accion(u.id, 'pagado', 'pagó por link') from auth.users u where lower(u.email) = lower('mail@ejemplo.com');
```

## Publicación

- Cada push que toca `app/` en la rama `ccr-a2a72fb7-oo68gx` publica solo con `.github/workflows/cloudflare.yml` (secreto `CLOUDFLARE_API_TOKEN` en GitHub). También a mano: Actions → «Publicar app» → Run workflow.
- Configuración: `app/wrangler.jsonc`, `app/open-next.config.ts`; valores públicos en `app/.env.production`. Probar local: `npm run cf:preview`.

## Variables (antes en Netlify)

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (solo servidor), `NEXT_PUBLIC_LINK_PAGO_FUNDADOR` ($12.900),
`NEXT_PUBLIC_LINK_PAGO` ($19.900), `NEXT_PUBLIC_WHATSAPP`, `APP_URL`, `HOST_CANONICO`. Nunca `ENCLARO_MODO_PRUEBA` en producción.

## Cambios de base de datos

- Aplicados: todo lo que está en `supabase/migrations/` (último: `20261210000000_cobro_mercadopago.sql`).
- **Pendientes de aplicar:** ninguno (admin, panel, legal y lista de espera el 9/12; cobro de Mercado Pago el 10/12).
- Cambiar la contraseña del admin (con el conector de Supabase): `update public.admin_panel set clave_hash = extensions.crypt('NUEVA', extensions.gen_salt('bf', 10)), fallos = 0, bloqueado_hasta = null where usuario = 'admin'; delete from public.admin_sesiones;`
- Para sumar otro admin: `insert into public.admins (user_id) select id from auth.users where email = 'mail@ejemplo.com';`
- Los cambios nuevos se prueban con `npm run test:db` y se aplican con el conector de Supabase (proyecto `en-claro`).

## Reglas de trabajo

- Esta parte del repo es solo la app (`app/`). Los videos (`videos/`) los maneja otra sesión: no se tocan.
- Rama de trabajo de la app: `ccr-a2a72fb7-oo68gx`.
