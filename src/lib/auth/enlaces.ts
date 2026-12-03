import { createHmac, timingSafeEqual } from "node:crypto";

// Enlaces firmados para confirmar correo y darse de baja. No sirven como sesión.
type Proposito = "verificar" | "baja";

const VIGENCIA_MS: Record<Proposito, number> = {
  verificar: 24 * 60 * 60 * 1000,
  baja: 365 * 24 * 60 * 60 * 1000,
};

function firma(datos: string) {
  const secreto = process.env.AUTH_SECRET;
  if (!secreto || secreto.length < 32) {
    throw new Error("Falta AUTH_SECRET (mínimo 32 caracteres)");
  }
  return createHmac("sha256", `enlaces:${secreto}`)
    .update(datos)
    .digest("base64url");
}

export function firmarEnlace(
  proposito: Proposito,
  usuarioId: string,
  correo: string,
) {
  const datos = Buffer.from(
    JSON.stringify([
      proposito,
      usuarioId,
      correo,
      Date.now() + VIGENCIA_MS[proposito],
    ]),
  ).toString("base64url");
  return `${datos}.${firma(datos)}`;
}

export function leerEnlace(proposito: Proposito, token: string) {
  const [datos, recibida] = token.split(".");
  if (!datos || !recibida) return null;
  const esperada = Buffer.from(firma(datos));
  const real = Buffer.from(recibida);
  if (esperada.length !== real.length || !timingSafeEqual(esperada, real)) {
    return null;
  }
  const [p, usuarioId, correo, expira] = JSON.parse(
    Buffer.from(datos, "base64url").toString(),
  );
  if (p !== proposito || Date.now() > expira) return null;
  return { usuarioId: String(usuarioId), correo: String(correo) };
}
