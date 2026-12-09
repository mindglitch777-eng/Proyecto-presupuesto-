import type { Metadata } from "next";
import { PaginaLegal, link } from "@/components/PaginaLegal";
import { FormArrepentimiento } from "@/components/legal/Formularios";

export const metadata: Metadata = { title: "Botón de arrepentimiento · En Claro" };

export default function Arrepentimiento() {
  return (
    <PaginaLegal titulo="Botón de arrepentimiento">
      <p>
        Si pagaste En Claro hace <strong>10 días corridos o menos</strong>, podés arrepentirte sin dar motivos y sin ningún costo
        (art. 34 de la Ley 24.240 y Resolución 424/2020). Te devolvemos todo lo que pagaste, por el mismo medio de pago.
      </p>
      <p>No hace falta que entres a tu cuenta. Completá esto y te damos un número de trámite al instante.</p>
      <FormArrepentimiento />
      <p className="text-[15px]">¿Solo querés dejar de pagar? Usá <a className={link} href="/baja">Darme de baja</a>. Más detalles en los <a className={link} href="/terminos">Términos y condiciones</a>.</p>
    </PaginaLegal>
  );
}
