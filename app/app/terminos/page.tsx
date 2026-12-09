import type { Metadata } from "next";
import { PaginaLegal, h2, link } from "@/components/PaginaLegal";
import { LEGAL, whatsappLegal } from "@/lib/legal";
import { pesos } from "@/lib/formato";

export const metadata: Metadata = { title: "Términos y condiciones · En Claro" };

export default function Terminos() {
  const wpp = whatsappLegal();
  return (
    <PaginaLegal titulo="Términos y condiciones" vigencia>
      <p>
        Estos términos son el acuerdo entre vos y {LEGAL.titular}{LEGAL.cuit ? ` (CUIT ${LEGAL.cuit})` : ""}, con domicilio en {LEGAL.domicilio},
        que presta el servicio {LEGAL.marca} (en adelante, «nosotros»). Al crear tu cuenta los aceptás. Están escritos en criollo a propósito:
        si algo no se entiende, escribinos y te lo explicamos.
      </p>

      <h2 className={h2}>1. Qué es En Claro</h2>
      <p>
        Es una aplicación web para dueños de kioscos, almacenes y dietéticas que ordena los números del negocio a partir de lo que vos cargás:
        cuánto te quedó, qué productos te dejan más, a quién cobrarle los fiados y qué mercadería está quieta.
      </p>
      <p>
        <strong>No es</strong> un sistema de facturación, no reemplaza a tu contador ni da asesoramiento contable, impositivo, legal ni financiero.
        Los resultados son cálculos orientativos hechos con tus datos: si los datos están mal, los números van a estar mal. Las decisiones del negocio
        las tomás vos.
      </p>

      <h2 className={h2}>2. Tu cuenta</h2>
      <ul className="list-disc pl-6">
        <li>Tenés que ser mayor de 18 años y usar datos verdaderos.</li>
        <li>La cuenta es personal. Cuidá tu contraseña: <strong>no se puede recuperar</strong> (no mandamos mails para cambiarla). Anotala en un lugar seguro.</li>
        <li>Lo que se haga desde tu cuenta con tu contraseña se considera hecho por vos.</li>
      </ul>

      <h2 className={h2}>3. Prueba gratis</h2>
      <p>
        Los primeros {LEGAL.diasPrueba} días son gratis y no te pedimos tarjeta. Si al terminar la prueba no pagás, la app se bloquea pero
        <strong> tus datos quedan guardados</strong> y los ves en modo lectura. Nunca se te cobra nada sin que vos pagues.
      </p>

      <h2 className={h2}>4. Precio y forma de pago</h2>
      <ul className="list-disc pl-6">
        <li>El precio es de <strong>{pesos(LEGAL.precio)} por mes</strong>, con impuestos incluidos.</li>
        <li>Los primeros 100 socios fundadores pagan <strong>{pesos(LEGAL.precioFundador)} por mes, para siempre</strong>: ese precio no se les aumenta mientras sigan suscriptos sin interrupción.</li>
        <li>Se paga solo por Mercado Pago (tarjeta o dinero en cuenta). Cada pago habilita 30 días de uso desde que se acredita.</li>
        <li>Si un pago no entra, tenés 3 días de gracia. Después la cuenta se bloquea hasta que pagues, sin perder tus datos.</li>
        <li>Si cambiamos el precio te avisamos con al menos 30 días de anticipación. Si no estás de acuerdo, te das de baja sin costo.</li>
      </ul>

      <h2 className={h2}>5. Garantía de 30 días</h2>
      <p>
        Si dentro de los 30 días de tu primer pago sentís que En Claro no te sirvió, escribinos y <strong>te devolvemos ese primer pago completo</strong>,
        por el mismo medio con el que pagaste. No hace falta dar explicaciones.
      </p>

      <h2 className={h2}>6. Botón de arrepentimiento (10 días)</h2>
      <p>
        Como toda contratación a distancia, tenés derecho a arrepentirte dentro de los <strong>10 días corridos</strong> desde que pagaste,
        sin dar motivos y sin costo (art. 34 de la Ley 24.240 y Resolución 424/2020). Hacelo desde el{" "}
        <a className={link} href="/arrepentimiento">Botón de arrepentimiento</a>: te damos un número de trámite y te devolvemos todo lo pagado.
      </p>

      <h2 className={h2}>7. Darte de baja</h2>
      <p>
        Te das de baja cuando quieras, desde <a className={link} href="/baja">Darme de baja</a> o desde Ajustes, con un botón y sin llamar a nadie
        (Resolución 316/2018). Te damos un número de trámite. No se te cobra más y seguís usando la app hasta que termine el período que ya pagaste.
        Si querés, también podés borrar tu cuenta y todos tus datos desde Ajustes.
      </p>

      <h2 className={h2}>8. Tus datos y los de tus clientes</h2>
      <p>
        Los datos de tu negocio son tuyos. Los usamos solo para mostrártelos y hacer las cuentas, como explica la{" "}
        <a className={link} href="/privacidad">Política de privacidad</a>. Si anotás a tus clientes (por ejemplo, en Fiados con su nombre o WhatsApp),
        vos sos responsable de tener su permiso y de usar esos datos solo para tu relación con ellos.
      </p>

      <h2 className={h2}>9. Uso correcto</h2>
      <p>
        No podés usar En Claro para actividades ilegales, intentar entrar a cuentas ajenas, copiar o revender el servicio, ni sobrecargarlo
        a propósito. Si eso pasa, podemos suspender la cuenta avisándote el motivo.
      </p>

      <h2 className={h2}>10. Funcionamiento del servicio</h2>
      <p>
        Trabajamos para que la app funcione todos los días, pero puede haber cortes por mantenimiento, fallas de
        internet o de los proveedores que usamos. Si un corte largo te impide usarla, escribinos y lo compensamos con días gratis.
        No respondemos por las decisiones comerciales que tomes en base a los cálculos, que son orientativos (punto 1). Nada de esto limita
        los derechos que te da la Ley 24.240 de Defensa del Consumidor.
      </p>

      <h2 className={h2}>11. Propiedad</h2>
      <p>La marca, el diseño y el programa de En Claro son nuestros. Te damos permiso para usarlos mientras tengas tu cuenta.</p>

      <h2 className={h2}>12. Cambios en estos términos</h2>
      <p>
        Si los cambiamos, te avisamos dentro de la app con al menos 30 días de anticipación, salvo que el cambio sea por una ley. Si no estás de
        acuerdo, podés darte de baja antes de que rijan.
      </p>

      <h2 className={h2}>13. Ley y reclamos</h2>
      <p>
        Rigen las leyes de la República Argentina. Ante cualquier problema, escribinos primero: lo queremos resolver rápido.
        También podés reclamar ante la autoridad de Defensa del Consumidor de tu provincia o en la{" "}
        <a className={link} href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario" target="_blank" rel="noopener noreferrer">Ventanilla Única Federal de Defensa del Consumidor</a>.
        Son competentes los tribunales de tu domicilio.
      </p>

      <h2 className={h2}>14. Contacto</h2>
      <p>
        {LEGAL.titular} · {LEGAL.domicilio}
        {wpp ? <> · WhatsApp <a className={link} href={`https://wa.me/${wpp}`}>+{wpp}</a></> : null}
      </p>
    </PaginaLegal>
  );
}
