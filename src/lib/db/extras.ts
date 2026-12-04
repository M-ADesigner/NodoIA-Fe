import "server-only";
import { and, count, desc, eq, inArray } from "drizzle-orm";
import { db } from "./client";
import {
  articulos,
  articuloTemas,
  ediciones,
  generaciones,
  guardados,
  revisiones,
  roles,
  solicitudes,
  traducciones,
  usuarios,
} from "./schema";

// ---- Temas y autores, para los filtros
export async function temasDeArticulos(): Promise<Record<string, string[]>> {
  const filas = await db.select().from(articuloTemas);
  return Object.fromEntries(filas.map((f) => [f.articuloId, f.temas]));
}

export async function autoresPublicados() {
  return db
    .selectDistinct({ id: usuarios.id, nombre: usuarios.nombre })
    .from(articulos)
    .innerJoin(usuarios, eq(articulos.autorId, usuarios.id))
    .where(eq(articulos.estado, "publicado"))
    .orderBy(usuarios.nombre);
}

// ---- Registro para el historial
export async function registrarGeneracion(
  articuloId: string,
  pedido: string,
  enfoque: string,
) {
  await db.insert(generaciones).values({ articuloId, pedido, enfoque });
}

export async function registrarEdicion(articuloId: string, usuarioId: string) {
  await db.insert(ediciones).values({ articuloId, usuarioId });
}

export async function datosHistorial() {
  const [lista, pedidos, cambios, estados, personas] = await Promise.all([
    db.select().from(articulos),
    db.select().from(generaciones),
    db.select().from(ediciones),
    db.select().from(revisiones),
    db.select({ id: usuarios.id, nombre: usuarios.nombre }).from(usuarios),
  ]);
  return { lista, pedidos, cambios, estados, personas };
}

// ---- Solicitudes para ser autor
export async function ultimaSolicitud(usuarioId: string) {
  const [fila] = await db
    .select()
    .from(solicitudes)
    .where(eq(solicitudes.usuarioId, usuarioId))
    .orderBy(desc(solicitudes.creadoEn))
    .limit(1);
  return fila;
}

export async function crearSolicitud(usuarioId: string, mensaje: string) {
  if ((await ultimaSolicitud(usuarioId))?.estado === "pendiente") return;
  await db.insert(solicitudes).values({ usuarioId, mensaje });
}

export async function solicitudesPendientes() {
  const [fila] = await db
    .select({ n: count() })
    .from(solicitudes)
    .where(eq(solicitudes.estado, "pendiente"));
  return fila?.n ?? 0;
}

export async function listarSolicitudes() {
  return db
    .select({
      id: solicitudes.id,
      nombre: usuarios.nombre,
      correo: usuarios.correo,
      mensaje: solicitudes.mensaje,
      estado: solicitudes.estado,
      creadoEn: solicitudes.creadoEn,
      resueltoEn: solicitudes.resueltoEn,
    })
    .from(solicitudes)
    .innerJoin(usuarios, eq(solicitudes.usuarioId, usuarios.id))
    .orderBy(desc(solicitudes.creadoEn));
}

export async function resolverSolicitud(
  id: string,
  aprobar: boolean,
  adminId: string,
) {
  await db.transaction(async (tx) => {
    const [solicitud] = await tx
      .update(solicitudes)
      .set({
        estado: aprobar ? "aprobada" : "rechazada",
        resueltoPor: adminId,
        resueltoEn: new Date(),
      })
      .where(and(eq(solicitudes.id, id), eq(solicitudes.estado, "pendiente")))
      .returning({ usuarioId: solicitudes.usuarioId });
    if (!solicitud || !aprobar) return;

    const claves = await tx.select().from(roles);
    const rol = (clave: string) => claves.find((r) => r.clave === clave)!.id;
    // Solo asciende a un lector: no toca cuentas que ya tengan otro rol.
    await tx
      .update(usuarios)
      .set({ rolId: rol("autor") })
      .where(
        and(
          eq(usuarios.id, solicitud.usuarioId),
          eq(usuarios.rolId, rol("lector")),
        ),
      );
  });
}

// ---- Artículos guardados
const esGuardado = (usuarioId: string, articuloId: string) =>
  and(eq(guardados.usuarioId, usuarioId), eq(guardados.articuloId, articuloId));

export async function estaGuardado(usuarioId: string, articuloId: string) {
  const filas = await db
    .select({ id: guardados.articuloId })
    .from(guardados)
    .where(esGuardado(usuarioId, articuloId));
  return filas.length > 0;
}

export async function ponerGuardado(
  usuarioId: string,
  articuloId: string,
  guardar: boolean,
) {
  if (guardar) {
    await db
      .insert(guardados)
      .values({ usuarioId, articuloId })
      .onConflictDoNothing();
  } else {
    await db.delete(guardados).where(esGuardado(usuarioId, articuloId));
  }
}

export async function guardadosDe(usuarioId: string) {
  return db
    .select({
      id: articulos.id,
      slug: articulos.slug,
      titulo: articulos.titulo,
    })
    .from(guardados)
    .innerJoin(articulos, eq(guardados.articuloId, articulos.id))
    .where(
      and(
        eq(guardados.usuarioId, usuarioId),
        inArray(articulos.estado, ["publicado"]),
      ),
    )
    .orderBy(desc(guardados.creadoEn));
}

// ---- Traducciones en caché
export async function traduccionGuardada(
  articuloId: string,
  idioma: string,
  parte: number,
) {
  const [fila] = await db
    .select({ textos: traducciones.textos })
    .from(traducciones)
    .where(
      and(
        eq(traducciones.articuloId, articuloId),
        eq(traducciones.idioma, idioma),
        eq(traducciones.parte, parte),
      ),
    );
  return fila?.textos;
}

export async function guardarTraduccion(
  articuloId: string,
  idioma: string,
  parte: number,
  textos: string[],
) {
  await db
    .insert(traducciones)
    .values({ articuloId, idioma, parte, textos })
    .onConflictDoNothing();
}
