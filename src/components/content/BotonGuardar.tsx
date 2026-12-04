import Link from "next/link";
import { guardarEnPerfil } from "@/app/perfil/actions";
import { buttonClasses } from "@/components/ui/Button";
import { usuarioActual } from "@/lib/auth/session";
import { estaGuardado } from "@/lib/db/extras";

export async function BotonGuardar({ articuloId }: { articuloId: string }) {
  const usuario = await usuarioActual();
  if (!usuario) {
    return (
      <Link
        href="/login"
        className="text-navy-700 mt-4 inline-block text-sm font-semibold hover:underline"
      >
        Inicia sesión para guardar este artículo
      </Link>
    );
  }
  // Si la tabla aún no existe, el artículo se sigue pudiendo leer.
  const guardado = await estaGuardado(usuario.id, articuloId).catch(
    () => false,
  );
  return (
    <form action={guardarEnPerfil} className="mt-4">
      <input type="hidden" name="articuloId" value={articuloId} />
      <input type="hidden" name="guardar" value={guardado ? "no" : "si"} />
      <button
        type="submit"
        className={buttonClasses("outline", "min-h-11 px-5 py-2")}
      >
        {guardado ? "Quitar de guardados" : "Guardar artículo"}
      </button>
    </form>
  );
}
