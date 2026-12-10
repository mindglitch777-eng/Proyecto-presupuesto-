import React from "react";

// Los 3 kiosqueros (caricaturas 2D en SVG, sin marcas). Cada personaje se dibuja en un lienzo de 400 × 640
// y acepta una expresión. `busto` recorta la cara para los primeros planos. Pensados para animar después:
// `t` (segundos) mueve la respiración y los detalles; todo sale del tiempo, nada del cuadro anterior.

export const O = "#2A1C12"; // línea
const SW = 5;
const PIEL = "#F2B48C";
const PIEL_S = "#D98F68";

let uid = 0;
const useId = (p: string) => React.useMemo(() => `${p}${uid++}`, [p]);

// Volumen sencillo: la figura con una sombra en forma de medialuna abajo a la derecha.
const Bola: React.FC<{ cx: number; cy: number; rx: number; ry?: number; fill: string; sombra: string; luz?: boolean }> = ({
  cx, cy, rx, ry = rx, fill, sombra, luz = true,
}) => {
  const id = useId("bola");
  return (
    <g>
      <clipPath id={id}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={sombra} />
        <ellipse cx={cx - rx * 0.16} cy={cy - ry * 0.16} rx={rx * 1.02} ry={ry * 1.02} fill={fill} />
        {luz && <ellipse cx={cx - rx * 0.42} cy={cy - ry * 0.5} rx={rx * 0.22} ry={ry * 0.11} fill="#fff" opacity={0.45} transform={`rotate(-25 ${cx - rx * 0.42} ${cy - ry * 0.5})`} />}
      </g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={O} strokeWidth={SW} />
    </g>
  );
};

export const estrella = (cx: number, cy: number, R: number, r: number, n = 5, rot = 0) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = rot - Math.PI / 2 + (i * Math.PI) / n;
    const d = i % 2 ? r : R;
    return `${cx + Math.cos(a) * d},${cy + Math.sin(a) * d}`;
  }).join(" ");

type TipoOjo = "abierto" | "feliz" | "apretado" | "loco" | "x" | "espiral" | "entrecerrado" | "estrella";

const Ojo: React.FC<{ x: number; y: number; r?: number; tipo: TipoOjo; mx?: number; my?: number; lado?: 1 | -1; parpado?: string }> = ({
  x, y, r = 20, tipo, mx = 0, my = 0, lado = 1, parpado = PIEL,
}) => {
  if (tipo === "feliz")
    return <path d={`M${x - r} ${y + 5} Q${x} ${y - r * 1.2} ${x + r} ${y + 5}`} stroke={O} strokeWidth={7} fill="none" strokeLinecap="round" />;
  if (tipo === "apretado")
    return (
      <path d={`M${x - r * lado} ${y - r * 0.75} L${x + r * 0.7 * lado} ${y} L${x - r * lado} ${y + r * 0.75}`} stroke={O} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    );
  if (tipo === "x")
    return (
      <g stroke={O} strokeWidth={7} strokeLinecap="round">
        <line x1={x - r * 0.8} y1={y - r * 0.8} x2={x + r * 0.8} y2={y + r * 0.8} />
        <line x1={x + r * 0.8} y1={y - r * 0.8} x2={x - r * 0.8} y2={y + r * 0.8} />
      </g>
    );
  if (tipo === "espiral") {
    const pts = Array.from({ length: 40 }, (_, i) => {
      const a = i * 0.5;
      const d = (i / 40) * r;
      return `${x + Math.cos(a) * d},${y + Math.sin(a) * d}`;
    }).join(" L");
    return (
      <g>
        <ellipse cx={x} cy={y} rx={r} ry={r * 1.1} fill="#fff" stroke={O} strokeWidth={SW} />
        <path d={`M${pts}`} stroke={O} strokeWidth={3.5} fill="none" />
      </g>
    );
  }
  if (tipo === "estrella")
    return (
      <g>
        <polygon points={estrella(x, y, r * 1.25, r * 0.55)} fill="#FFC93C" stroke={O} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={x - r * 0.25} cy={y - r * 0.3} r={r * 0.18} fill="#fff" />
      </g>
    );
  const loco = tipo === "loco";
  const rx = loco ? r * 1.2 : r;
  const ry = loco ? r * 1.35 : r * 1.15;
  const rp = loco ? r * 0.28 : r * 0.48;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fff" stroke={O} strokeWidth={SW} />
      <circle cx={x + mx} cy={y + my} r={rp} fill={O} />
      <circle cx={x + mx - rp * 0.35} cy={y + my - rp * 0.4} r={rp * 0.32} fill="#fff" />
      {tipo === "entrecerrado" && (
        <path d={`M${x - rx - 3} ${y + 1} A${rx + 3} ${ry + 3} 0 0 1 ${x + rx + 3} ${y + 1} Z`} fill={parpado} stroke={O} strokeWidth={SW} strokeLinejoin="round" />
      )}
    </g>
  );
};

