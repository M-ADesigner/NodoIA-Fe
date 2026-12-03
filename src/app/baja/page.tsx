import type { Metadata } from "next";
import { darDeBaja } from "@/app/verificar/actions";
import { ConfirmarEnlace } from "@/components/ui/ConfirmarEnlace";
import { NO_INDEXAR } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dejar de recibir avisos",
  robots: NO_INDEXAR,
};

export default async function BajaPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <ConfirmarEnlace
      titulo="Dejar de recibir avisos"
      descripcion="Pulsa el botón para desactivar los avisos por correo."
      boton="Desactivar avisos"
      hecho="Listo: no te enviaremos más avisos."
      accion={darDeBaja}
      params={await props.searchParams}
    />
  );
}
