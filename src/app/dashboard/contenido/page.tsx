import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { ContenidoTable } from "@/components/content/ContenidoTable";
import { tienePermiso } from "@/lib/auth/roles";
import { requerirPermiso } from "@/lib/auth/session";
import { sugerirTemas } from "@/lib/content/temas";
import { temasDeArticulos } from "@/lib/db/extras";
import {
  fuentesDeArticulos,
  historialDeArticulos,
  listarArticulos,
  listarFuentes,
  listarUsuarios,
} from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export default async function ContenidoPage() {
  const actual = await requerirPermiso("ver_contenido");
  const soloLectura = !tienePermiso(actual.rol, "gestionar_contenido");
  // El autor ve solo lo suyo; el administrador y el revisor, todo.
  const [completos, usuarios, publicados] = await Promise.all([
    listarArticulos(actual.rol === "autor" ? actual.id : undefined),
    listarUsuarios(),
    temasDeArticulos(),
  ]);
  const temas = Object.fromEntries(
    completos.map((a) => [
      a.id,
      publicados[a.id] ?? sugerirTemas(`${a.titulo} ${a.resumen}`),
    ]),
  );
  // Quien solo mira estados no recibe el texto, las fuentes ni el historial.
  const articulos = soloLectura
    ? completos.map((a) => ({ ...a, contenido: "" }))
    : completos;
  const ids = soloLectura ? [] : articulos.map((a) => a.id);
  const [historial, fuentes, catalogo] = await Promise.all([
    historialDeArticulos(ids),
    fuentesDeArticulos(ids),
    soloLectura ? [] : listarFuentes(),
  ]);
  const usuariosPorId = Object.fromEntries(
    usuarios.map((usuario) => [usuario.id, usuario]),
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-navy-700 text-sm font-bold tracking-widest uppercase">
            Contenido
          </p>
          <h1 className="font-heading text-ink text-3xl font-bold sm:text-4xl">
            {soloLectura ? "Estado de los artículos" : "Mi contenido"}
          </h1>
        </div>
      </div>

      {!soloLectura && (
        <div className="border-primary/30 bg-primary/10 rounded-medium shadow-nav flex flex-col items-start gap-4 border border-dashed px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lime-ink mb-1 text-xs font-bold tracking-widest uppercase">
              Asistente de IA
            </p>
            <p className="text-ink text-base">
              Genera un borrador con fuentes académicas a partir de un tema.
            </p>
          </div>
          <Link
            href="/dashboard/generador"
            className={buttonClasses("outline", "shrink-0")}
          >
            Generar
          </Link>
        </div>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="font-heading text-ink text-xl font-bold sm:text-2xl">
          Artículos
        </h2>
        <ContenidoTable
          articulos={articulos}
          usuariosPorId={usuariosPorId}
          historial={historial}
          fuentes={fuentes}
          catalogo={catalogo}
          puedeEliminar={actual.rol === "administrador"}
          soloLectura={soloLectura}
          temas={temas}
        />
      </section>
    </div>
  );
}
