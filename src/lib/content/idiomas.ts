import { leerContenido } from "./secciones";

// El artículo se guarda en español; esto solo cambia cómo se lee.
export const IDIOMAS = [
  { clave: "en", nombre: "English", ingles: "English" },
  { clave: "pt", nombre: "Português", ingles: "Brazilian Portuguese" },
  { clave: "fr", nombre: "Français", ingles: "French" },
  { clave: "de", nombre: "Deutsch", ingles: "German" },
  { clave: "it", nombre: "Italiano", ingles: "Italian" },
] as const;

const MAX_PARTE = 2200;

// Título, resumen y bloques del contenido, en trozos que la IA pueda traducir
// de a uno. Servidor y navegador deben obtener los mismos trozos.
export function partesDeArticulo(
  titulo: string,
  resumen: string,
  contenido: string,
): string[][] {
  const partes: string[][] = [];
  let largo = Infinity;
  for (const texto of [
    titulo,
    resumen,
    ...leerContenido(contenido).map((b) => b.texto),
  ]) {
    if (largo + texto.length > MAX_PARTE) {
      partes.push([]);
      largo = 0;
    }
    partes[partes.length - 1].push(texto);
    largo += texto.length;
  }
  return partes;
}
