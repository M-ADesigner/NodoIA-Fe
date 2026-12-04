"use server";

import { revalidatePath } from "next/cache";
import { requerirPermiso } from "@/lib/auth/session";
import { normalizarUrl, type FuenteEntrada } from "@/lib/content/fuentes";
import { componerContenido } from "@/lib/content/secciones";
import { slugify } from "@/lib/content/slug";
import { registrarGeneracion } from "@/lib/db/extras";
import {
  cambiarEstadoArticulo,
  insertarArticulo,
  reemplazarFuentesDeArticulo,
  slugEnUso,
} from "@/lib/db/queries";

export type EnfoqueRedaccion = "divulgacion" | "tecnico";

export interface FilaGeneradaInput {
  seccion: string;
  texto: string;
  fuente_url: string;
  aprobado: boolean;
}

export interface FuenteGeneradaInput {
  origen: string;
  titulo: string;
  url: string;
}

export type GuardarGeneradoState = {
  ok?: boolean;
  error?: string;
};

async function slugDisponible(titulo: string) {
  const base = slugify(titulo) || "articulo";
  let slug = base;
  for (let n = 2; await slugEnUso(slug); n++) slug = `${base}-${n}`;
  return slug;
}

export async function guardarArticuloGenerado(datos: {
  titulo: string;
  resumen: string;
  enfoque?: EnfoqueRedaccion;
  pedido?: string;
  filas: FilaGeneradaInput[];
  fuentes: FuenteGeneradaInput[];
}): Promise<GuardarGeneradoState> {
  const actor = await requerirPermiso("gestionar_contenido");

  const titulo = datos.titulo.trim().slice(0, 160);
  if (titulo.length < 5) {
    return { error: "El título generado es demasiado corto." };
  }

  const filasActivas = datos.filas.filter((f) => f.texto.trim().length > 0);
  if (filasActivas.length === 0) {
    return { error: "No hay párrafos válidos para guardar." };
  }

  const enfoque: EnfoqueRedaccion = datos.enfoque ?? "divulgacion";

  const resumenBruto =
    datos.resumen.trim() || filasActivas[0]?.texto.trim() || titulo;
  const resumen =
    resumenBruto.length >= 10
      ? resumenBruto.slice(0, 400)
      : `${resumenBruto} — Artículo generado con asistencia de IA.`.slice(
          0,
          400,
        );

  const contenido = componerContenido(filasActivas).slice(0, 50_000);

  const fuentesValidas: FuenteEntrada[] = [];
  const urlsVistas = new Set<string>();
  for (const f of datos.fuentes) {
    const urlNorm = normalizarUrl(f.url);
    if (!urlNorm || urlsVistas.has(urlNorm)) continue;
    urlsVistas.add(urlNorm);
    const tituloFuente = f.titulo.trim().slice(0, 200);
    if (tituloFuente.length < 3) continue;
    fuentesValidas.push({
      titulo: tituloFuente,
      url: urlNorm,
      tipo: "Estudio",
      organismo: f.origen.trim().slice(0, 120) || undefined,
    });
    if (fuentesValidas.length >= 20) break;
  }

  const notaHistorial =
    enfoque === "divulgacion"
      ? "Borrador de divulgación general generado desde NodoIA."
      : "Borrador técnico generado desde NodoIA.";

  try {
    const articuloId = await insertarArticulo({
      titulo,
      categoria: "Artículo",
      resumen,
      contenido,
      slug: await slugDisponible(titulo),
      autorId: actor.id,
    });

    // Marca el registro en historial como asistido por IA
    await cambiarEstadoArticulo(
      articuloId,
      "borrador",
      "asistido_ia",
      actor.id,
      notaHistorial,
    );

    // Para el historial; si falla, el borrador igual queda guardado.
    const pedido = String(datos.pedido ?? "")
      .trim()
      .slice(0, 2000);
    if (pedido) {
      await registrarGeneracion(articuloId, pedido, enfoque).catch((error) =>
        console.error("No se pudo registrar la generación", error),
      );
    }

    if (fuentesValidas.length > 0) {
      await reemplazarFuentesDeArticulo(articuloId, fuentesValidas, actor.id);
    }
  } catch {
    return {
      error: "No se pudo guardar el borrador generado en la base de datos.",
    };
  }

  revalidatePath("/dashboard/contenido");
  return { ok: true };
}
