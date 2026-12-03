"use server";

import { redirect } from "next/navigation";
import { leerEnlace } from "@/lib/auth/enlaces";
import { guardarPreferencias } from "@/lib/db/preferencias";
import { usuarioActivoPorCorreo } from "@/lib/db/queries";

export async function confirmarCorreo(formData: FormData) {
  const datos = leerEnlace("verificar", String(formData.get("token") ?? ""));
  const usuario = datos && (await usuarioActivoPorCorreo(datos.correo));
  if (!datos || usuario?.id !== datos.usuarioId)
    redirect("/verificar?estado=error");
  await guardarPreferencias(datos.usuarioId, {
    correoVerificado: datos.correo,
  });
  redirect("/verificar?estado=ok");
}

export async function darDeBaja(formData: FormData) {
  const datos = leerEnlace("baja", String(formData.get("token") ?? ""));
  const usuario = datos && (await usuarioActivoPorCorreo(datos.correo));
  if (!datos || usuario?.id !== datos.usuarioId) redirect("/baja?estado=error");
  await guardarPreferencias(datos.usuarioId, { notificar: false });
  redirect("/baja?estado=ok");
}
