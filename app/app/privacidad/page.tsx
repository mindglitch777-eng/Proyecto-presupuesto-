import type { Metadata } from "next";
import { PaginaLegal, h2, link } from "@/components/PaginaLegal";
import { LEGAL, whatsappLegal } from "@/lib/legal";

export const metadata: Metadata = { title: "Política de privacidad · En Claro" };

export default function Privacidad() {
  const wpp = whatsappLegal();
  return (
    <PaginaLegal titulo="Política de privacidad" vigencia>
      <p>
        Esta política explica qué datos guarda {LEGAL.marca}, para qué y qué derechos tenés, según la Ley 25.326 de Protección de los Datos Personales.
        El responsable de los datos es {LEGAL.titular}{LEGAL.cuit ? ` (CUIT ${LEGAL.cuit})` : ""}, con domicilio en {LEGAL.domicilio}.
      </p>

      <h2 className={h2}>Qué datos guardamos</h2>
      <ul className="list-disc pl-6">
        <li><strong>Tu cuenta:</strong> tu mail y tu contraseña (cifrada: ni nosotros la podemos ver).</li>
        <li><strong>Tu negocio:</strong> nombre, rubro, ciudad, gastos fijos, cierres del día, ventas, gastos, productos, precios y stock que cargues.</li>
        <li><strong>Tus fiados:</strong> el nombre y, si lo ponés, el WhatsApp de tus clientes, y lo que te deben.</li>
        <li><strong>Lista de espera:</strong> nombre, WhatsApp, rubro, ciudad y el número del día que calculaste.</li>
        <li><strong>Pagos:</strong> el estado de tu suscripción. Los datos de la tarjeta los maneja Mercado Pago: nosotros nunca los vemos.</li>
        <li><strong>Origen:</strong> si llegaste desde un video, cuál fue, para saber qué videos sirven.</li>
      </ul>
      <p>Las fotos de facturas se leen en tu propio celular: no las subimos a ningún lado. Lo que decís en el cierre por voz lo pasa a texto el reconocimiento de voz de tu navegador (en Chrome, el de Google); a nosotros solo nos llega el texto.</p>

      <h2 className={h2}>Para qué los usamos</h2>
      <p>
        Solo para prestarte el servicio: mostrarte tus números, hacer los cálculos, avisarte cosas de tu cuenta, cobrarte la suscripción y
        mejorar la app. <strong>No vendemos ni alquilamos tus datos</strong> y no los usamos para publicidad de terceros.
      </p>

      <h2 className={h2}>Con quién se comparten</h2>
      <p>Solo con los proveedores que hacen funcionar la app, que los guardan por cuenta nuestra y no pueden usarlos para otra cosa:</p>
      <ul className="list-disc pl-6">
        <li><strong>Supabase</strong>: base de datos y cuentas (servidores en San Pablo, Brasil).</li>
        <li><strong>Cloudflare</strong>: aloja la página y la app.</li>
        <li><strong>Mercado Pago</strong>: cobra la suscripción.</li>
      </ul>
      <p>Al usar la app aceptás que tus datos se guarden en esos servidores, que tienen medidas de seguridad adecuadas. También los entregaríamos si un juez lo ordena.</p>

      <h2 className={h2}>Cómo los cuidamos</h2>
      <p>
        La conexión va cifrada, cada cuenta solo puede ver sus propios datos (lo controla la base de datos, no solo la pantalla) y las contraseñas
        se guardan cifradas. Usamos solo las cookies necesarias para mantener tu sesión abierta: no hay cookies de seguimiento ni publicidad.
      </p>

      <h2 className={h2}>Cuánto tiempo los guardamos</h2>
      <p>
        Mientras tengas tu cuenta. Si dejás de pagar, se guardan para que puedas volver donde estabas. Si borrás tu cuenta, se borra todo en el momento
        y solo queda el número de trámite, sin datos tuyos.
      </p>

      <h2 className={h2}>Tus derechos</h2>
      <ul className="list-disc pl-6">
        <li><strong>Ver tus datos:</strong> están todos en la app. Si querés una copia, pedila por WhatsApp; es gratis (una vez cada 6 meses, o antes si tenés un motivo).</li>
        <li><strong>Corregirlos:</strong> desde la app o pidiéndolo. Respondemos en hasta 5 días hábiles.</li>
        <li><strong>Borrarlos:</strong> desde Ajustes → «Borrar mi cuenta y todos mis datos», al instante. Si solo estás en la lista de espera, desde <a className={link} href="/baja">Darme de baja</a>.</li>
      </ul>
      <p className="rounded-xl border border-linea bg-white px-4 py-3 text-[15px]">
        La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las
        denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de
        protección de datos personales.
      </p>

      <h2 className={h2}>Los datos de tus clientes</h2>
      <p>
        Si anotás a tus clientes en Fiados, vos sos responsable de tener su permiso y de usar sus datos solo para tu relación con ellos (por ejemplo,
        recordarles lo que deben). Nosotros los guardamos por cuenta tuya y no los usamos para nada más.
      </p>

      <h2 className={h2}>Cambios</h2>
      <p>Si cambiamos esta política te avisamos dentro de la app antes de que rija.</p>

      <h2 className={h2}>Contacto</h2>
      <p>
        {LEGAL.titular} · {LEGAL.domicilio}
        {wpp ? <> · WhatsApp <a className={link} href={`https://wa.me/${wpp}`}>+{wpp}</a></> : null}
      </p>
    </PaginaLegal>
  );
}