const Brazo: React.FC<{ d: string; manga: string; ancho?: number }> = ({ d, manga, ancho = 40 }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={O} strokeWidth={ancho + SW * 2} />
    <path d={d} stroke={manga} strokeWidth={ancho} />
  </g>
);

export const Gota: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <path
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
    d="M0 -16 Q11 0 9 7 Q6 15 0 15 Q-6 15 -9 7 Q-11 0 0 -16 Z"
    fill="#8FD8FF"
    stroke={O}
    strokeWidth={3}
  />
);

export const Caja: React.FC<{ x: number; y: number; rot?: number; txt?: string }> = ({ x, y, rot = 0, txt = "PROMO" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-48} y={-32} width={96} height={64} rx={4} fill="#C99457" stroke={O} strokeWidth={SW} />
    <rect x={-48} y={-32} width={96} height={14} fill="#B07C42" stroke={O} strokeWidth={3} />
    <rect x={-8} y={-32} width={16} height={64} fill="#E9CF9C" opacity={0.85} />
    <text x={0} y={16} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={15} fill="#5C3A12">{txt}</text>
  </g>
);

export type ExprA = "feliz" | "llora" | "shock";
export type ExprB = "manija" | "aplastado" | "panico";
export type ExprC = "sospecha" | "gana" | "calma";

type Props<E> = { expr: E; t?: number; busto?: boolean; style?: React.CSSProperties };

const Lienzo: React.FC<{ vb: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ vb, style, children }) => (
  <svg viewBox={vb} style={{ overflow: "visible", ...style }} strokeLinejoin="round">
    {children}
  </svg>
);

