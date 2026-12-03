import "server-only";
import nodemailer from "nodemailer";

export interface Correo {
  para: string;
  asunto: string;
  texto: string;
  html: string;
}

// Con GMAIL_USER y GMAIL_APP_PASSWORD se envía por Gmail, que permite escribir
// a cualquier destinatario sin dominio propio (unos 500 al día).
function gmail() {
  const usuario = process.env.GMAIL_USER?.trim();
  // Google muestra la contraseña de aplicación en grupos separados por espacios.
  const clave = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  if (!usuario || !clave) return null;

  const transporte = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: usuario, pass: clave },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });

  return (correo: Correo) =>
    transporte.sendMail({
      // Gmail exige que la dirección sea la de la cuenta; solo cambia el nombre.
      from: { name: "NodoIA (no responder)", address: usuario },
      to: correo.para,
      subject: correo.asunto,
      text: correo.texto,
      html: correo.html,
    });
}

// Sin Gmail configurado, envío por la API HTTPS de Resend (Railway bloquea el SMTP saliente en los
// planes Free, Trial y Hobby). Sin RESEND_API_KEY: en desarrollo el correo se
// imprime en la consola del servidor; en producción falla, para no aparentar
// un envío que no ocurrió.
export async function enviarCorreo(correo: Correo): Promise<void> {
  const porGmail = gmail();
  if (porGmail) {
    await porGmail(correo);
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Falta RESEND_API_KEY");
    }
    console.log(
      `\n[correo no enviado: falta RESEND_API_KEY]\nPara: ${correo.para}\nAsunto: ${correo.asunto}\n\n${correo.texto}\n`,
    );
    return;
  }

  const from = process.env.EMAIL_FROM;
  if (!from) {
    throw new Error("Falta EMAIL_FROM (remitente verificado en Resend)");
  }

  // https://resend.com/docs/api-reference/emails/send-email
  const respuesta = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [correo.para],
      subject: correo.asunto,
      text: correo.texto,
      html: correo.html,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!respuesta.ok) {
    // El cuerpo trae el motivo (dominio no verificado, clave inválida...),
    // nunca la clave.
    const detalle = await respuesta.text().catch(() => "");
    throw new Error(`Resend respondió ${respuesta.status}: ${detalle}`);
  }
}

// Envío de muchos correos: Resend admite hasta 100 por llamada.
export async function enviarCorreos(correos: Correo[]): Promise<void> {
  const porGmail = gmail();
  if (porGmail) {
    // De uno en uno: un destinatario que falla no corta a los demás.
    let fallidos = 0;
    for (const correo of correos) {
      try {
        await porGmail(correo);
      } catch (error) {
        fallidos++;
        console.error("Gmail no pudo enviar un correo", error);
      }
    }
    if (fallidos > 0) {
      throw new Error(`Fallaron ${fallidos} de ${correos.length} correos`);
    }
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    // Mismo comportamiento que un envío individual (consola o error).
    for (const correo of correos) await enviarCorreo(correo);
    return;
  }

  for (let i = 0; i < correos.length; i += 100) {
    const respuesta = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(
        correos.slice(i, i + 100).map((c) => ({
          from,
          to: [c.para],
          subject: c.asunto,
          text: c.texto,
          html: c.html,
        })),
      ),
      signal: AbortSignal.timeout(15_000),
    });
    if (!respuesta.ok) {
      const detalle = await respuesta.text().catch(() => "");
      throw new Error(`Resend respondió ${respuesta.status}: ${detalle}`);
    }
  }
}
