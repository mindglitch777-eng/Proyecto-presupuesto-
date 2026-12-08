import React from "react";
import { Lottie, type LottieAnimationData } from "@remotion/lottie";
import { COLOR, TITULO, TEXTO, pesos } from "../marca";
import { ICONOS } from "./iconos-ph";

// Ilustraciones propias de En Claro (planas con volumen: degradés, sombras y luz), hechas en SVG para poder animar cada parte.
// Todas en coordenadas del lienzo lógico (360 × 640) y dibujadas desde su centro-abajo salvo que se diga otra cosa.
// Íconos: Phosphor (MIT) teñidos con la paleta. Lottie: useAnimations (MIT) teñidas con `tenir`.

const S = (x: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...x });

/** Ícono de Phosphor (assets/svg) teñido. */
export const Icono: React.FC<{ nombre: string; color: string; size: number; style?: React.CSSProperties }> = ({ nombre, color, size, style }) => (
  <svg width={size} height={size} viewBox="0 0 256 256" fill={color} style={{ position: "absolute", ...style }} dangerouslySetInnerHTML={{ __html: ICONOS[nombre] ?? "" }} />
);

/** Copia una animación Lottie cambiando todos sus colores por uno de la paleta (las de useAnimations vienen en negro). */
export function tenir(data: unknown, hex: string): LottieAnimationData {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const copia = JSON.parse(JSON.stringify(data));
  const recorrer = (o: unknown) => {
    if (Array.isArray(o)) return o.forEach(recorrer);
    if (o && typeof o === "object") {
      const x = o as Record<string, unknown>;
      if ((x.ty === "st" || x.ty === "fl") && x.c && typeof x.c === "object") {
        const c = x.c as { k: unknown };
        if (Array.isArray(c.k) && typeof c.k[0] === "number") c.k = [...rgb, 1];
      }
      Object.values(x).forEach(recorrer);
    }
  };
  recorrer(copia);
  return copia as LottieAnimationData;
}
export const LottieTenida: React.FC<{ data: unknown; color: string; size: number; style?: React.CSSProperties; velocidad?: number }> = ({ data, color, size, style, velocidad = 1 }) => {
  const d = React.useMemo(() => tenir(data, color), [data, color]);
  return <Lottie animationData={d} playbackRate={velocidad} style={{ position: "absolute", width: size, height: size, ...style }} />;
};

// ---------- calle de noche ----------
export const Calle: React.FC<{ t: number }> = ({ t }) => (
  <svg width={360} height={640} style={S({ left: 0, top: 0 })}>
    <defs>
      <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#081321" /><stop offset="0.7" stopColor={COLOR.noche2} /><stop offset="1" stopColor="#1d3550" /></linearGradient>
      <radialGradient id="farol" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFD58A" stopOpacity="0.55" /><stop offset="1" stopColor="#FFD58A" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={360} height={640} fill="url(#cielo)" />
    {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={(i * 97) % 360} cy={20 + ((i * 53) % 180)} r={i % 3 ? 0.8 : 1.3} fill="#fff" opacity={0.3 + 0.3 * Math.sin(t * 2 + i)} />)}
    {/* edificios del fondo */}
    {[[0, 250, 70], [60, 210, 55], [110, 270, 60], [250, 230, 60], [300, 190, 60]].map(([x, y, w], i) => (
      <g key={i}><rect x={x} y={y} width={w} height={640 - y} fill="#0d1d2e" />
        {Array.from({ length: 6 }, (_, k) => <rect key={k} x={x + 8 + (k % 2) * (w / 2 - 4)} y={y + 14 + Math.floor(k / 2) * 26} width={10} height={12} fill={(i + k) % 3 ? "#16283c" : "#E9B44C"} opacity={(i + k) % 3 ? 1 : 0.6} />)}
      </g>
    ))}
    {/* vereda */}
    <rect x={0} y={520} width={360} height={120} fill="#1a2433" />
    <rect x={0} y={520} width={360} height={6} fill="#2a3547" />
    {/* farol */}
    <rect x={318} y={300} width={5} height={220} fill="#2a3547" />
    <circle cx={320} cy={300} r={70} fill="url(#farol)" opacity={0.85 + 0.1 * Math.sin(t * 7)} />
    <rect x={308} y={292} width={24} height={9} rx={3} fill="#3a4659" />
  </svg>
);

