import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { TITULO, TEXTO } from "../../marca";
import { Ruben, Tito, Nora, O } from "./personajes";

loadFont({ family: "Permanent Marker", url: staticFile("fuentes/PermanentMarker.woff2"), format: "woff2" }).catch(() => {});

// Lámina de personajes de "Los 3 kiosqueros" (para aprobar antes de animar). 1080 × 1920, un solo cuadro.
const COLS = [
  {
    letra: "A", nombre: "RUBÉN", apodo: "el Buenazo", color: "#D63A2F", fondo: "#FFE1DC",
    tic: "Le fía a todo el barrio.", frase: "«¡Dale, anotámelo!»",
    gags: ["El cuaderno crece hasta tapar el kiosco", "Lo aplasta como una tapa de libro", "Llora a chorros (literal)"],
  },
  {
    letra: "B", nombre: "TITO", apodo: "el Compulsivo", color: "#2F6FD6", fondo: "#DCE8FF",
    tic: "Le compra todo lo que le ofrece el preventista.", frase: "«¡Mandame diez más!»",
    gags: ["Torre de cajas que se balancea", "El camión lo entierra en ofertas", "Queda chato como calcomanía"],
  },
  {
    letra: "C", nombre: "NORA", apodo: "la «Tacaña»", color: "#2E7D55", fondo: "#DDF3E6",
    tic: "Dicen que es tacaña. De noche le habla al celu.", frase: "«¿Y cuánto me quedó?»",
    gags: ["Visión nocturna: ¿qué hace a esa hora?", "Le habla al celu y sabe su número", "Lluvia de monedas: gana ella"],
  },
];

const T = (s: React.CSSProperties) => ({ position: "absolute" as const, ...s });

export const LaminaTresKiosqueros: React.FC = () => {
  const cuerpos = [
    <Ruben key="a" expr="feliz" t={0.3} style={{ width: 330 }} />,
    <Tito key="b" expr="manija" t={0.3} style={{ width: 330 }} />,
    <Nora key="c" expr="sospecha" t={0.3} style={{ width: 330 }} />,
  ];
  const caras = [
    [<Ruben key="1" expr="llora" t={0.2} busto style={{ width: 160 }} />, <Ruben key="2" expr="shock" busto style={{ width: 160 }} />],
    [<Tito key="1" expr="panico" t={0.2} busto style={{ width: 160 }} />, <Tito key="2" expr="aplastado" t={0.4} busto style={{ width: 160 }} />],
    [<Nora key="1" expr="calma" busto style={{ width: 160 }} />, <Nora key="2" expr="gana" t={0.3} busto style={{ width: 160 }} />],
  ];
  const nombresCaras = [["llora", "shock"], ["pánico", "aplastado"], ["tranqui", "¡ganó!"]];
  return (
    <AbsoluteFill style={{ background: "#FFF4DC", fontFamily: TEXTO, color: O }}>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.08 }}>
        {Array.from({ length: 60 }, (_, i) => <line key={i} x1={0} y1={i * 36} x2={1080} y2={i * 36} stroke="#1E4E8C" strokeWidth={2} />)}
      </svg>
      <div style={T({ left: 0, right: 0, top: 44, textAlign: "center", font: `800 96px ${TITULO}`, letterSpacing: -2 })}>LOS 3 KIOSQUEROS</div>
      <div style={T({ left: 0, right: 0, top: 156, textAlign: "center", font: `600 34px ${TEXTO}`, opacity: 0.7 })}>
        Lámina de personajes · para aprobar
      </div>
      {COLS.map((c, i) => {
        const x = i * 360;
        return (
          <React.Fragment key={c.letra}>
            <div style={T({ left: x + 20, top: 230, width: 320, height: 640, borderRadius: 36, background: c.fondo, border: `5px solid ${O}` })} />
            <div style={T({ left: x + 36, top: 246, width: 70, height: 70, borderRadius: 35, background: c.color, border: `5px solid ${O}`, color: "#fff", font: `800 44px/60px ${TITULO}`, textAlign: "center" })}>
              {c.letra}
            </div>
            <div style={T({ left: x + 15, top: 270 })}>{cuerpos[i]}</div>
            <div style={T({ left: x + 20, width: 320, top: 890, textAlign: "center", font: `800 46px ${TITULO}`, color: c.color })}>{c.nombre}</div>
            <div style={T({ left: x + 20, width: 320, top: 948, textAlign: "center", font: `700 30px ${TEXTO}` })}>{c.apodo}</div>
            <div style={T({ left: x + 30, width: 300, top: 996, textAlign: "center", font: `500 24px/32px ${TEXTO}`, opacity: 0.85 })}>{c.tic}</div>
            <div style={T({ left: x + 30, width: 300, top: 1072, textAlign: "center", font: `23px "Permanent Marker", cursive`, whiteSpace: "nowrap", color: c.color })}>{c.frase}</div>
            {caras[i].map((cara, j) => (
              <React.Fragment key={j}>
                <div style={T({ left: x + 16 + j * 168, top: 1160, width: 160, height: 172, borderRadius: 24, background: c.fondo, border: `4px solid ${O}`, overflow: "hidden" })}>
                  <div style={T({ left: -2, top: -2 })}>{cara}</div>
                </div>
                <div style={T({ left: x + 16 + j * 168, width: 160, top: 1340, textAlign: "center", font: `700 22px ${TEXTO}` })}>{nombresCaras[i][j]}</div>
              </React.Fragment>
            ))}
            <div style={T({ left: x + 24, width: 312, top: 1420 })}>
              {c.gags.map((g, k) => (
                <div key={k} style={{ position: "relative", display: "flex", gap: 10, marginBottom: 14, font: `600 24px/30px ${TEXTO}` }}>
                  <span style={{ position: "relative", color: c.color, fontWeight: 900 }}>▸</span>
                  <span style={{ position: "relative" }}>{g}</span>
                </div>
              ))}
            </div>
          </React.Fragment>
        );
      })}
      <div style={T({ left: 0, right: 0, top: 1122, textAlign: "center", font: `800 26px ${TITULO}`, letterSpacing: 4, opacity: 0.55 })}>CARAS EXAGERADAS</div>
      <div style={T({ left: 0, right: 0, top: 1384, textAlign: "center", font: `800 26px ${TITULO}`, letterSpacing: 4, opacity: 0.55 })}>LO QUE LES PASA EN EL VIDEO</div>
      <div style={T({ left: 60, right: 60, top: 1700, padding: "26px 30px", borderRadius: 28, background: O, color: "#FFF4DC", font: `600 28px/38px ${TEXTO}`, textAlign: "center" })}>
        Final: todos creían que Nora era tacaña.
        <br />
        <span style={{ color: "#FFC93C", fontWeight: 800 }}>Era la única que sabía cuánto ganaba.</span>
      </div>
    </AbsoluteFill>
  );
};
