"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { usuarioActual } from "@/lib/auth/session";
import { temasValidos } from "@/lib/content/temas";
import { guardarPreferencias } from "@/lib/db/preferencias";
import {
  intentosFallidosDesde,
  registrarIntentoFallido,
} from "@/lib/db/queries";
import { enviarVerificacion } from "@/lib/email/avisos";

export type PerfilState = { ok?: string; error?: string };

export async function guardarAvisos(
  _previo: PerfilState,
  formData: FormData,
): Promise<PerfilState> {
  // El usuario sale de la sesión: nadie puede editar las preferencias de otro.
  const usuario = await usuarioActual();
  if (!usuario) redirect("/login");

  try {
    await guardarPreferencias(usuario.id, {
      temas: temasValidos(formData.getAll("temas")),
      notificar: formData.get("notificar") === "on",
    });
  } catch {
    return { error: "No se pudieron guardar los cambios." };
  }
  revalidatePath("/perfil");
  return { ok: "Preferencias guardadas." };
}

export async function reenviarVerificacion(): Promise<PerfilState> {
  const usuario = await usuarioActual();
  if (!usuario) redirect("/login");

  const clave = `verificar:${usuario.correo}`;
  const desde = new Date(Date.now() - 10 * 60 * 1000);
  if ((await intentosFallidosDesde(clave, desde)) >= 3) {
    return { error: "Espera unos minutos antes de pedir otro correo." };
  }
  await registrarIntentoFallido(clave, desde);

  try {
    await enviarVerificacion(usuario);
  } catch (error) {
    console.error("No se pudo enviar la verificación", error);
    return { error: "No se pudo enviar el correo. Inténtalo más tarde." };
  }
  return { ok: "Correo enviado. Revisa también la carpeta de spam." };
}
