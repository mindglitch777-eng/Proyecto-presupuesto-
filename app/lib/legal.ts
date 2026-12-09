// Datos del titular del servicio y de los textos legales. Si cambia algo, se cambia acá y se sube la fecha de vigencia.
export const LEGAL = {
  marca: "En Claro",
  titular: "Dale Web", // nombre o razón social de quien presta el servicio
  cuit: process.env.NEXT_PUBLIC_CUIT ?? "", // se muestra solo si está cargado
  domicilio: "Santo Tomé, Corrientes, Argentina",
  vigencia: "9 de diciembre de 2026",
  version: "2026-12-09",
  sitio: "https://en-claro.mindglitch777.workers.dev",
  precio: 19900,
  precioFundador: 12900,
  diasPrueba: 7,
};

export const whatsappLegal = () => (process.env.NEXT_PUBLIC_WHATSAPP ?? "").replace(/\D/g, "");
