// Búsqueda tolerante: ignora tildes y mayúsculas y perdona errores de tipeo.
export function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

// Distancia de edición (cuántas letras hay que cambiar).
function distancia(a: string, b: string) {
  let fila = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const nueva = [i];
    for (let j = 1; j <= b.length; j++) {
      nueva[j] = Math.min(
        fila[j] + 1,
        nueva[j - 1] + 1,
        fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    fila = nueva;
  }
  return fila[b.length];
}

// Cada palabra buscada debe aparecer, entera o parecida, en el texto.
export function coincide(consulta: string, texto: string) {
  const objetivo = normalizar(texto);
  const palabras = objetivo.split(/[^a-z0-9]+/);
  return normalizar(consulta)
    .split(/\s+/)
    .filter(Boolean)
    .every((q) => {
      if (objetivo.includes(q)) return true;
      const margen = q.length >= 8 ? 2 : q.length >= 4 ? 1 : 0;
      if (margen === 0) return false;
      return palabras.some(
        (p) =>
          distancia(q, p) <= margen ||
          // Palabra escrita a medias.
          distancia(q, p.slice(0, q.length)) <= margen,
      );
    });
}
