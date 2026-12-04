"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useActionState,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  guardarArticulo,
  type EstadoForm,
} from "@/app/dashboard/contenido/actions";
import { EditorFuentes } from "@/components/content/EditorFuentes";
import { Button } from "@/components/ui/Button";
import { CATEGORIAS } from "@/lib/content/categorias";
import { componerContenido, leerContenido } from "@/lib/content/secciones";
import type { Articulo, Fuente } from "@/types/content";

type Fila = { clave: number; seccion: string; texto: string; fuente: string };

const CAMPO =
  "border-border text-ink w-full rounded-xl border bg-white px-3.5 py-2.5 text-[15px] font-normal outline-none focus:border-navy-700";

function aFilas(contenido: string): Fila[] {
  let seccion = "";
  const filas: Fila[] = [];
  for (const bloque of leerContenido(contenido)) {
    if (bloque.tipo === "titulo") {
      seccion = bloque.texto;
    } else {
      filas.push({
        clave: filas.length,
        seccion,
        texto: bloque.texto,
        fuente: bloque.fuente ?? "",
      });
    }
  }
  return filas;
}

function aContenido(filas: Fila[]) {
  // Un párrafo sin sección continúa la del anterior.
  let seccion = "";
  return componerContenido(
    filas
      .filter((f) => f.texto.trim())
      .map((f) => {
        seccion = f.seccion.trim() || seccion;
        return { seccion, texto: f.texto, fuente_url: f.fuente };
      }),
  );
}

export function EditorParrafos({
  articulo,
  fuentes,
  catalogo,
}: {
  articulo: Articulo;
  fuentes: Fuente[];
  catalogo: Fuente[];
}) {
  const router = useRouter();
  const [titulo, setTitulo] = useState(articulo.titulo);
  const [categoria, setCategoria] = useState<string>(articulo.categoria);
  const [resumen, setResumen] = useState(articulo.resumen);
  const [filas, setFilas] = useState(() => aFilas(articulo.contenido));
  const [cambios, setCambios] = useState(false);
  const siguiente = useRef(filas.length);

  const [estado, guardar, guardando] = useActionState(
    async (previo: EstadoForm, datos: FormData) => {
      const resultado = await guardarArticulo(previo, datos);
      if (resultado.ok) {
        setCambios(false);
        if (datos.get("accion") === "enviar") {
          router.push("/dashboard/contenido");
        }
      }
      return resultado;
    },
    {},
  );

  // Sin `action` en el form: así React no vacía los campos al guardar.
  function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const boton = (event.nativeEvent as SubmitEvent).submitter;
    const datos = new FormData(event.currentTarget, boton);
    startTransition(() => guardar(datos));
  }

  function cambiar(clave: number, parte: Partial<Fila>) {
    setFilas((f) => f.map((x) => (x.clave === clave ? { ...x, ...parte } : x)));
  }

  function agregarDespues(indice: number) {
    const nueva = {
      clave: siguiente.current++,
      seccion: filas[indice]?.seccion ?? "",
      texto: "",
      fuente: "",
    };
    setFilas(filas.toSpliced(indice + 1, 0, nueva));
    setCambios(true);
  }

  return (
    <form
      onSubmit={enviar}
      onChange={() => setCambios(true)}
      className="flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-ink text-3xl font-bold">
          Editar artículo
        </h1>
        <Link
          href="/dashboard/contenido"
          onClick={(event) => {
            if (cambios && !window.confirm("¿Salir sin guardar los cambios?")) {
              event.preventDefault();
            }
          }}
          className="text-navy-700 font-semibold hover:underline"
        >
          ← Volver a contenido
        </Link>
      </div>

      <input type="hidden" name="id" value={articulo.id} />
      <input type="hidden" name="contenido" value={aContenido(filas)} />

      <label className="flex flex-col gap-1 text-sm font-semibold">
        Título
        <input
          name="titulo"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          required
          minLength={5}
          maxLength={160}
          className={CAMPO}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Categoría
        <select
          name="categoria"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          className={CAMPO}
        >
          {CATEGORIAS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Resumen ({resumen.length} / 400)
        <textarea
          name="resumen"
          value={resumen}
          onChange={(e) => setResumen(e.target.value)}
          required
          minLength={10}
          maxLength={400}
          rows={3}
          className={CAMPO}
        />
      </label>

      <h2 className="font-heading text-ink mt-2 text-xl font-bold">
        Párrafos ({filas.length})
      </h2>
      <ol className="flex flex-col gap-4">
        {filas.map((fila, i) => (
          <li
            key={fila.clave}
            className="border-border shadow-nav rounded-medium flex flex-col gap-3 border bg-white p-5"
          >
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Sección del párrafo {i + 1}
              <input
                value={fila.seccion}
                onChange={(e) =>
                  cambiar(fila.clave, { seccion: e.target.value })
                }
                maxLength={100}
                className={CAMPO}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Texto del párrafo {i + 1}
              <textarea
                value={fila.texto}
                onChange={(e) => cambiar(fila.clave, { texto: e.target.value })}
                rows={6}
                className={`${CAMPO} leading-relaxed`}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Enlace a la fuente (opcional)
              <input
                type="url"
                value={fila.fuente}
                onChange={(e) =>
                  cambiar(fila.clave, { fuente: e.target.value })
                }
                className={CAMPO}
              />
            </label>
            <div className="flex gap-4 text-sm font-semibold">
              <button
                type="button"
                onClick={() => agregarDespues(i)}
                className="text-navy-700 hover:underline"
              >
                + Párrafo debajo
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("¿Quitar este párrafo?")) {
                    setFilas(filas.filter((f) => f.clave !== fila.clave));
                    setCambios(true);
                  }
                }}
                className="text-red-700 hover:underline"
              >
                Quitar
              </button>
            </div>
          </li>
        ))}
      </ol>
      {filas.length === 0 && (
        <Button
          type="button"
          variant="outline"
          onClick={() => agregarDespues(-1)}
        >
          + Agregar párrafo
        </Button>
      )}

      <EditorFuentes iniciales={fuentes} catalogo={catalogo} />

      <div className="border-border sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t bg-white/95 py-4">
        {estado.error && (
          <p role="alert" className="mr-auto text-sm font-medium text-red-700">
            {estado.error}
          </p>
        )}
        {estado.ok && !cambios && (
          <p
            role="status"
            className="mr-auto text-sm font-medium text-green-800"
          >
            Cambios guardados.
          </p>
        )}
        <Button
          type="submit"
          name="accion"
          value="guardar"
          variant="outline"
          disabled={guardando}
        >
          {guardando ? "Guardando…" : "Guardar cambios"}
        </Button>
        <Button type="submit" name="accion" value="enviar" disabled={guardando}>
          Guardar y enviar a revisión
        </Button>
      </div>
    </form>
  );
}
