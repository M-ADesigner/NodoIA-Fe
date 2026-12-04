import { Button } from "@/components/ui/Button";
import { requerirPermiso } from "@/lib/auth/session";
import { fechaHora } from "@/lib/content/fechaHora";
import { listarSolicitudes } from "@/lib/db/extras";
import { resolver } from "./actions";

export const dynamic = "force-dynamic";

export default async function SolicitudesPage() {
  await requerirPermiso("gestionar_usuarios");
  const todas = await listarSolicitudes();
  // Las pendientes primero.
  todas.sort(
    (a, b) =>
      Number(b.estado === "pendiente") - Number(a.estado === "pendiente"),
  );

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-ink text-3xl font-bold">
        Solicitudes para ser autor
      </h1>
      {todas.length === 0 && (
        <p className="text-ink/60">No hay solicitudes todavía.</p>
      )}
      <ul className="flex flex-col gap-4">
        {todas.map((s) => (
          <li
            key={s.id}
            className="border-border shadow-nav rounded-medium flex flex-col gap-3 border bg-white px-6 py-5"
          >
            <div>
              <p className="text-ink font-bold">{s.nombre}</p>
              <p className="text-ink/60 text-sm">
                {s.correo} · pedida el {fechaHora(s.creadoEn)}
              </p>
            </div>
            {s.mensaje && (
              <p className="text-ink/80 text-sm whitespace-pre-line">
                {s.mensaje}
              </p>
            )}
            {s.estado === "pendiente" ? (
              <form action={resolver} className="flex gap-3">
                <input type="hidden" name="id" value={s.id} />
                <Button type="submit" name="decision" value="aprobar">
                  Aprobar
                </Button>
                <Button
                  type="submit"
                  name="decision"
                  value="rechazar"
                  variant="outline"
                >
                  Rechazar
                </Button>
              </form>
            ) : (
              <p className="text-sm font-semibold">
                {s.estado === "aprobada" ? "Aprobada" : "Rechazada"}
                {s.resueltoEn ? ` el ${fechaHora(s.resueltoEn)}` : ""}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
