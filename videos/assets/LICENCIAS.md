# Biblioteca visual de En Claro — fuentes y licencias

Todo lo de esta carpeta se puede usar en videos comerciales sin pagar. **Nada es CC BY-SA ni tiene marcas de terceros.**
Si sumás algo nuevo, anotalo acá con su fuente y licencia antes de usarlo.

## Ilustraciones SVG — `svg/` (42 íconos)

| Archivos | Fuente | Licencia |
|---|---|---|
| `money`, `coins`, `cash-register`, `receipt`, `calendar-dots`, `notebook`, `calculator`, `device-mobile`, `storefront`, `user`, `person`, `shopping-cart`, `basket`, `arrow-fat-up`, `arrow-fat-down`, `chart-bar`, `chart-line-up`, `chart-line-down`, `trend-up`, `trend-down`, `lock`, `lock-open`, `clock`, `hourglass-medium`, `warning`, `check-circle`, `seal-check`, `x-circle`, `wallet`, `hand-coins`, `piggy-bank`, `scales`, `funnel`, `microphone`, `bell-ringing`, `tag`, `package`, `truck`, `percent`, `currency-dollar`, `barcode` (estilo *duotone*) | Phosphor Icons (`@phosphor-icons/core`, npm), https://phosphoricons.com | MIT (`svg/LICENSE-phosphor.txt`) |

En código: `videos/src/v10/iconos-ph.ts` (lo genera `node scripts/iconos-a-ts.cjs`) y el componente `<Icono nombre="coins" color=… />` de `src/v10/ilustra.tsx`.

## Animaciones Lottie — `lottie/` (32 animaciones)

| Archivos | Fuente | Licencia |
|---|---|---|
| `alertCircle`, `alertTriangle`, `checkmark`, `checkCircle`, `arrowDown`, `arrowUp`, `trendingUp`, `trendingDown`, `lock`, `calendar`, `clock`, `dollarSign`, `creditCard`, `shoppingCart`, `shoppingBag`, `smartphone`, `microphone`, `barChart`, `pieChart`, `notification`, `percent`, `tag`, `truck`, `package`, `user`, `userCheck`, `loading`, `star`, `thumbUp`, `gift`, `activity`, `bookOpen` | useAnimations (`react-useanimations` 3.1.1, npm), https://useanimations.com — se sacó el `animationData` de cada `lib/*.js` | MIT (`lottie/LICENSE-useanimations.txt`) |

Son de trazo: se tiñen con el color de la marca con `<LottieTenida data={…} color={COLOR.ambar} />` (`src/v10/ilustra.tsx`).

## Ilustraciones propias (hechas en código para En Claro)

No encontré Lotties gratis con licencia comercial de kiosco, kiosquero ni cliente, así que se dibujaron en SVG animable,
en `src/v10/ilustra.tsx`. Son nuestras, sin licencia de terceros:
`Calle` (cuadra de noche), `KioscoNoche` (toldo, cartel, persiana, mostrador), `Kiosquero`, `Vecino` (con bolsa),
`Caja` (registradora que imprime), `Ticket`, `Billete` (genérico, sin diseño de billete real), `Pila`, `Yogur` (vencido),
`Balanza`, `Embudo`, `Logo`.

## 3D

- `videos/blender/torre_monedas.py`: torre de monedas hecha solo con código (Blender 5 + EEVEE, sin modelos de terceros). Clip en `public/tomas/v1001/torre.webm`.

## Tipografía y paleta fijas (`src/marca.ts`)

- **Títulos y números:** Plus Jakarta Sans ExtraBold 800 (`public/fuentes/PlusJakartaSans.woff2`, SIL Open Font License 1.1).
- **Textos chicos:** Inter (`@remotion/google-fonts`, SIL OFL 1.1).
- **Colores** (`COLOR`): noche `#0B1622` · noche2 `#13263A` · verde `#0E3B2A` · hoja `#16794A` · ámbar `#F5A524` (el único color "héroe": número
  importante y botones) · papel `#F7F8F5` · tinta `#0F1F17` · rojo `#E5383B` (solo pérdidas) · billete `#7FC79A`.
- **Movimiento** (`CURVA`, `RESORTE`): entra rápido y frena (`entra`), sale más rápido de lo que entra (`sale`), latigazo para cambios de toma.
  Nada lineal.
