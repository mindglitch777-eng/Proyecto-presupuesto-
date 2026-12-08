# Fórmula fija de En Claro (desde el V10-01, 08/12/2026)

Se **suma** a `SISTEMA-VIRAL.md` (esqueleto, ganchos, CTA y chequeo de 20 puntos siguen valiendo). Esto dice **cómo se ve** cada video.
Motivo: los V9 salieron como texto en pantalla y no sirven.

## 1. Cada escena es una imagen que explica

- Cada toma es **una metáfora visual, un diagrama o una ilustración animada**: el ticket en una balanza, el embudo del margen,
  la pila de billetes que se achica, la torre que crece.
- **El texto nunca va solo.** Máximo **6 palabras** por rótulo, siempre encima o al lado de una imagen que ya cuenta lo mismo.
  Máximo 2 textos a la vez (más el subtítulo).
- **Segundo 1:** se ve un kiosco o un kiosquero ilustrado **y** el número del gancho.

## 2. Ritmo y cámara

- Cambio de toma cada **1,5 a 2,5 s**, cada una con movimiento de cámara: zoom (empuje o golpe), paneo o latigazo.
  Desenfoque solo en los movimientos rápidos.
- Nada quieto: lo que no se mueve, respira (escala ±2%, flota, titila).
- **Un sonido por cada animación**, que entra 2 o 3 cuadros antes del golpe visual.

## 3. Antes de animar: la lista de tomas

Se escribe en `videos/guiones/<ID>-TOMAS.md`, una fila por toma, con lo que **se VE** (no lo que se dice):
toma · segundos · qué se ve · cámara · sonido · texto (≤ 6 palabras). Ejemplo: `guiones/V10-01-TOMAS.md`.
Abajo, las cuentas del video escritas completas (tienen que dar).

## 4. Piezas fijas (no reinventar)

- Tema: `src/marca.ts` (colores, tipografías, curvas, resortes). Ilustraciones: `src/v10/ilustra.tsx`. Íconos y Lotties: `assets/` (`LICENCIAS.md`).
- Cámara 2D por claves: `camara()` de `src/v10/V1001.tsx` (zoom, paneo, giro, velocidad para el desenfoque).
- Capas, de atrás para adelante: fondo con degradé → ilustración → texto → grado de color → grano → viñeta → destellos.
- App: siempre grabación real (`app/scripts/grabar-v8.cjs`, `<Freeze>` + `OffthreadVideo`, anclas con `aGrabacion`). Mostrar solo la pantalla
  que cuenta lo que dice la voz (saltear listas con datos que no son de la historia).
- Voz: Orus de Gemini, **una frase por toma** (`guiones/dialogos/<id>.json`, `"respaldo": false`), números con dígitos si Gemini falla.
  La línea de tiempo se arma con lo que dura cada frase (`v1001tiempos.ts`). Nunca acelerar.
- 3D con Blender solo en tomas puntuales: ~8,7 s por cuadro a media resolución en este entorno (3 s de clip ≈ 13 min). Se renderiza
  una vez, con fondo transparente, y se guarda como `.webm` en `public/tomas/<id>/`.
- Cierre: logo + "7 días gratis" + "$12.900 por mes para los primeros 100 socios · después $19.900 por mes" + "Link en la bio".

## 5. Chequeo antes de entregar (además de los 20 puntos)

Hoja de contacto con **8 cuadros** repartidos en el video (`salida/<ID>-hoja.png`) y revisar:

1. Ningún cuadro es solo texto.
2. No hay textos cortados por el borde ni tapados (zona segura: arriba de y 1420 de 1920 y 120 px libres a la derecha).
3. Las cuentas dan (y coinciden voz, pantalla y app).
4. No hay pantallas quietas (`ffmpeg freezedetect` sin congelados de más de 0,7 s).
5. Audio a −14 LUFS, H.264 yuv420p.
