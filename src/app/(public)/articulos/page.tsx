import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/content/ArticleCard";
import { buttonClasses } from "@/components/ui/Button";
import { PageHero } from "@/components/ui/PageHero";
import { coincide, normalizar } from "@/lib/content/buscar";
import { sugerirTemas, TEMAS } from "@/lib/content/temas";
import { autoresPublicados, temasDeArticulos } from "@/lib/db/extras";
import { articulosPublicados } from "@/lib/db/queries";
import { JsonLd, listadoArticulosLd, migasDePanLd } from "@/lib/seo/json-ld";
import { construirMetadata } from "@/lib/seo/metadata";
import type { CategoriaContenido } from "@/types/content";

export const dynamic = "force-dynamic";

const DESCRIPCION =
  "Noticias, boletines y análisis del ecosistema de inteligencia artificial en Chile, publicados por la Cámara Chilena de Inteligencia Artificial.";

// El filtro es una variante de la misma página: el canonical siempre es
// /articulos para no duplicar contenido en buscadores.
export const metadata: Metadata = construirMetadata({
  title: "Artículos",
  description: DESCRIPCION,
  path: "/articulos",
});

const CATEGORIAS: CategoriaContenido[] = [
  "Artículo",
  "Boletín",
  "Noticia institucional",
];

function esCategoria(valor: unknown): valor is CategoriaContenido {
  return typeof valor === "string" && (CATEGORIAS as string[]).includes(valor);
}

// Día del calendario en Chile, comparable con el valor de <input type="date">.
function dia(iso: string) {
  return new Date(iso).toLocaleDateString("en-CA", {
    timeZone: "America/Santiago",
  });
}

const CAMPO =
  "border-border-btn text-ink min-h-11 w-full rounded-xl border bg-white px-3.5 text-[15px] outline-none focus:border-navy-700";

