import "server-only";
import { firmarEnlace } from "@/lib/auth/enlaces";
import { suscriptoresDe } from "@/lib/db/preferencias";
import { rutaArticulo, siteUrl } from "@/lib/seo/site";
import { enviarCorreo, enviarCorreos } from "./client";
import { correoPublicacion, correoVerificacion } from "./plantillas";

export async function enviarVerificacion(usuario: {
  id: string;
  nombre: string;
  correo: string;
}) {
  const token = firmarEnlace("verificar", usuario.id, usuario.correo);
  await enviarCorreo(
    correoVerificacion(usuario, `${siteUrl()}/verificar?token=${token}`),
  );
}

export async function avisarPublicacion(
  articulo: { slug: string; titulo: string; resumen: string },
  temas: string[],
) {
  const destinos = await suscriptoresDe(temas);
  const enlace = `${siteUrl()}${rutaArticulo(articulo.slug)}`;
  await enviarCorreos(
    destinos.map((destino) =>
      correoPublicacion(
        destino,
        { titulo: articulo.titulo, resumen: articulo.resumen, enlace },
        `${siteUrl()}/baja?token=${firmarEnlace("baja", destino.id, destino.correo)}`,
      ),
    ),
  );
}
