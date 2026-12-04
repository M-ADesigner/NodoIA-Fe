import { notFound, redirect } from "next/navigation";
import { requerirPermiso } from "@/lib/auth/session";
import {
  articuloPorId,
  fuentesDeArticulo,
  listarFuentes,
} from "@/lib/db/queries";
import { EditorParrafos } from "./EditorParrafos";

export const dynamic = "force-dynamic";

export default async function EditarPage(props: {
  params: Promise<{ id: string }>;
}) {
  const actor = await requerirPermiso("gestionar_contenido");
  const { id } = await props.params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  const articulo = await articuloPorId(id);
  if (!articulo) notFound();
  // Mismas reglas que al guardar: solo el dueño (o admin) y antes de revisión.
  if (
    (actor.rol !== "administrador" && articulo.autorId !== actor.id) ||
    (articulo.estado !== "borrador" && articulo.estado !== "asistido_ia")
  ) {
    redirect("/dashboard/contenido");
  }

  const [fuentes, catalogo] = await Promise.all([
    fuentesDeArticulo(id),
    listarFuentes(),
  ]);

  return (
    <EditorParrafos articulo={articulo} fuentes={fuentes} catalogo={catalogo} />
  );
}
