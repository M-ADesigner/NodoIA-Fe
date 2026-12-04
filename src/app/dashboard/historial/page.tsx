import { EstadoBadge, etiquetaEstado } from "@/components/content/EstadoBadge";
import { Button } from "@/components/ui/Button";
import { requerirPermiso } from "@/lib/auth/session";
import { coincide } from "@/lib/content/buscar";
import { fechaHora } from "@/lib/content/fechaHora";
import { datosHistorial } from "@/lib/db/extras";

export const dynamic = "force-dynamic";

type Evento = { fecha: Date; texto: string; detalle?: string };

export default async function HistorialPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requerirPermiso("gestionar_usuarios");
  const { q } = await props.searchParams;
  const consulta = typeof q === "string" ? q : "";

  const { lista, pedidos, cambios, estados, personas } = await datosHistorial();
  const nombres = new Map(personas.map((p) => [p.id, p.nombre]));
  const quien = (id: string | null) =>
    (id && nombres.get(id)) || "Cuenta eliminada";

  const articulos = lista
    .map((articulo) => {
      const pedido = pedidos.find((p) => p.articuloId === articulo.id);
      const eventos: Evento[] = [
        {
          fecha: articulo.creadoEn,
          texto: `${quien(articulo.autorId)} creó el artículo`,
        },
        ...(pedido
          ? [
              {
                fecha: pedido.creadoEn,
                texto: `${quien(articulo.autorId)} lo generó con IA (enfoque ${pedido.enfoque === "tecnico" ? "técnico" : "divulgación"})`,
                detalle: `Texto pedido: «${pedido.pedido}»`,
              },
            ]
          : []),
        ...cambios
          .filter((c) => c.articuloId === articulo.id)
          .map((c) => ({
            fecha: c.creadoEn,
            texto: `${quien(c.usuarioId)} editó el contenido`,
          })),
        ...estados
          .filter((r) => r.articuloId === articulo.id)
          .map((r) => ({
            fecha: r.creadoEn,
            texto: `${quien(r.usuarioId)} lo pasó de ${etiquetaEstado(r.estadoAnterior)} a ${etiquetaEstado(r.estadoNuevo)}`,
            detalle: r.comentario ?? undefined,
          })),
      ].sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
      return { articulo, eventos, ultimo: eventos.at(-1)!.fecha };
    })
    .filter(({ articulo, eventos }) =>
      coincide(
        consulta,
        [
          articulo.titulo,
          ...eventos.map((e) => `${e.texto} ${e.detalle ?? ""}`),
        ].join(" "),
      ),
    )
    .sort((a, b) => b.ultimo.getTime() - a.ultimo.getTime());

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-ink text-3xl font-bold">Historial</h1>
      <form className="flex flex-wrap gap-3">
        <input
          type="search"
          name="q"
          defaultValue={consulta}
          placeholder="Buscar por artículo, persona o texto pedido"
          aria-label="Buscar en el historial"
          className="border-border text-ink focus:border-navy-700 min-h-11 w-full max-w-md rounded-xl border bg-white px-3.5 text-sm outline-none"
        />
        <Button type="submit" variant="outline">
          Buscar
        </Button>
      </form>
      {articulos.length === 0 && (
        <p className="text-ink/60">No hay resultados.</p>
      )}
      {articulos.map(({ articulo, eventos, ultimo }) => (
        <details
          key={articulo.id}
          className="border-border shadow-nav rounded-medium border bg-white px-6 py-4"
        >
          <summary className="cursor-pointer">
            <span className="text-ink mr-2 font-bold">{articulo.titulo}</span>
            <EstadoBadge estado={articulo.estado} />
            <span className="text-ink/55 block text-sm">
              {quien(articulo.autorId)} · último movimiento {fechaHora(ultimo)}
            </span>
          </summary>
          <ol className="border-border mt-4 flex flex-col gap-3 border-t pt-4 text-sm">
            {eventos.map((evento, i) => (
              <li key={i}>
                <p className="text-ink">
                  <span className="text-ink/55">
                    {fechaHora(evento.fecha)} ·{" "}
                  </span>
                  {evento.texto}
                </p>
                {evento.detalle && (
                  <p className="border-border text-ink/70 mt-1 border-l-2 pl-3 whitespace-pre-line">
                    {evento.detalle}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </details>
      ))}
    </div>
  );
}
