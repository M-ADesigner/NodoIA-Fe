"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { crearSesion, usuarioActual } from "@/lib/auth/session";
import { errorDeNombre } from "@/lib/content/nombre";
import { crearSolicitud, ponerGuardado } from "@/lib/db/extras";
import { temasValidos } from "@/lib/content/temas";
import { guardarPreferencias } from "@/lib/db/preferencias";
import {
  cambiarNombre,
  cambiarPassword,
  credencialesPorCorreo,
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

export async function guardarCuenta(
  _previo: PerfilState,
  formData: FormData,
): Promise<PerfilState> {
  const usuario = await usuarioActual();
  if (!usuario) redirect("/login");

  const nombre = String(formData.get("nombre") ?? "").trim();
  const actual = String(formData.get("actual") ?? "");
  const nueva = String(formData.get("nueva") ?? "");
  const errorNombre = errorDeNombre(nombre);
  if (errorNombre) return { error: errorNombre };

  if (nueva) {
    if (nueva.length < 8 || nueva.length > 128) {
      return { error: "La contraseña debe tener entre 8 y 128 caracteres." };
    }
    const clave = `clave:${usuario.id}`;
    const desde = new Date(Date.now() - 10 * 60 * 1000);
    if ((await intentosFallidosDesde(clave, desde)) >= 5) {
      return { error: "Demasiados intentos. Espera unos minutos." };
    }
    const credenciales = await credencialesPorCorreo(usuario.correo);
    if (
      !credenciales ||
      !(await verifyPassword(actual, credenciales.passwordHash))
    ) {
      await registrarIntentoFallido(clave, desde);
      return { error: "La contraseña actual no es correcta." };
    }
    const sesionVersion = await cambiarPassword(
      usuario.id,
      await hashPassword(nueva),
    );
    await crearSesion({ ...usuario, nombre, sesionVersion });
  }

  await cambiarNombre(usuario.id, nombre);
  revalidatePath("/perfil");
  return { ok: "Cuenta actualizada." };
}

export async function solicitarSerAutor(
  _previo: PerfilState,
  formData: FormData,
): Promise<PerfilState> {
  const usuario = await usuarioActual();
  if (!usuario) redirect("/login");
  if (usuario.rol !== "lector") {
    return { error: "Tu cuenta ya tiene un rol en el panel." };
  }
  const mensaje = String(formData.get("mensaje") ?? "")
    .trim()
    .slice(0, 500);
  await crearSolicitud(usuario.id, mensaje);
  revalidatePath("/perfil");
  return { ok: "Solicitud enviada." };
}

// Guardar o quitar un artículo de "Mis guardados".
export async function guardarEnPerfil(formData: FormData) {
  const usuario = await usuarioActual();
  if (!usuario) redirect("/login");
  const id = String(formData.get("articuloId") ?? "");
  if (!/^[0-9a-f-]{36}$/.test(id)) return;
  await ponerGuardado(usuario.id, id, formData.get("guardar") === "si");
  revalidatePath("/perfil");
  revalidatePath("/articulos/[slug]", "page");
}