// ─────────────────────────── A · RUBÉN, "EL BUENAZO" ───────────────────────────
// Gordito, pelado, bigotazo, delantal rojo. Le fía a todo el barrio: el cuaderno de fiados le llega al piso.
export const Ruben: React.FC<Props<ExprA>> = ({ expr, t = 0, busto, style }) => {
  const resp = 1 + Math.sin(t * 2.4) * 0.012;
  const ojo: TipoOjo = expr === "feliz" ? "feliz" : expr === "llora" ? "apretado" : "loco";
  return (
    <Lienzo vb={busto ? "60 40 280 300" : "0 0 400 640"} style={style}>
      <ellipse cx={200} cy={624} rx={150} ry={14} fill="rgba(0,0,0,.18)" />
      {/* cuaderno de fiados que se despliega hasta el piso */}
      {Array.from({ length: 6 }, (_, i) => {
        const y = 462 + i * 27;
        const x = 34 - i * 4 + (i % 2) * 12;
        const sk = i % 2 ? -10 : 10;
        return (
          <g key={i} transform={`translate(${x} ${y}) skewX(${sk})`}>
            <rect x={0} y={0} width={104} height={27} fill="#FBF8EE" stroke={O} strokeWidth={3.5} />
            <line x1={8} y1={9} x2={96} y2={9} stroke="#9EC3E6" strokeWidth={2} />
            <line x1={8} y1={18} x2={96} y2={18} stroke="#9EC3E6" strokeWidth={2} />
            <text x={10} y={16} fontFamily="'Permanent Marker', cursive" fontSize={11} fontWeight={400} fill="#C62828" transform="rotate(-3)">
              {["FIADO $", "Tano…", "Marta $", "el de la moto", "FIADO", "la vecina"][i]}
            </text>
          </g>
        );
      })}
      {/* piernas y zapatos */}
      <rect x={140} y={505} width={54} height={100} rx={12} fill="#5B4636" stroke={O} strokeWidth={SW} />
      <rect x={206} y={505} width={54} height={100} rx={12} fill="#5B4636" stroke={O} strokeWidth={SW} />
      <path d="M118 618 Q118 590 160 590 Q198 590 199 618 Z" fill="#3A2A20" stroke={O} strokeWidth={SW} />
      <path d="M201 618 Q202 590 240 590 Q282 590 282 618 Z" fill="#3A2A20" stroke={O} strokeWidth={SW} />
      {/* panza */}
      <g transform={`translate(200 420) scale(${resp}) translate(-200 -420)`}>
        <Bola cx={200} cy={420} rx={140} ry={128} fill="#F4F1EA" sombra="#D9D3C6" luz={false} />
        <path d="M128 330 Q200 316 272 330 L294 522 Q200 562 106 522 Z" fill="#D63A2F" stroke={O} strokeWidth={SW} />
        <path d="M252 334 L272 330 L294 522 Q276 532 262 536 Z" fill="#AE2A22" />
        <path d="M150 334 L138 300 M250 334 L262 300" stroke={O} strokeWidth={SW} />
        <rect x={178} y={416} width={8} height={30} rx={2} fill="#FFC93C" stroke={O} strokeWidth={2.5} transform="rotate(-8 182 431)" />
        <rect x={196} y={420} width={8} height={28} rx={2} fill="#4BA3E3" stroke={O} strokeWidth={2.5} transform="rotate(6 200 434)" />
        <rect x={164} y={440} width={72} height={50} rx={8} fill="#AE2A22" stroke={O} strokeWidth={SW} />
      </g>
      {/* brazo izquierdo con el cuaderno */}
      <Brazo d="M128 350 Q72 380 96 440" manga={PIEL} ancho={34} />
      <circle cx={114} cy={350} r={32} fill="#F4F1EA" stroke={O} strokeWidth={SW} />
      <g transform="rotate(-8 80 430)">
        <rect x={24} y={392} width={116} height={76} rx={4} fill="#1F1F1F" stroke={O} strokeWidth={SW} />
        <rect x={30} y={398} width={104} height={64} rx={2} fill="#FBF8EE" stroke={O} strokeWidth={3} />
        <line x1={82} y1={398} x2={82} y2={462} stroke={O} strokeWidth={3} />
        <text x={40} y={425} fontFamily="'Permanent Marker', cursive" fontSize={16} fontWeight={700} fill="#C62828">FIADO</text>
        <text x={88} y={440} fontFamily="'Permanent Marker', cursive" fontSize={14} fontWeight={700} fill="#1E4E8C">y esto</text>
      </g>
      <Bola cx={104} cy={444} rx={22} fill={PIEL} sombra={PIEL_S} luz={false} />
      {/* brazo derecho: pulgar arriba, "¡dale, anotámelo!" */}
      <Brazo d="M292 352 Q340 330 346 268" manga={PIEL} ancho={34} />
      <circle cx={288} cy={352} r={32} fill="#F4F1EA" stroke={O} strokeWidth={SW} />
      <rect x={336} y={206} width={20} height={42} rx={10} fill={PIEL} stroke={O} strokeWidth={SW} transform={`rotate(${Math.sin(t * 6) * 6} 346 248)`} />
      <Bola cx={346} cy={256} rx={28} ry={25} fill={PIEL} sombra={PIEL_S} luz={false} />
      {/* cabeza */}
      <g transform={`translate(0 ${Math.sin(t * 2.4) * 2})`}>
        <ellipse cx={86} cy={200} rx={22} ry={30} fill={PIEL} stroke={O} strokeWidth={SW} />
        <ellipse cx={314} cy={200} rx={22} ry={30} fill={PIEL} stroke={O} strokeWidth={SW} />
        <rect x={286} y={96} width={12} height={92} rx={3} fill="#FFC93C" stroke={O} strokeWidth={3.5} transform="rotate(38 292 142)" />
        <Bola cx={200} cy={190} rx={118} fill={PIEL} sombra={PIEL_S} />
        <path d="M86 168 Q90 120 116 112 Q104 150 112 214 Q92 206 86 168 Z" fill="#A49C94" stroke={O} strokeWidth={SW} />
        <path d="M314 168 Q310 120 284 112 Q296 150 288 214 Q308 206 314 168 Z" fill="#A49C94" stroke={O} strokeWidth={SW} />
        {/* cejas */}
        {expr === "feliz" && (
          <g stroke="#6E655D" strokeWidth={13} strokeLinecap="round" fill="none">
            <path d="M128 140 Q158 118 190 136" />
            <path d="M210 136 Q242 118 272 140" />
          </g>
        )}
        {expr === "llora" && (
          <g stroke="#6E655D" strokeWidth={13} strokeLinecap="round" fill="none">
            <path d="M128 160 L190 132" />
            <path d="M210 132 L272 160" />
          </g>
        )}
        {expr === "shock" && (
          <g stroke="#6E655D" strokeWidth={13} strokeLinecap="round" fill="none">
            <path d="M126 112 Q158 92 190 110" />
            <path d="M210 110 Q242 92 274 112" />
          </g>
        )}
        <Ojo x={160} y={178} r={expr === "shock" ? 22 : 20} tipo={ojo} lado={1} />
        <Ojo x={240} y={178} r={expr === "shock" ? 22 : 20} tipo={ojo} lado={-1} />
        <ellipse cx={124} cy={228} rx={24} ry={15} fill="#F07F7F" opacity={0.65} />
        <ellipse cx={276} cy={228} rx={24} ry={15} fill="#F07F7F" opacity={0.65} />
        {/* boca */}
        {expr === "feliz" && (
          <g>
            <path d="M152 262 Q200 336 248 262 Z" fill="#6E1A1A" stroke={O} strokeWidth={SW} />
            <path d="M160 264 L240 264 L234 280 L166 280 Z" fill="#fff" />
            <ellipse cx={200} cy={289} rx={18} ry={7} fill="#E0606A" />
          </g>
        )}
        {expr === "llora" && (
          <path d="M146 292 Q162 268 178 290 Q200 266 222 290 Q238 268 254 292 Q254 330 200 334 Q146 330 146 292 Z" fill="#6E1A1A" stroke={O} strokeWidth={SW} />
        )}
        {expr === "shock" && <ellipse cx={200} cy={300} rx={24} ry={34} fill="#6E1A1A" stroke={O} strokeWidth={SW} />}
        <Bola cx={200} cy={218} rx={30} ry={26} fill="#E99B74" sombra="#C97A55" />
        <path d="M200 240 Q170 226 138 246 Q122 266 150 266 Q180 266 200 252 Q220 266 250 266 Q278 266 262 246 Q230 226 200 240 Z" fill="#8C847C" stroke={O} strokeWidth={SW} />
        {expr === "llora" && (
          <g opacity={0.9}>
            <path d={`M148 196 Q${136 + Math.sin(t * 9) * 6} 260 ${128 + Math.sin(t * 7) * 8} 340`} stroke="#6EC6FF" strokeWidth={16} fill="none" strokeLinecap="round" />
            <path d={`M252 196 Q${264 - Math.sin(t * 9) * 6} 260 ${272 - Math.sin(t * 7) * 8} 340`} stroke="#6EC6FF" strokeWidth={16} fill="none" strokeLinecap="round" />
            <Gota x={118} y={354} s={1.2} />
            <Gota x={286} y={354} s={1.2} />
          </g>
        )}
        {expr === "shock" && (
          <g>
            <Gota x={86} y={120} rot={-20} />
            <Gota x={318} y={116} rot={20} />
          </g>
        )}
      </g>
    </Lienzo>
  );
};