// ---------- kiosco de noche, con la persiana a medio bajar ----------
/** Centro-abajo en (0,0). `persiana` 0 = arriba (abierto) … 1 = cerrado. */
export const KioscoNoche: React.FC<{ t: number; persiana?: number; children?: React.ReactNode }> = ({ t, persiana = 0.45, children }) => {
  const W = 250, H = 300, boca = { x: -100, y: -220, w: 200, h: 170 };
  const baja = boca.h * persiana;
  return (
    <div style={S({ left: -W / 2, top: -H, width: W, height: H })}>
      <svg width={W} height={H} viewBox={`${-W / 2} ${-H} ${W} ${H}`} style={S({ left: 0, top: 0, overflow: "visible" })}>
        <defs>
          <linearGradient id="adentro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE2A8" /><stop offset="1" stopColor="#F5A524" /></linearGradient>
          <linearGradient id="pared" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#24384d" /><stop offset="1" stopColor="#1a2a3b" /></linearGradient>
          <linearGradient id="persiana" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8f9aa8" /><stop offset="1" stopColor="#5f6b7a" /></linearGradient>
          <radialGradient id="luzSale" cx="0.5" cy="0" r="1"><stop offset="0" stopColor="#FFC867" stopOpacity="0.45" /><stop offset="1" stopColor="#FFC867" stopOpacity="0" /></radialGradient>
        </defs>
        {/* luz que sale a la vereda */}
        <ellipse cx={0} cy={6} rx={170} ry={30} fill="url(#luzSale)" />
        <rect x={-W / 2} y={-H + 40} width={W} height={H - 40} rx={6} fill="url(#pared)" />
        {/* cartel con luz */}
        <rect x={-80} y={-H + 6} width={160} height={36} rx={8} fill={COLOR.verde} stroke="#22553f" strokeWidth={3} />
        <text x={0} y={-H + 32} textAnchor="middle" style={{ font: `800 22px ${TITULO}`, letterSpacing: 3 }} fill={COLOR.crema} opacity={0.85 + 0.15 * Math.sin(t * 9)}>KIOSCO</text>
        {/* interior iluminado */}
        <rect x={boca.x} y={boca.y} width={boca.w} height={boca.h} fill="url(#adentro)" />
        {[0, 1, 2].map((f) => (
          <g key={f}>
            <rect x={boca.x + 8} y={boca.y + 26 + f * 42} width={boca.w - 16} height={4} fill="#b26b00" opacity={0.6} />
            {Array.from({ length: 9 }, (_, k) => <rect key={k} x={boca.x + 12 + k * 20} y={boca.y + 8 + f * 42} width={14} height={18} rx={2} fill={["#E5383B", "#16794A", "#2E86DE", "#F7F8F5", "#8E44AD"][(k + f * 2) % 5]} opacity={0.85} />)}
          </g>
        ))}
        {/* toldo a rayas */}
        <g>
          {Array.from({ length: 10 }, (_, k) => <path key={k} d={`M${-W / 2 + k * 25} ${boca.y - 22} h25 v18 a12.5 12.5 0 0 1 -25 0 z`} fill={k % 2 ? COLOR.papel : COLOR.hoja} />)}
        </g>
        {/* persiana a medio bajar */}
        <g>
          <rect x={boca.x - 4} y={boca.y} width={boca.w + 8} height={baja} fill="url(#persiana)" />
          {Array.from({ length: Math.max(0, Math.floor(baja / 9)) }, (_, k) => <rect key={k} x={boca.x - 4} y={boca.y + k * 9 + 6} width={boca.w + 8} height={2} fill="#4c5766" />)}
          <rect x={boca.x - 4} y={boca.y + baja - 6} width={boca.w + 8} height={6} rx={2} fill="#3c4553" />
        </g>
        {/* mostrador */}
        <rect x={boca.x - 6} y={boca.y + boca.h - 10} width={boca.w + 12} height={60} rx={4} fill="#7a4a26" />
        <rect x={boca.x - 6} y={boca.y + boca.h - 10} width={boca.w + 12} height={8} rx={3} fill="#a86b3a" />
      </svg>
      {children}
    </div>
  );
};

