// Formato del contenido por secciones, en texto plano para poder editarlo:
//
//   ## Introducción
//
//   Texto del párrafo.
//   Fuente: https://…
//
// Los bloques se separan con una línea en blanco.
import { normalizarUrl } from "./fuentes";

// Nombres que entrega el generador y cómo se muestran.
const TITULOS: Record<string, string> = {
  RESUMEN: "Resumen",
  INTRODUCCION: "Introducción",
  ESTADO_DEL_ARTE: "Estado del arte",
  MARCO_TEORICO_Y_TECNOLOGIAS: "Marco teórico y tecnologías",
  ANALISIS_Y_APLICACIONES: "Análisis y aplicaciones",
  LIMITACIONES_Y_DESAFIOS: "Limitaciones y desafíos",
  CONCLUSIONES: "Conclusiones",
};

// También reconoce "ESTADO DEL ARTE" (artículos guardados antes de este formato).
function tituloSeccion(nombre: string) {
  const limpio = nombre.trim();
  return TITULOS[limpio.toUpperCase().replace(/\s+/g, "_")] ?? limpio;
}

export type Bloque =
  | { tipo: "titulo"; texto: string }
  | { tipo: "parrafo"; texto: string; fuente?: string };

export function componerContenido(
  filas: { seccion: string; texto: string; fuente_url: string }[],
): string {
  const bloques: string[] = [];
  let anterior = "";
  for (const fila of filas) {
    const titulo = tituloSeccion(fila.seccion);
    if (titulo !== anterior) bloques.push(`## ${titulo}`);
    anterior = titulo;

    const texto = fila.texto.trim().replace(/\n\s*\n/g, "\n");
    const url = normalizarUrl(fila.fuente_url);
    bloques.push(url ? `${texto}\nFuente: ${url}` : texto);
  }
  return bloques.join("\n\n");
}

export function leerContenido(contenido: string): Bloque[] {
  const bloques: Bloque[] = [];
  let anterior = "";
  for (const crudo of contenido.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    let texto = crudo.trim();
    const encabezado = texto.match(/^## +(.+)/);
    if (encabezado) {
      const titulo = tituloSeccion(encabezado[1]);
      // Una sección repetida en párrafos seguidos se titula una sola vez.
      if (titulo !== anterior) {
        bloques.push({ tipo: "titulo", texto: titulo });
      }
      anterior = titulo;
      texto = texto.slice(encabezado[0].length).trim();
    }
    if (!texto) continue;

    const cita = texto.match(/(?:^|\n)Fuente: +(\S+)$/);
    const fuente = cita ? normalizarUrl(cita[1]) : null;
    if (cita && fuente) texto = texto.slice(0, cita.index).trim();
    bloques.push({ tipo: "parrafo", texto, fuente: fuente ?? undefined });
  }
  return bloques;
}

export function tieneResumen(contenido: string) {
  return leerContenido(contenido).some(
    (b) => b.tipo === "titulo" && b.texto === TITULOS.RESUMEN,
  );
}
