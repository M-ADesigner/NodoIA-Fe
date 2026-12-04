import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { vistasPermitidas } from "@/lib/auth/roles";
import { usuarioActual } from "@/lib/auth/session";
import { HAZTE_SOCIO_URL } from "@/lib/seo/site";

// Sin sesión: "Hazte socio". Con sesión: el panel (si su rol tiene) o el perfil.
export async function BotonCuenta({
  variante = "primary",
  className = "",
  cabecera = false,
}: {
  variante?: Parameters<typeof buttonClasses>[0];
  className?: string;
  /** En la cabecera se ofrece además "Iniciar sesión" o "Mi perfil". */
  cabecera?: boolean;
}) {
  const usuario = await usuarioActual();
  const panel = usuario ? vistasPermitidas(usuario.rol)[0]?.href : undefined;
  const secundario = !usuario
    ? { href: "/login", texto: "Iniciar sesión" }
    : panel
      ? { href: "/perfil", texto: "Mi perfil" }
      : null;

  const boton = (
    <Link
      href={usuario ? (panel ?? "/perfil") : HAZTE_SOCIO_URL}
      className={buttonClasses(variante, className)}
    >
      {usuario ? (panel ? "Dashboard" : "Mi perfil") : "Hazte socio"}
    </Link>
  );
  if (!cabecera || !secundario) return boton;

  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <Link
        href={secundario.href}
        className="text-navy-900 text-[15px] font-semibold whitespace-nowrap hover:underline"
      >
        {secundario.texto}
      </Link>
      {boton}
    </div>
  );
}