// ─────────────────────────── B · TITO, "EL COMPULSIVO" ───────────────────────────
// Flaco, largo, pelo parado, ojos de no dormir. Le compra todo al preventista: la torre de cajas se le viene encima.
export const Tito: React.FC<Props<ExprB> & { atado?: boolean; barba?: number; cajas?: boolean }> = ({ expr, t = 0, busto, style, atado = false, barba = 0, cajas = true }) => {
  const aplast = expr === "aplastado";
  const tiemb = expr === "panico" ? Math.sin(t * 60) * 2 : 0;
  return (
    <Lienzo vb={busto ? "80 0 240 290" : "0 0 400 640"} style={style}>
      <ellipse cx={210} cy={626} rx={140} ry={13} fill="rgba(0,0,0,.18)" />
      {/* torre de cajas que se balancea */}
      {!atado && cajas && <g transform={`rotate(${Math.sin(t * 2) * 2.5} 330 600)`}>
        <Caja x={332} y={576} />
        <Caja x={338} y={512} rot={4} txt="OFERTA" />
        <Caja x={328} y={448} rot={-5} txt="x 48" />
        <Caja x={344} y={384} rot={7} />
        <Caja x={332} y={322} rot={-9} txt="LLEVÁ 3" />
      </g>}
      {/* piernas largas */}
      <rect x={164} y={430} width={32} height={182} rx={12} fill="#3B4A6B" stroke={O} strokeWidth={SW} />
      <rect x={206} y={430} width={32} height={182} rx={12} fill="#3B4A6B" stroke={O} strokeWidth={SW} />
      <path d="M134 626 Q134 600 172 600 Q200 600 200 626 Z" fill="#F7F7F7" stroke={O} strokeWidth={SW} />
      <path d="M202 626 Q202 600 234 600 Q272 600 272 626 Z" fill="#F7F7F7" stroke={O} strokeWidth={SW} />
      {/* torso */}
      <path d="M148 300 Q200 284 252 300 L264 452 Q200 468 136 452 Z" fill="#E7E3DA" stroke={O} strokeWidth={SW} />
      <path d="M156 318 Q200 306 244 318 L254 458 Q200 474 146 458 Z" fill="#2F6FD6" stroke={O} strokeWidth={SW} />
      <path d="M226 314 L244 318 L254 458 Q240 464 232 466 Z" fill="#2456A8" />
      <rect x={176} y={380} width={48} height={40} rx={6} fill="#2456A8" stroke={O} strokeWidth={SW} />
      <rect x={184} y={366} width={22} height={30} rx={3} fill="#555" stroke={O} strokeWidth={3} />
      {/* cuello con nuez */}
      <rect x={186} y={248} width={28} height={60} fill={PIEL} stroke={O} strokeWidth={SW} />
      <circle cx={202} cy={284} r={6} fill={PIEL_S} />
      {!atado && <>
      {/* brazo izquierdo: el celular en la oreja (el preventista del otro lado) */}
      <Brazo d="M160 314 Q92 336 106 216" manga="#E7E3DA" ancho={26} />
      <rect x={88} y={150} width={30} height={56} rx={7} fill="#232323" stroke={O} strokeWidth={SW} transform="rotate(-14 103 178)" />
      <Bola cx={110} cy={206} rx={19} fill={PIEL} sombra={PIEL_S} luz={false} />
      {/* brazo derecho arriba: "¡MANDAME DIEZ MÁS!" */}
      <Brazo d="M244 314 Q304 298 318 204" manga="#E7E3DA" ancho={26} />
      <g transform={`rotate(${Math.sin(t * 8) * 8} 320 190)`}>
        {[-26, -10, 6, 22].map((dx, i) => (
          <rect key={i} x={312 + dx * 0.9} y={138 + Math.abs(dx) * 0.4} width={13} height={36} rx={6.5} fill={PIEL} stroke={O} strokeWidth={4} transform={`rotate(${dx * 0.9} ${318 + dx} 180)`} />
        ))}
        <rect x={286} y={170} width={30} height={13} rx={6.5} fill={PIEL} stroke={O} strokeWidth={4} transform="rotate(-35 300 176)" />
        <Bola cx={320} cy={186} rx={24} ry={22} fill={PIEL} sombra={PIEL_S} luz={false} />
      </g>
      </>}
      {atado && (
        <g fill="none" strokeLinecap="round">
          {[330, 372, 414].map((y, i) => {
            const d = `M108 ${y + 6} Q150 ${y - 10 + Math.sin(t * 5 + i) * 6} 200 ${y} T292 ${y + 4}`;
            return <g key={i}><path d={d} stroke={O} strokeWidth={22} /><path d={d} stroke={["#3A3F55", "#C62828", "#4B5563"][i]} strokeWidth={13} /></g>;
          })}
        </g>
      )}
      {/* cabeza */}
      <g transform={`translate(${tiemb} 0) ${aplast ? "translate(0 60) scale(1 .72) translate(0 -60)" : ""}`}>
        <ellipse cx={116} cy={168} rx={16} ry={25} fill={PIEL} stroke={O} strokeWidth={SW} />
        <ellipse cx={284} cy={168} rx={16} ry={25} fill={PIEL} stroke={O} strokeWidth={SW} />
        <Bola cx={200} cy={160} rx={86} ry={102} fill={PIEL} sombra={PIEL_S} />
        <path
          d={`M112 140 L100 ${76 + Math.sin(t * 5) * 4} L134 104 L136 ${42 + Math.sin(t * 6) * 4} L168 90 L190 ${26 + Math.sin(t * 7) * 4} L210 84 L242 ${34 + Math.sin(t * 5.5) * 4} L252 96 L292 ${62 + Math.sin(t * 6.5) * 4} L290 142 Q200 96 112 140 Z`}
          fill="#1E1A1A"
          stroke={O}
          strokeWidth={SW}
        />
        {/* cejas */}
        <g stroke="#1E1A1A" strokeWidth={10} strokeLinecap="round" fill="none">
          {expr === "manija" && <><path d="M140 112 L192 122" /><path d="M208 122 L260 112" /></>}
          {expr === "panico" && <><path d="M140 104 L190 92" /><path d="M210 92 L260 104" /></>}
          {aplast && <><path d="M144 122 L190 116" /><path d="M210 116 L256 122" /></>}
        </g>
        <Ojo x={168} y={152} r={expr === "panico" ? 26 : 23} tipo={expr === "manija" || expr === "panico" ? "loco" : "espiral"} mx={2} />
        <Ojo x={232} y={152} r={expr === "panico" ? 26 : 23} tipo={expr === "manija" || expr === "panico" ? "loco" : "espiral"} mx={-2} />
        <path d="M144 188 Q168 200 192 188 M208 188 Q232 200 256 188" stroke="#A86A4E" strokeWidth={4} fill="none" />
        {expr === "manija" && (
          <g>
            <path d="M138 232 Q200 296 262 232 Q200 250 138 232 Z" fill="#6E1A1A" stroke={O} strokeWidth={SW} />
            <path d="M148 237 Q200 254 252 237 L248 250 Q200 266 152 250 Z" fill="#fff" />
            <path d="M176 246 L176 258 M200 250 L200 262 M224 246 L224 258" stroke={O} strokeWidth={2.5} />
          </g>
        )}
        {expr === "panico" && (
          <g>
            <ellipse cx={200} cy={258} rx={46} ry={38} fill="#6E1A1A" stroke={O} strokeWidth={SW} />
            <path d="M162 240 Q200 230 238 240 L234 250 Q200 242 166 250 Z" fill="#fff" />
            <ellipse cx={200} cy={280} rx={22} ry={9} fill="#E0606A" />
          </g>
        )}
        {aplast && (
          <g>
            <path d="M160 248 Q200 236 240 248" stroke={O} strokeWidth={6} fill="none" strokeLinecap="round" />
            <path d="M206 246 Q206 286 222 284 Q236 280 228 246 Z" fill="#E0606A" stroke={O} strokeWidth={4} />
          </g>
        )}
        {barba > 0.01 && (
          <path
            d={`M146 222 Q150 270 ${170 + Math.sin(t * 3) * 4} ${250 + barba * 360} Q200 ${270 + barba * 380} ${230 + Math.sin(t * 3 + 1) * 4} ${250 + barba * 360} Q250 270 254 222 Q200 250 146 222 Z`}
            fill="#2B2320"
            stroke={O}
            strokeWidth={SW}
          />
        )}
        <path d="M200 150 Q246 208 218 226 Q200 232 190 216 Z" fill="#E9A07C" stroke={O} strokeWidth={SW} />
        {(expr === "manija" || expr === "panico") && (
          <g>
            <Gota x={292} y={100} rot={25} s={expr === "panico" ? 1.3 : 1} />
            <Gota x={104} y={118} rot={-25} />
            {expr === "panico" && <><Gota x={316} y={60} rot={40} /><Gota x={84} y={70} rot={-40} s={1.2} /></>}
          </g>
        )}
      </g>
      {aplast && (
        <g>
          {[0, 1, 2, 3].map((i) => {
            const a = t * 4 + (i * Math.PI) / 2;
            return <polygon key={i} points={estrella(200 + Math.cos(a) * 110, 40 + Math.sin(a) * 22, 15, 6)} fill="#FFC93C" stroke={O} strokeWidth={3} />;
          })}
        </g>
      )}
    </Lienzo>
  );
};