// ---------- caja registradora (grande, para primer plano) ----------
/** Centro-abajo en (0,0); `ticket` 0..1 cuánto salió el papel; `visor` texto del visor. */
export const Caja: React.FC<{ t: number; ticket?: number; visor?: string; escala?: number }> = ({ t, ticket = 0, visor = "", escala = 1 }) => (
  <div style={S({ left: -110 * escala, top: -190 * escala, width: 220 * escala, height: 190 * escala })}>
    <svg width={220 * escala} height={190 * escala} viewBox="-110 -190 220 190" style={S({ left: 0, top: 0, overflow: "visible" })}>
      <defs><linearGradient id="cajaCuerpo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b6b4c" /><stop offset="1" stopColor={COLOR.verde} /></linearGradient></defs>
      {/* papel del ticket que sale por arriba */}
      <rect x={-34} y={-150 - 90 * ticket} width={68} height={90 * ticket + 10} fill={COLOR.papel} />
      {ticket > 0.3 ? <text x={0} y={-150 - 90 * ticket + 30} textAnchor="middle" style={{ font: `800 14px ${TITULO}` }} fill={COLOR.tinta}>$120.000</text> : null}
      {/* cuerpo */}
      <path d="M-100 -10 L-86 -120 L86 -120 L100 -10 Z" fill="url(#cajaCuerpo)" />
      <rect x={-104} y={-14} width={208} height={14} rx={4} fill="#0a2a1e" />
      {/* visor */}
      <rect x={-60} y={-176} width={120} height={44} rx={8} fill="#0a2a1e" />
      <rect x={-52} y={-169} width={104} height={30} rx={4} fill="#0d1f14" />
      <text x={46} y={-147} textAnchor="end" style={{ font: `800 18px ${TITULO}` }} fill="#7CFFB0" opacity={0.85 + 0.15 * Math.sin(t * 13)}>{visor}</text>
      {/* teclas */}
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-64 + (i % 4) * 34} y={-108 + Math.floor(i / 4) * 26} width={26} height={18} rx={4} fill={i === 11 ? COLOR.ambar : "#e9efe9"} />)}
      {/* cajón */}
      <rect x={-92} y={-30} width={184} height={16} rx={3} fill="#1f5a3f" />
      <rect x={-12} y={-25} width={24} height={5} rx={2} fill={COLOR.ambar} />
    </svg>
  </div>
);

// ---------- ticket ----------
export const Ticket: React.FC<{ monto: number; w?: number; tachado?: number }> = ({ monto, w = 150, tachado = 0 }) => {
  const h = w * 1.25;
  // dientes de derecha a izquierda (si van al revés, el polígono corta el ticket en diagonal)
  const dientes = Array.from({ length: 10 }, (_, j) => { const i = 9 - j; return `${((i + 1) * w) / 10},${h} ${((i + 0.5) * w) / 10},${h - 8}`; }).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: -w / 2, top: -h / 2, overflow: "visible", filter: "drop-shadow(0 10px 14px #0007)" }}>
      <polygon points={`0,0 ${w},0 ${dientes} 0,${h}`} fill={COLOR.papel} />
      <text x={w / 2} y={h * 0.16} textAnchor="middle" style={{ font: `700 ${w * 0.08}px ${TEXTO}`, letterSpacing: 2 }} fill={COLOR.gris}>KIOSCO · HOY</text>
      {[0.3, 0.38, 0.46].map((y, i) => <rect key={i} x={w * 0.12} y={h * y} width={w * (0.76 - i * 0.12)} height={h * 0.025} rx={2} fill="#dfe4df" />)}
      <rect x={w * 0.1} y={h * 0.56} width={w * 0.8} height={1.5} fill="#c9d1ca" />
      <text x={w * 0.1} y={h * 0.67} style={{ font: `700 ${w * 0.075}px ${TEXTO}` }} fill={COLOR.gris}>VENDIÓ</text>
      <text x={w / 2} y={h * 0.85} textAnchor="middle" style={{ font: `800 ${w * 0.185}px ${TITULO}`, letterSpacing: -1 }} fill={COLOR.tinta}>{pesos(monto)}</text>
      {tachado > 0 ? <rect x={w * 0.06} y={h * 0.78} width={w * 0.88 * tachado} height={5} fill={COLOR.rojo} transform={`rotate(-8 ${w / 2} ${h * 0.8})`} /> : null}
    </svg>
  );
};

