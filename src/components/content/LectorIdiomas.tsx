"use client";

import { useRef, useState } from "react";
import { BloquesArticulo } from "@/components/content/ContenidoArticulo";
import { IDIOMAS, partesDeArticulo } from "@/lib/content/idiomas";
import { leerContenido } from "@/lib/content/secciones";

const pausa = (segundos: number) =>
  new Promise((listo) => setTimeout(listo, segundos * 1000));

// Muestra el artículo en español y, a pedido, lo traduce trozo a trozo.
export function LectorIdiomas({
  slug,
  titulo,
  resumen,
  contenido,
  conResumen,
}: {
  slug: string;
  titulo: string;
  resumen: string;
  contenido: string;
  conResumen: boolean;
}) {
  const [idioma, setIdioma] = useState("es");
  const [textos, setTextos] = useState<string[]>([]);
  const [aviso, setAviso] = useState("");
  // Cambiar de idioma deja sin efecto la traducción en curso.
  const turno = useRef(0);

  async function traducir(nuevo: string) {
    const miTurno = ++turno.current;
    setIdioma(nuevo);
    setTextos([]);
    setAviso("");
    if (nuevo === "es") return;

    const partes = partesDeArticulo(titulo, resumen, contenido);
    const listos: string[] = [];
    let fallos = 0;
    for (let parte = 0; parte < partes.length;) {
      setAviso(`Traduciendo ${parte + 1} de ${partes.length}…`);
      const respuesta = await fetch("/api/traducir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, idioma: nuevo, parte }),
      }).catch(() => null);
      const datos = await respuesta?.json().catch(() => null);
      if (miTurno !== turno.current) return;

      if (respuesta?.ok && datos?.textos) {
        listos.push(...datos.textos);
        setTextos([...listos]);
        parte++;
        fallos = 0;
      } else if (datos?.esperar && ++fallos <= 6) {
        setAviso("El traductor está ocupado, continuamos en unos segundos…");
        await pausa(datos.esperar);
        if (miTurno !== turno.current) return;
      } else {
        setAviso(datos?.error ?? "No se pudo traducir.");
        return;
      }
    }
    setAviso("Traducción automática. El texto original está en español.");
  }

  // Lo que aún no se traduce se sigue viendo en español.
  const texto = (i: number, original: string) => textos[i] ?? original;
  const bloques = leerContenido(contenido).map((bloque, i) => ({
    ...bloque,
    texto: texto(i + 2, bloque.texto),
  }));

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
        <label className="text-navy-900 flex items-center gap-2 font-semibold">
          Leer en
          <select
            value={idioma}
            onChange={(event) => traducir(event.target.value)}
            className="border-border-btn text-ink min-h-11 rounded-xl border bg-white px-3 font-normal"
          >
            <option value="es">Español</option>
            {IDIOMAS.map((i) => (
              <option key={i.clave} value={i.clave}>
                {i.nombre}
              </option>
            ))}
          </select>
        </label>
        <span role="status" className="text-slate-500">
          {aviso}
        </span>
        {idioma !== "es" && aviso.startsWith("No ") && (
          <button
            type="button"
            onClick={() => traducir(idioma)}
            className="text-navy-700 font-semibold hover:underline"
          >
            Reintentar
          </button>
        )}
      </div>

      <div lang={idioma}>
        {idioma !== "es" && (
          <h2 className="font-heading text-navy-800 mt-6 text-3xl font-bold">
            {texto(0, titulo)}
          </h2>
        )}
        {/* Si el contenido trae su sección Resumen, no se repite arriba. */}
        {!conResumen && (
          <p className="font-heading text-navy-800 mt-6 text-[22px] leading-[1.5] font-semibold">
            {texto(1, resumen)}
          </p>
        )}
        <BloquesArticulo bloques={bloques} />
      </div>
    </>
  );
}