// ─────────────────────────── C · NORA, "LA TACAÑA" ───────────────────────────
// Bajita, rodete con lápiz, anteojos en la punta de la nariz, saquito verde y monedero apretado. De noche le habla al celular.
export const Nora: React.FC<Props<ExprC>> = ({ expr, t = 0, busto, style }) => {
  const gana = expr === "gana";
  const brillo = 0.6 + Math.sin(t * 3) * 0.15;
  return (
    <Lienzo vb={busto ? "70 80 260 290" : "0 0 400 640"} style={style}>
      <defs>
        <radialGradient id="norabrillo">
          <stop offset="0" stopColor={gana ? "#FFD95A" : "#7CFFB2"} stopOpacity={0.9} />
          <stop offset="1" stopColor={gana ? "#FFD95A" : "#7CFFB2"} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={200} cy={624} rx={120} ry={13} fill="rgba(0,0,0,.18)" />
      {/* piernas y pantuflas */}
      <rect x={152} y={520} width={44} height={86} rx={12} fill="#6C6F77" stroke={O} strokeWidth={SW} />
      <rect x={204} y={520} width={44} height={86} rx={12} fill="#6C6F77" stroke={O} strokeWidth={SW} />
      <ellipse cx={168} cy={610} rx={38} ry={16} fill="#B15C8A" stroke={O} strokeWidth={SW} />
      <ellipse cx={234} cy={610} rx={38} ry={16} fill="#B15C8A" stroke={O} strokeWidth={SW} />
      <circle cx={150} cy={604} r={8} fill="#F5D7E6" stroke={O} strokeWidth={3} />
      <circle cx={252} cy={604} r={8} fill="#F5D7E6" stroke={O} strokeWidth={3} />
      {/* saquito */}
      <path d="M124 396 Q200 372 276 396 L298 560 Q200 582 102 560 Z" fill="#2E7D55" stroke={O} strokeWidth={SW} />
      <path d="M256 392 L276 396 L298 560 Q284 568 270 570 Z" fill="#22603F" />
      <path d="M172 392 L200 462 L228 392 Z" fill="#FFF4DC" stroke={O} strokeWidth={SW} />
      <line x1={200} y1={462} x2={200} y2={570} stroke={O} strokeWidth={4} />
      {[488, 518, 548].map((y) => <circle key={y} cx={212} cy={y} r={6} fill="#E8D7A8" stroke={O} strokeWidth={3} />)}
      <rect x={122} y={500} width={50} height={36} rx={6} fill="#22603F" stroke={O} strokeWidth={4} />
      {/* brazo derecho: monedero apretado contra el pecho */}
      <Brazo d="M268 412 Q312 470 252 476" manga="#2E7D55" ancho={30} />
      <path d="M210 452 Q206 494 236 500 Q270 500 268 456 Z" fill="#A2342B" stroke={O} strokeWidth={SW} />
      <circle cx={230} cy={450} r={8} fill="#FFC93C" stroke={O} strokeWidth={3.5} />
      <circle cx={248} cy={450} r={8} fill="#FFC93C" stroke={O} strokeWidth={3.5} />
      <Bola cx={256} cy={474} rx={18} fill={PIEL} sombra={PIEL_S} luz={false} />
      {/* brazo izquierdo: el celular que brilla */}
      <circle cx={96} cy={392} r={brillo * 80} fill="url(#norabrillo)" />
      <Brazo d="M134 420 Q84 450 98 414" manga="#2E7D55" ancho={30} />
      <g transform="translate(-6 50) rotate(-14 98 340)">
        <rect x={72} y={292} width={54} height={96} rx={10} fill="#1C1C1C" stroke={O} strokeWidth={SW} />
        <rect x={78} y={300} width={42} height={78} rx={5} fill={gana ? "#FFE58A" : "#C9F7DD"} />
        <path d="M84 360 L94 348 L102 354 L114 330" stroke={gana ? "#B26B00" : "#16794A"} strokeWidth={5} fill="none" strokeLinecap="round" />
        <text x={99} y={324} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={18} fill={gana ? "#B26B00" : "#0E3B2A"}>$</text>
      </g>
      <Bola cx={98} cy={426} rx={18} fill={PIEL} sombra={PIEL_S} luz={false} />
      {/* cabeza */}
      <g transform={`translate(0 ${gana ? -Math.abs(Math.sin(t * 7)) * 8 : 0})`}>
        <ellipse cx={96} cy={274} rx={16} ry={22} fill={PIEL} stroke={O} strokeWidth={SW} />
        <ellipse cx={304} cy={274} rx={16} ry={22} fill={PIEL} stroke={O} strokeWidth={SW} />
        <circle cx={96} cy={298} r={6} fill="#FFC93C" stroke={O} strokeWidth={3} />
        <circle cx={304} cy={298} r={6} fill="#FFC93C" stroke={O} strokeWidth={3} />
        <rect x={194} y={90} width={10} height={92} rx={3} fill="#FFC93C" stroke={O} strokeWidth={3.5} transform="rotate(-30 199 136)" />
        <Bola cx={200} cy={140} rx={44} ry={40} fill="#DAD6CF" sombra="#B5AFA6" />
        <Bola cx={200} cy={266} rx={106} ry={104} fill={PIEL} sombra={PIEL_S} />
        <path d="M94 262 Q92 162 200 158 Q308 162 306 262 Q292 204 200 200 Q108 204 94 262 Z" fill="#DAD6CF" stroke={O} strokeWidth={SW} />
        <path d="M150 178 Q170 196 196 190 M210 190 Q236 196 252 178" stroke="#B5AFA6" strokeWidth={4} fill="none" />
        {/* luz del celular en la cara */}
        {!gana && <ellipse cx={120} cy={290} rx={50} ry={70} fill="#7CFFB2" opacity={0.18} />}
        {/* cejas */}
        <g stroke="#8C867E" strokeWidth={10} strokeLinecap="round" fill="none">
          {expr === "sospecha" && <><path d="M132 226 L188 232" /><path d="M214 222 Q242 196 270 214" /></>}
          {gana && <><path d="M130 212 Q158 194 188 210" /><path d="M212 210 Q242 194 270 212" /></>}
          {expr === "calma" && <><path d="M132 222 Q160 214 188 222" /><path d="M212 222 Q240 214 268 222" /></>}
        </g>
        <Ojo x={162} y={268} r={16} tipo={expr === "sospecha" ? "entrecerrado" : gana ? "estrella" : "feliz"} mx={-7} my={2} />
        <Ojo x={238} y={268} r={16} tipo={expr === "sospecha" ? "entrecerrado" : gana ? "estrella" : "feliz"} mx={-7} my={2} />
        {/* anteojos en la punta de la nariz */}
        <g stroke={O} strokeWidth={6} fill="#ffffff" fillOpacity={0.18}>
          <circle cx={162} cy={276} r={34} />
          <circle cx={238} cy={276} r={34} />
          <path d="M196 274 Q200 266 204 274" fill="none" />
        </g>
        <path d="M130 258 L146 248" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        <path d="M206 258 L222 248" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        <path d="M200 286 Q214 312 200 318 Q190 318 192 310" fill={PIEL_S} stroke={O} strokeWidth={4} />
        <ellipse cx={126} cy={318} rx={18} ry={11} fill="#F07F7F" opacity={0.55} />
        <ellipse cx={274} cy={318} rx={18} ry={11} fill="#F07F7F" opacity={0.55} />
        {expr === "sospecha" && <path d="M172 340 Q206 350 234 326" stroke={O} strokeWidth={7} fill="none" strokeLinecap="round" />}
        {expr === "calma" && <path d="M170 334 Q200 356 230 334" stroke={O} strokeWidth={7} fill="none" strokeLinecap="round" />}
        {gana && (
          <g>
            <path d="M156 330 Q200 392 244 330 Z" fill="#6E1A1A" stroke={O} strokeWidth={SW} />
            <path d="M164 332 L236 332 L230 346 L170 346 Z" fill="#fff" />
          </g>
        )}
      </g>
      {gana && (
        <g>
          {[[60, 160], [338, 190], [330, 400], [52, 470]].map(([x, y], i) => (
            <polygon key={i} points={estrella(x, y, 18, 7, 4, t * 2 + i)} fill="#FFC93C" stroke={O} strokeWidth={3} />
          ))}
        </g>
      )}
    </Lienzo>
  );
};