// ---------- billete (genérico, sin diseño de ninguna moneda real) ----------
export const Billete: React.FC<{ w?: number; rot?: number; style?: React.CSSProperties }> = ({ w = 60, rot = 0, style }) => (
  <svg width={w} height={w * 0.5} viewBox="0 0 60 30" style={{ position: "absolute", left: -w / 2, top: -w / 4, transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 3px 4px #0006)", ...style }}>
    <rect width={60} height={30} rx={3} fill={COLOR.billete} />
    <rect x={3} y={3} width={54} height={24} rx={2} fill="none" stroke={COLOR.billeteOscuro} strokeWidth={1.4} />
    <circle cx={30} cy={15} r={7} fill={COLOR.billeteOscuro} opacity={0.35} />
    <text x={30} y={19} textAnchor="middle" style={{ font: `800 11px ${TITULO}` }} fill={COLOR.billeteOscuro}>$</text>
  </svg>
);

/** Pila de billetes (vista de costado), centro-abajo en (0,0). `n` capas. */
export const Pila: React.FC<{ n: number; w?: number; t: number; tiembla?: number }> = ({ n, w = 120, t, tiembla = 0 }) => (
  <div style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${Math.sin(t * 60) * tiembla}px)` }}>
    {Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => (
      <div key={i} style={S({ left: -w / 2 + Math.sin(i * 1.7) * 3, top: -10 - i * 7, width: w, height: 10, borderRadius: 3, background: i % 2 ? COLOR.billete : "#6cb98a", border: `1.5px solid ${COLOR.billeteOscuro}`, boxShadow: "0 2px 0 #0003" })} />
    ))}
  </div>
);

// ---------- personas (formas geométricas, colores planos) ----------
export const Kiosquero: React.FC<{ t: number; s?: number; mira?: number }> = ({ t, s = 1, mira = 0 }) => (
  <svg width={120 * s} height={170 * s} viewBox="-60 -170 120 170" style={{ position: "absolute", left: -60 * s, top: -170 * s, overflow: "visible" }}>
    <path d="M-48 0 Q-50 -70 0 -78 Q50 -70 48 0 Z" fill="#2E86DE" />
    <path d="M-26 0 L-22 -62 L22 -62 L26 0 Z" fill={COLOR.hoja} />
    <rect x={-10} y={-90} width={20} height={16} fill="#E0A77A" />
    <circle cx={mira * 3} cy={-112} r={26} fill="#E0A77A" />
    <path d={`M${-27 + mira * 3} -116 Q${mira * 3} -150 ${27 + mira * 3} -116 Q${18 + mira * 3} -132 ${mira * 3} -130 Q${-16 + mira * 3} -132 ${-27 + mira * 3} -116 Z`} fill="#3a2a20" />
    <circle cx={-9 + mira * 6} cy={-112 + Math.sin(t * 3) * 0.5} r={3} fill={COLOR.tinta} />
    <circle cx={9 + mira * 6} cy={-112 + Math.sin(t * 3) * 0.5} r={3} fill={COLOR.tinta} />
    <path d={`M${-8 + mira * 5} -100 Q${mira * 5} -96 ${8 + mira * 5} -100`} stroke={COLOR.tinta} strokeWidth={2.5} fill="none" strokeLinecap="round" />
  </svg>
);

/** Vecino que se va con la bolsa (caminata calculada desde t). */
export const Vecino: React.FC<{ t: number; s?: number; deEspaldas?: boolean }> = ({ t, s = 1, deEspaldas = true }) => {
  const paso = Math.sin(t * 10);
  return (
    <svg width={110 * s} height={190 * s} viewBox="-55 -190 110 190" style={{ position: "absolute", left: -55 * s, top: -190 * s, overflow: "visible" }}>
      <rect x={-14} y={-60} width={11} height={60} rx={5} fill="#2b2f45" transform={`rotate(${paso * 14} -8 -60)`} />
      <rect x={3} y={-60} width={11} height={60} rx={5} fill="#2b2f45" transform={`rotate(${-paso * 14} 8 -60)`} />
      <path d="M-30 -58 Q-32 -125 0 -128 Q32 -125 30 -58 Z" fill="#C0392B" />
      <circle cx={0} cy={-148} r={22} fill={deEspaldas ? "#4a3326" : "#C68B5E"} />
      {/* bolsa */}
      <g transform={`rotate(${paso * 6} 30 -80)`}>
        <path d="M24 -86 q8 -16 16 0" stroke={COLOR.papel} strokeWidth={3} fill="none" />
        <rect x={18} y={-86} width={30} height={34} rx={4} fill={COLOR.papel} />
        <rect x={22} y={-72} width={22} height={4} fill={COLOR.ambar} />
      </g>
    </svg>
  );
};

/** Yogur verde vencido (con olorcito). */
export const Yogur: React.FC<{ t: number; s?: number }> = ({ t, s = 1 }) => (
  <svg width={90 * s} height={120 * s} viewBox="-45 -120 90 120" style={{ position: "absolute", left: -45 * s, top: -120 * s, overflow: "visible", transform: `rotate(${Math.sin(t * 5) * 4}deg)` }}>
    {[-14, 0, 14].map((x, i) => <path key={i} d={`M${x} -100 q6 -10 0 -18 q-6 -8 0 -16`} stroke="#9BD16A" strokeWidth={3} fill="none" opacity={0.5 + 0.4 * Math.sin(t * 4 + i)} transform={`translate(0 ${-((t * 18 + i * 9) % 14)})`} />)}
    <path d="M-34 -76 L34 -76 L26 0 L-26 0 Z" fill={COLOR.papel} />
    <rect x={-38} y={-84} width={76} height={10} rx={3} fill="#7DBE4B" />
    <rect x={-26} y={-52} width={52} height={22} rx={3} fill="#9BD16A" />
    <text x={0} y={-36} textAnchor="middle" style={{ font: `800 11px ${TITULO}` }} fill={COLOR.verde}>YOGUR</text>
    <rect x={-30} y={-24} width={60} height={14} rx={3} fill={COLOR.rojo} transform="rotate(-10 0 -17)" />
    <text x={0} y={-13} textAnchor="middle" style={{ font: `800 9px ${TITULO}`, letterSpacing: 1 }} fill="#fff" transform="rotate(-10 0 -17)">VENCIDO</text>
  </svg>
);

// ---------- balanza ----------
/** Centro-abajo en (0,0). `ang` inclinación del brazo (grados, + baja la derecha). */
export const Balanza: React.FC<{ ang: number; izq: React.ReactNode; der: React.ReactNode }> = ({ ang, izq, der }) => {
  const r = (ang * Math.PI) / 180, L = 120;
  const pi = { x: -L * Math.cos(r), y: -250 - L * Math.sin(r) }, pd = { x: L * Math.cos(r), y: -250 + L * Math.sin(r) };
  return (
    <div style={S({ left: 0, top: 0 })}>
      <svg width={360} height={300} viewBox="-180 -300 360 300" style={S({ left: -180, top: -300, overflow: "visible" })}>
        <rect x={-50} y={-16} width={100} height={16} rx={6} fill="#c9a24a" />
        <rect x={-6} y={-250} width={12} height={236} fill="#d8b45a" />
        <circle cx={0} cy={-250} r={12} fill="#e8c46a" />
        <line x1={pi.x} y1={pi.y} x2={pd.x} y2={pd.y} stroke="#e8c46a" strokeWidth={9} strokeLinecap="round" />
        {[pi, pd].map((p, i) => (
          <g key={i}>
            <line x1={p.x} y1={p.y} x2={p.x - 34} y2={p.y + 70} stroke="#c9a24a" strokeWidth={2} />
            <line x1={p.x} y1={p.y} x2={p.x + 34} y2={p.y + 70} stroke="#c9a24a" strokeWidth={2} />
            <path d={`M${p.x - 44} ${p.y + 70} Q${p.x} ${p.y + 92} ${p.x + 44} ${p.y + 70} Z`} fill="#e8c46a" />
          </g>
        ))}
      </svg>
      <div style={S({ left: pi.x, top: pi.y + 60 })}>{izq}</div>
      <div style={S({ left: pd.x, top: pd.y + 60 })}>{der}</div>
    </div>
  );
};

// ---------- embudo ----------
/** Centro-arriba en (0,0): boca ancha arriba, pico abajo. */
export const Embudo: React.FC<{ etiqueta: string }> = ({ etiqueta }) => (
  <svg width={260} height={260} viewBox="-130 0 260 260" style={{ position: "absolute", left: -130, top: 0, overflow: "visible" }}>
    <defs><linearGradient id="embudo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9aa6b5" /><stop offset="0.5" stopColor="#e6ebf0" /><stop offset="1" stopColor="#8794a3" /></linearGradient></defs>
    <ellipse cx={0} cy={10} rx={120} ry={16} fill="#5b6675" />
    <path d="M-120 10 L-22 170 L-22 240 L22 240 L22 170 L120 10 Z" fill="url(#embudo)" />
    <ellipse cx={0} cy={10} rx={120} ry={16} fill="none" stroke="#c7d0da" strokeWidth={4} />
    <rect x={-64} y={70} width={128} height={34} rx={10} fill={COLOR.ambar} />
    <text x={0} y={94} textAnchor="middle" style={{ font: `800 18px ${TITULO}` }} fill={COLOR.tinta}>{etiqueta}</text>
  </svg>
);

// ---------- logo En Claro ----------
export const Logo: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <div style={{ position: "relative", display: "inline-flex", flexDirection: "column", alignItems: "center", transform: `scale(${s})` }}>
    <div style={{ position: "relative", display: "flex" }}>{Array.from({ length: 8 }, (_, k) => <div key={k} style={{ position: "relative", width: 18, height: 14, borderRadius: "0 0 9px 9px", background: k % 2 ? COLOR.papel : COLOR.hoja }} />)}</div>
    <div style={{ position: "relative", marginTop: 6, font: `800 44px/1 ${TITULO}`, color: COLOR.papel, letterSpacing: "-0.03em" }}>En <span style={{ color: COLOR.ambar }}>Claro</span></div>
  </div>
);
