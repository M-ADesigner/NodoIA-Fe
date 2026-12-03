"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { hashPassword } from "@/lib/auth/password";
import { crearSesion } from "@/lib/auth/session";
import {
  correoEnUso,
  credencialesPorCorreo,
  insertarUsuario,
  intentosFallidosDesde,
  registrarIntentoFallido,
} from "@/lib/db/queries";
import { enviarVerificacion } from "@/lib/email/avisos";

export type RegistroState = { error?: string };

const CORREO_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGISTROS_MAX = 5;
const VENTANA_MS = 10 * 60 * 1000;

export async function registrarse(
  _previo: RegistroState,
  formData: FormData,
): Promise<RegistroState> {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const correo = String(formData.get("correo") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (nombre.length < 2 || nombre.length > 80) {
    return { error: "El nombre debe tener entre 2 y 80 caracteres." };
  }
  // El nombre va en correos: sin enlaces, para que no sirva para enviar spam.
  if (/[<>\r\n]|:\/\/|www\./i.test(nombre)) {
    return { error: "El nombre no puede incluir enlaces ni símbolos < >." };
  }
  if (!CORREO_RE.test(correo) || correo.length > 254) {
    return { error: "Ingresa un correo válido." };
  }
  if (password.length < 8 || password.length > 128) {
    return { error: "La contraseña debe tener entre 8 y 128 caracteres." };
  }

  // Límite por dirección IP, para frenar registros masivos.
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim();
  const clave = `registro:${ip ?? "sin-ip"}`;
  const desde = new Date(Date.now() - VENTANA_MS);
  if ((await intentosFallidosDesde(clave, desde)) >= REGISTROS_MAX) {
    return { error: "Demasiados registros. Espera unos minutos." };
  }
  await registrarIntentoFallido(clave, desde);

  if (await correoEnUso(correo)) {
    return {
      error:
        "Ya existe una cuenta con ese correo. Ingresa o recupera tu contraseña.",
    };
  }

  try {
    // El rol se fija aquí: nunca se toma del formulario.
    await insertarUsuario({
      nombre,
      correo,
      rol: "lector",
      passwordHash: await hashPassword(password),
    });
  } catch (error) {
    console.error("No se pudo registrar", error);
    return { error: "No se pudo crear la cuenta. Inténtalo más tarde." };
  }

  const creado = await credencialesPorCorreo(correo);
  if (!creado) return { error: "No se pudo crear la cuenta." };
  await crearSesion({ ...creado.usuario, sesionVersion: creado.sesionVersion });

  after(async () => {
    try {
      await enviarVerificacion(creado.usuario);
    } catch (error) {
      console.error("No se pudo enviar la verificación", error);
    }
  });

  redirect("/perfil?nuevo=1");
}