export default async function ArticulosPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const parametros = await props.searchParams;
  const valor = (nombre: string) => {
    const v = parametros[nombre];
    return typeof v === "string" ? v.slice(0, 100) : "";
  };
  const filtro = esCategoria(parametros.categoria)
    ? parametros.categoria
    : null;
  const q = valor("q");
  const autor = valor("autor");
  const tema = valor("tema");
  const desde = valor("desde");
  const hasta = valor("hasta");
  const orden = valor("orden") === "antiguos" ? "antiguos" : "recientes";

  const [todos, autores, temas] = await Promise.all([
    articulosPublicados(),
    autoresPublicados(),
    temasDeArticulos(),
  ]);
  const articulos = todos.filter((a) => {
    const publicado = a.publicadoEnIso ? dia(a.publicadoEnIso) : "";
    return (
      (!filtro || a.categoria === filtro) &&
      (!autor || a.autorId === autor) &&
      (!tema ||
        (temas[a.id] ?? sugerirTemas(`${a.titulo} ${a.resumen}`)).includes(
          tema,
        )) &&
      (!desde || publicado >= desde) &&
      (!hasta || publicado <= hasta) &&
      // Parecido en título y resumen, o la palabra exacta dentro del texto.
      (coincide(q, `${a.titulo} ${a.resumen}`) ||
        normalizar(a.contenido).includes(normalizar(q.trim())))
    );
  });
  // La consulta llega de más reciente a más antiguo.
  if (orden === "antiguos") articulos.reverse();

  const enlace = (categoria: CategoriaContenido | null) => {
    const consulta = new URLSearchParams(
      Object.entries({
        categoria: categoria ?? "",
        q,
        autor,
        tema,
        desde,
        hasta,
        orden: orden === "antiguos" ? orden : "",
      }).filter(([, v]) => v),
    ).toString();
    return consulta ? `/articulos?${consulta}` : "/articulos";
  };
  const chips: { label: string; href: string; activo: boolean }[] = [
    { label: "Todos", href: enlace(null), activo: filtro === null },
    ...CATEGORIAS.map((cat) => ({
      label: cat,
      href: enlace(cat),
      activo: filtro === cat,
    })),
  ];

  return (
    <main id="contenido" className="flex flex-1 flex-col">
      <JsonLd
        data={[
          migasDePanLd([
            { nombre: "Inicio", path: "/" },
            { nombre: "Artículos", path: "/articulos" },
          ]),
          listadoArticulosLd("Artículos", "/articulos", todos),
        ]}
      />
      <PageHero
        kicker="Cámara Chilena de Inteligencia Artificial"
        title="Artículos"
        description="Noticias, boletines y análisis del ecosistema de inteligencia artificial en Chile."
        align="left"
      />

      <section className="flex flex-1 flex-col bg-white">
        <div className="mx-auto w-full max-w-[1200px] px-6 py-12 sm:py-16">
          <form
            // La key vacía los campos al usar "Limpiar".
            key={JSON.stringify(parametros)}
            action="/articulos"
            role="search"
            className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          >
            {filtro && <input type="hidden" name="categoria" value={filtro} />}
            <label className="text-navy-900 flex flex-col gap-1 text-sm font-semibold sm:col-span-2 lg:col-span-3">
              Palabras clave o nombre del artículo
              <input
                type="search"
                name="q"
                defaultValue={q}
                className={CAMPO}
              />
            </label>
            <label className="text-navy-900 flex flex-col gap-1 text-sm font-semibold">
              Tema
              <select name="tema" defaultValue={tema} className={CAMPO}>
                <option value="">Todos</option>
                {TEMAS.map((t) => (
                  <option key={t.clave} value={t.clave}>
                    {t.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-navy-900 flex flex-col gap-1 text-sm font-semibold">
              Autor
              <select name="autor" defaultValue={autor} className={CAMPO}>
                <option value="">Todos</option>
                {autores.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nombre}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-navy-900 flex flex-col gap-1 text-sm font-semibold">
              Orden
              <select name="orden" defaultValue={orden} className={CAMPO}>
                <option value="recientes">Más recientes primero</option>
                <option value="antiguos">Más antiguos primero</option>
              </select>
            </label>
            <label className="text-navy-900 flex flex-col gap-1 text-sm font-semibold">
              Publicado desde
              <input
                type="date"
                name="desde"
                defaultValue={desde}
                className={CAMPO}
              />
            </label>
            <label className="text-navy-900 flex flex-col gap-1 text-sm font-semibold">
              Publicado hasta
              <input
                type="date"
                name="hasta"
                defaultValue={hasta}
                className={CAMPO}
              />
            </label>
            <div className="flex items-end gap-4">
              <button
                type="submit"
                className={buttonClasses("primary", "min-h-11 px-6 py-2")}
              >
                Buscar
              </button>
              <Link
                href="/articulos"
                className="text-navy-700 pb-3 text-sm font-semibold hover:underline"
              >
                Limpiar
              </Link>
            </div>
          </form>

          <nav aria-label="Filtrar por categoría">
            <ul className="flex flex-wrap gap-2.5">
              {chips.map((chip) => (
                <li key={chip.label}>
                  <Link
                    href={chip.href}
                    aria-current={chip.activo ? "true" : undefined}
                    className={
                      chip.activo
                        ? "bg-navy-900 border-navy-900 inline-flex min-h-11 items-center rounded-full border-[1.5px] px-5 text-[15px] font-semibold text-white"
                        : "text-navy-900 hover:border-navy-700 border-border-btn inline-flex min-h-11 items-center rounded-full border-[1.5px] bg-white px-5 text-[15px] font-semibold"
                    }
                  >
                    {chip.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <p className="mt-7 text-sm text-slate-500" aria-live="polite">
            {articulos.length}{" "}
            {articulos.length === 1 ? "artículo" : "artículos"}
            {filtro ? ` en ${filtro}` : ""}
          </p>

          {articulos.length === 0 ? (
            <p className="text-ink/60 mt-10">
              No hay artículos publicados que coincidan.
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-6">
              {articulos.map((articulo) => (
                <ArticleCard
                  key={articulo.id}
                  articulo={articulo}
                  headingLevel={2}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
