import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cerrarSesion } from "@/app/login/actions";
import { AuthCard } from "@/components/ui/AuthCard";
import { vistasPermitidas } from "@/lib/auth/roles";
import { usuarioActual } from "@/lib/auth/session";
import { preferenciasDe } from "@/lib/db/preferencias";
import { NO_INDEXAR } from "@/lib/seo/metadata";
import { AvisosForm, VerificarCorreo } from "./PerfilForms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Mi perfil", robots: NO_INDEXAR };

export default async function PerfilPage() {
  const usuario = await usuarioActual();
  if (!usuario) redirect("/login");

  const preferencias = await preferenciasDe(usuario.id);
  const panel = vistasPermitidas(usuario.rol)[0]?.href;

  return (
    <AuthCard
      titulo="Mi perfil"
      descripcion={`${usuario.nombre} · ${usuario.correo}`}
    >
      <div className="flex flex-col gap-6">
        {preferencias.correoVerificado !== usuario.correo && (
          <VerificarCorreo />
        )}
        <AvisosForm
          temas={preferencias.temas}
          notificar={preferencias.notificar}
        />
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
