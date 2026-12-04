# Fábrica TikTok (TT) · cómo sale un video nuevo rápido (desde 24/11/2026)

Decisiones del dueño: **todo 2D** (el 3D tarda mucho), **historia o humor primero, la app 2–3 s al final**, sin "(ejemplo)" en pantalla,
precio solo en el comentario fijado. Lo que funciona en el nicho: **POV de humor** (TT-03) y **misterio con giro** (TT-02).

## Las dos plantillas (copiar y cambiar, no empezar de cero)
| Plantilla | Archivo | Voz | Cuándo |
|---|---|---|---|
| **POV de humor** | `src/tt/PovFiado.tsx` | 2 personajes, frases cortas (`guiones/dialogos/<id>.json`, `scripts/voces_dialogo.py`) | situaciones del mostrador: fiado, regateo, "¿tenés cambio?", el que toca todo |
| **Misterio / caso** | `src/tt/DondeEstaLaPlata.tsx` | narrador Orus en una toma (`guiones/<id>.json`, `scripts/voz_gemini.py`) | "¿dónde está la plata?", sospechosos, revelación |

Piezas listas en `PovFiado.tsx`: `Kiosco` (fondo detrás del mostrador), `Mostrador` (con tus manos y grieta), `Cliente` (caras: canchero,
sonrisa, puchero), `Globo` (se escribe letra por letra), `GloboVos` (lo que contestás vos), `Paciencia` + `Danio` + `Impacto` (barra tipo
videojuego), `Cuaderno`, `App` (pantalla real). En `DondeEstaLaPlata.tsx`: `Cajon`, `Mano` (con anillo), `Polaroid`, `Hilo`, `Sello`, `Espejo`, `Polvo`.

## Pasos para un episodio nuevo (una sola corrida de GitHub)
1. Copiar la plantilla a `src/tt/<Nombre>.tsx` y cambiar solo: textos, tiempos `K`, utilería de cada momento.
2. Voces: POV → `guiones/dialogos/<id>.json` (una toma por personaje, cuida la cuota de ~10 voces/día). Caso → `guiones/<id>.json`.
3. Registrar la composición en `src/Root.tsx` y ponerla sola en `VIDEOS` de `.github/workflows/videos.yml`.
4. Revisar acá con `npx tsc --noEmit` + 6–10 imágenes (`npx remotion still … --scale=0.4`) **antes** de subir: cada corrida de GitHub que
   se ahorra son ~4 min.
5. Un solo push. El MP4 queda en `videos/salida/` y se manda por el chat.

## Por qué tarda lo que tarda (y qué se recortó el 24/11)
- Las máquinas ya **no bajan `videos/salida/`** (1,1 GB de MP4 viejos) ni el historial: checkout parcial.
- **Si no cambió ningún guion de voz, no se instala nada de voz** (ffmpeg + whisper ≈ 2 min) y se usan las voces del repo.
- Queda: voz (≈ 20 s sin cambios / ≈ 2 min con voces nuevas) → 10 partes en paralelo (≈ 1,5–2 min) → unir (≈ 40 s).
- Los ajustes chicos (tiempos, colores, textos) no regeneran voces: la voz se pide solo cuando cambia su texto.
- Cuota de Gemini: 10 voces por día. Si se agota, `voces_dialogo.py` usa la voz de respaldo (Tomás, edge-tts) y al día siguiente, con
  cualquier render, vuelve a pedir la voz buena sola. Si la toma sale sin pausas, corta las frases por las palabras (whisper), sin gastar cuota.

## Decisiones del dueño (25/11/2026)
- **Voz más enérgica en todos los videos nuevos.** Narrador por defecto: Gemini **Fenrir** (o **Puck**), actuación "energía alta, ritmo de
  redes, sonrisa en la voz, remates con fuerza", siempre a velocidad natural (nunca acelerada). Charon (grave, gurú) solo si se pide.
- **Estilo visual por defecto: "explicado premium"** (`src/tt/MatandoExplicado.tsx`): papel crema + tinta azul, ilustración plana con sombras
  suaves, diagramas que explican el dolor (cascada, barras, margen), cámara que viaja entre paneles y barra de estado (loop abierto).
- **Los guiones salen de videos que ya pegaron**, no de cero: ver `referencia/VIRALES-A-RECREAR.md`. Se copia la estructura probada
  (gancho, ritmo, giro) y se cambia el ángulo a la plata del kiosco con la marca.

## Decisión del dueño (04/12/2026): hablar de GANAR, no de perder
- El mensaje principal es **resultado**: más plata, más ganancia, más ventas, cobrar lo que te deben. El dolor aparece solo como "cómo estás hoy" (pocos segundos) y el video se arma sobre lo que el kiosquero **gana**.
- Ganchos en positivo y con número: "ganá $1.000 más en cada yerba", "cobrá los $96.000 que te deben", "sabé tu ganancia en 20 segundos".
- Los resultados tienen que poder ser reales: salen de las cuentas de la demo de la app y, si dependen de cuánto vende, se dicen como condición ("si vendés 30 por mes: +$31.500"). Nada de "vas a ganar el doble" ni porcentajes inventados.
