import type { Metadata } from "next";
import { confirmarCorreo } from "@/app/verificar/actions";
import { ConfirmarEnlace } from "@/components/ui/ConfirmarEnlace";
import { NO_INDEXAR } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirmar correo",
  robots: NO_INDEXAR,
};

export default async function VerificarPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <ConfirmarEnlace
      titulo="Confirmar correo"
      descripcion="Pulsa el botón para confirmar tu correo."
      boton="Confirmar mi correo"
      hecho="Correo confirmado. Ya puedes recibir avisos."
      accion={confirmarCorreo}
      params={await props.searchParams}
    />
  );
}
