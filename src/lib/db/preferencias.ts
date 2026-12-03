import "server-only";
import { and, arrayOverlaps, eq } from "drizzle-orm";
import { db } from "./client";
import { articuloTemas, preferencias, usuarios } from "./schema";

export async function preferenciasDe(usuarioId: string) {
  const [fila] = await db
    .select()
    .from(preferencias)
    .where(eq(preferencias.usuarioId, usuarioId));
  return (
    fila ?? { usuarioId, temas: [], notificar: true, correoVerificado: null }
  );
}

export async function guardarPreferencias(
  usuarioId: string,
  datos: { temas?: string[]; notificar?: boolean; correoVerificado?: string },
) {
  await db
    .insert(preferencias)
    .values({ usuarioId, ...datos })
    .onConflictDoUpdate({ target: preferencias.usuarioId, set: datos });
}

// Registra los temas del artículo. Devuelve false si ya estaba registrado,
// para no avisar dos veces.
export async function registrarTemasArticulo(
  articuloId: string,
  temas: string[],
) {
  const filas = await db
    .insert(articuloTemas)
    .values({ articuloId, temas })
    .onConflictDoNothing()
    .returning({ id: articuloTemas.articuloId });
  return filas.length > 0;
}

// Cuentas activas, con avisos encendidos, correo confirmado y algún tema en común.
export async function suscriptoresDe(temas: string[]) {
  if (temas.length === 0) return [];
  return db
    .select({
      id: usuarios.id,
      nombre: usuarios.nombre,
      correo: usuarios.correo,
    })
    .from(preferencias)
    .innerJoin(usuarios, eq(preferencias.usuarioId, usuarios.id))
    .where(
      and(
        eq(usuarios.activo, true),
        eq(preferencias.notificar, true),
        eq(preferencias.correoVerificado, usuarios.correo),
        arrayOverlaps(preferencias.temas, temas),
      ),
    );
}
