import Link from "next/link";
import { AuthCard } from "@/components/ui/AuthCard";
import { Button } from "@/components/ui/Button";

// Pantalla de los enlaces que llegan por correo: confirmar y dar de baja.
export function ConfirmarEnlace({
  titulo,
  descripcion,
  boton,
  hecho,
  accion,
  params,
}: {
  titulo: string;
  descripcion: string;
  boton: string;
  hecho: string;
  accion: (formData: FormData) => Promise<void>;
  params: Record<string, string | string[] | undefined>;
}) {
  const token = typeof params.token === "string" ? params.token : "";
  const mensaje =
    params.estado === "ok"
      ? hecho
      : params.estado === "error" || !token
        ? "El enlace no es válido o venció."
        : null;

  return (
    <AuthCard titulo={titulo} descripcion={mensaje ?? descripcion}>
      {!mensaje && (
        <form action={accion}>
          <input type="hidden" name="token" value={token} />
          <Button type="submit" className="w-full">
            {boton}
          </Button>
        </form>
      )}
      <Link
        href="/perfil"
        className="text-navy-700 mt-6 inline-flex text-[15px] font-semibold hover:underline"
      >
        Ir a mi perfil
      </Link>
    </AuthCard>
  );
}
