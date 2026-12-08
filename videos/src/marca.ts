import { loadFont } from "@remotion/fonts";
import { Easing, staticFile } from "remotion";

// Tema fijo de En Claro para todos los videos desde el V10 (FORMULA-VIRAL.md): una sola fuente de colores, tipografía,
// curvas y resortes. Nunca escribir un color ni una curva suelta en una escena: se toman de acá.
// Paleta = la de la app (app/app/globals.css) + un azul noche para las escenas de calle.

export const COLOR = {
  noche: "#0B1622", // fondo base (calle de noche)
  noche2: "#13263A",
  verde: "#0E3B2A", // marca
  hoja: "#16794A", // ganancia, lo bueno
  menta: "#E8F3EC",
  ambar: "#F5A524", // color héroe: la plata (máximo un elemento por cuadro)
  ambarOscuro: "#B26B00",
  crema: "#FFF4DC",
  papel: "#F7F8F5",
  tinta: "#0F1F17",
  rojo: "#E5383B", // lo que se pierde
  gris: "#8A968F",
  billete: "#7FC79A",
  billeteOscuro: "#2F7A4F",
};

// Tipografía fija: Plus Jakarta Sans (títulos, la misma de la app) + Inter (texto). Las dos SIL OFL, en public/fuentes.
const cargar = (family: string, file: string, weight: string) =>
  loadFont({ family, url: staticFile(`fuentes/${file}`), weight, format: "woff2" }).catch((e) => console.error("[fuente]", family, e));
cargar("Plus Jakarta Sans", "PlusJakartaSans.woff2", "500 800");
cargar("Inter", "Inter.woff2", "100 900");
export const TITULO = `"Plus Jakarta Sans", "Inter", system-ui, sans-serif`;
export const TEXTO = `"Inter", system-ui, sans-serif`;

// Curvas: nada lineal. Entrada = sale rápido y frena; salida = más rápida; latigazo = arranca y frena fuerte.
export const CURVA = {
  entra: Easing.bezier(0.16, 1, 0.3, 1),
  sale: Easing.bezier(0.7, 0, 0.84, 0),
  suave: Easing.bezier(0.45, 0, 0.55, 1),
  latigazo: Easing.bezier(0.85, 0, 0.15, 1),
};
// Resortes (config de spring de Remotion).
export const RESORTE = {
  golpe: { damping: 11, stiffness: 180, mass: 0.7 }, // números que caen con rebote
  suave: { damping: 20, stiffness: 120 },
  pesado: { damping: 16, stiffness: 90, mass: 1.4 },
};

// Tiempos (segundos): una toma cada 1,5 a 2,5 s; entradas 0,5 s, salidas 0,3 s; el dato clave se sostiene 1 s.
export const TIEMPO = { toma: 2, entra: 0.5, sale: 0.3, sostener: 1 };

export const pesos = (n: number) => "$" + Math.round(n).toLocaleString("es-AR");
