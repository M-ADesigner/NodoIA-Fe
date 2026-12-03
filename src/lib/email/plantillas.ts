import type { Correo } from "./client";

const escapar = (texto: string) =>
  texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function correoRestablecimiento(
  destino: { nombre: string; correo: string },
  enlace: string,
): Correo {
  const texto = [
    `Hola ${destino.nombre},`,
    "",
    "Recibimos una solicitud para restablecer tu contraseña de tu cuenta CCHIA.",
    "Usa este enlace (vale 1 hora y solo funciona una vez):",
    "",
    enlace,
    "",
    "Si no fuiste tú, ignora este correo: tu contraseña no cambiará.",
  ].join("\n");

  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#14213d">
<p>Hola ${escapar(destino.nombre)},</p>
<p>Recibimos una solicitud para restablecer tu contraseña de tu cuenta CCHIA.</p>
<p><a href="${escapar(enlace)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#0e2a4d;color:#ffffff;text-decoration:none;font-weight:600">Restablecer contraseña</a></p>
<p style="color:#475569">El enlace vale 1 hora y solo funciona una vez. Si no fuiste tú, ignora este correo: tu contraseña no cambiará.</p>
</div>`;

  return {
    para: destino.correo,
    asunto: "Restablece tu contraseña · CCHIA",
    texto,
    html,
  };
}

// Correo con un saludo, unas líneas y un botón.
function correoConBoton(datos: {
  para: string;
  nombre: string;
  asunto: string;
  lineas: string[];
  boton: string;
  enlace: string;
  baja?: string;
}): Correo {
  const texto = [
    `Hola ${datos.nombre},`,
    "",
    ...datos.lineas,
    "",
    datos.enlace,
    ...(datos.baja ? ["", `Dejar de recibir avisos: ${datos.baja}`] : []),
  ].join("\n");

  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#14213d">
<p>Hola ${escapar(datos.nombre)},</p>
${datos.lineas.map((l) => `<p>${escapar(l)}</p>`).join("")}
<p><a href="${escapar(datos.enlace)}" style="display:inline-block;padding:12px 24px;border-radius:999px;background:#0e2a4d;color:#ffffff;text-decoration:none;font-weight:600">${escapar(datos.boton)}</a></p>
${datos.baja ? `<p style="color:#475569;font-size:13px"><a href="${escapar(datos.baja)}">Dejar de recibir avisos</a></p>` : ""}
</div>`;

  return { para: datos.para, asunto: datos.asunto, texto, html };
}

export function correoVerificacion(
  destino: { nombre: string; correo: string },
  enlace: string,
): Correo {
  return correoConBoton({
    para: destino.correo,
    nombre: destino.nombre,
    asunto: "Confirma tu correo · CCHIA",
    lineas: [
      "Confirma tu correo para recibir avisos de nuevas publicaciones.",
      "El enlace vale 24 horas. Si no creaste esta cuenta, ignora este mensaje.",
    ],
    boton: "Confirmar correo",
    enlace,
  });
}

export function correoPublicacion(
  destino: { nombre: string; correo: string },
  articulo: { titulo: string; resumen: string; enlace: string },
  baja: string,
): Correo {
  return correoConBoton({
    para: destino.correo,
    nombre: destino.nombre,
    asunto: `Nueva publicación: ${articulo.titulo}`,
    lineas: [articulo.titulo, articulo.resumen],
    boton: "Leer publicación",
    enlace: articulo.enlace,
    baja,
  });
}
