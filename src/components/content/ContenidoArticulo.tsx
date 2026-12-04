import { leerContenido, type Bloque } from "@/lib/content/secciones";

// Muestra el contenido con sus secciones y la fuente de cada párrafo.
export function ContenidoArticulo({ contenido }: { contenido: string }) {
  return <BloquesArticulo bloques={leerContenido(contenido)} />;
}

export function BloquesArticulo({ bloques }: { bloques: Bloque[] }) {
  return bloques.map((bloque, i) =>
    bloque.tipo === "titulo" ? (
      <h2
        key={i}
        className="font-heading text-navy-800 mt-10 text-2xl font-bold"
      >
        {bloque.texto}
      </h2>
    ) : (
      <p
        key={i}
        className="mt-5 text-[17px] leading-relaxed whitespace-pre-line text-slate-700"
      >
        {bloque.texto}
        {bloque.fuente && (
          <>
            {" "}
            <a
              href={bloque.fuente}
              target="_blank"
              rel="noopener noreferrer"
              className="text-navy-700 text-sm font-semibold whitespace-nowrap hover:underline"
            >
              [Ver fuente]
            </a>
          </>
        )}
      </p>
    ),
  );
}
