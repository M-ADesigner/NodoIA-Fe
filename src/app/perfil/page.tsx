import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cerrarSesion } from "@/app/login/actions";
import { AuthCard } from "@/components/ui/AuthCard";
import { ROL_LABEL, vistasPermitidas } from "@/lib/auth/roles";
import { usuarioActual } from "@/lib/auth/session";
import { guardadosDe, ultimaSolicitud } from "@/lib/db/extras";
import { preferenciasDe } from "@/lib/db/preferencias";
import { NO_INDEXAR } from "@/lib/seo/metadata";
import { rutaArticulo } from "@/lib/seo/site";
import { guardarEnPerfil } from "./actions";
import {
  AvisosForm,
  CuentaForm,
  SolicitudForm,
  VerificarCorreo,
} from "./PerfilForms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Mi perfil", robots: NO_INDEXAR };

export default async function PerfilPage() {
  const usuario = await usuarioActual();
  if (!usuario) redirect("/login");

  const [preferencias, guardados, solicitud] = await Promise.all([
    preferenciasDe(usuario.id),
    guardadosDe(usuario.id),
    ultimaSolicitud(usuario.id),
  ]);
  const panel = vistasPermitidas(usuario.rol)[0]?.href;

  return (
    <AuthCard
      titulo="Mi perfil"
      descripcion={`${usuario.nombre} · ${usuario.correo} · ${ROL_LABEL[usuario.rol]}`}
    >
      <div className="flex flex-col gap-6">
        {preferencias.correoVerificado !== usuario.correo && (
          <VerificarCorreo />
        )}
        <CuentaForm nombre={usuario.nombre} />
        <AvisosForm
          temas={preferencias.temas}
          notificar={preferencias.notificar}
        />

        <section className="border-border flex flex-col gap-2 border-t pt-4">
          <h2 className="text-ink font-bold">Mis guardados</h2>
          {guardados.length === 0 && (
            <p className="text-sm text-slate-600">
              Aún no guardas artículos. Usa «Guardar» al leer uno.
            </p>
          )}
          <ul className="flex flex-col gap-2 text-sm">
            {guardados.map((articulo) => (
              <li
                key={articulo.id}
                className="flex items-start justify-between gap-3"
              >
                <Link
                  href={rutaArticulo(articulo.slug)}
                  className="text-navy-700 font-semibold hover:underline"
                >
                  {articulo.titulo}
                </Link>
                <form action={guardarEnPerfil}>
                  <input type="hidden" name="articuloId" value={articulo.id} />
                  <button
                    type="submit"
                    className="text-red-700 hover:underline"
                  >
                    Quitar
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>

        {usuario.rol === "lector" && (
          <section className="border-border flex flex-col gap-3 border-t pt-4">
            <h2 className="text-ink font-bold">Quiero publicar</h2>
            {solicitud?.estado === "pendiente" ? (
              <p role="status" className="text-sm text-slate-600">
                Tu solicitud para ser autor está en revisión.
              </p>
            ) : (
              <>
                {solicitud?.estado === "rechazada" && (
                  <p className="text-sm text-slate-600">
                    Tu solicitud anterior no fue aprobada. Puedes enviar otra.
                  </p>
                )}
                <SolicitudForm />
              </>
            )}
          </section>
        )}
        <div className="border-border flex flex-wrap items-center gap-5 border-t pt-4 text-[15px] font-semibold">
          <Link href="/articulos" className="text-navy-700 hover:underline">
            Ver artículos
          </Link>
          {panel && (
            <Link href={panel} className="text-navy-700 hover:underline">
              Ir al panel
            </Link>
          )}
          <form action={cerrarSesion}>
            <button type="submit" className="text-navy-700 hover:underline">
              Cerrar sesión
            </button>
          </form>
        </div>
      </div>
    </AuthCard>
  );
}
