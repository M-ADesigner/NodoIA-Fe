// Temas a los que se puede suscribir un lector. Para cambiarlos basta editar
// esta lista; las palabras solo sirven para premarcar al publicar.
export const TEMAS = [
  {
    clave: "educacion",
    nombre: "Educación",
    palabras: [
      "educa",
      "escuela",
      "docente",
      "aprendizaje escolar",
      "universi",
      "estudiante",
      "pedagog",
    ],
  },
  {
    clave: "salud",
    nombre: "Salud",
    palabras: ["salud", "médic", "clínic", "paciente", "hospital", "terapia"],
  },
  {
    clave: "negocios",
    nombre: "Industria y negocios",
    palabras: [
      "empresa",
      "industria",
      "negocio",
      "econom",
      "productiv",
      "mercado",
      "pyme",
      "miner",
    ],
  },
  {
    clave: "regulacion",
    nombre: "Políticas y regulación",
    palabras: [
      "regulaci",
      "ley ",
      "política pública",
      "políticas públicas",
      "gobernanza",
      "normativ",
      "legisla",
    ],
  },
  {
    clave: "etica",
    nombre: "Ética y sociedad",
    palabras: [
      "ética",
      "sesgo",
      "sociedad",
      "privacidad",
      "equidad",
      "inclusi",
    ],
  },
  {
    clave: "tecnologia",
    nombre: "Investigación y tecnología",
    palabras: [
      "modelo",
      "algoritm",
      "investigaci",
      "robót",
      "datos",
      "computa",
    ],
  },
  {
    clave: "cultura",
    nombre: "Arte y cultura",
    palabras: ["arte", "música", "cultura", "cine", "literatura", "patrimonio"],
  },
] as const;

const CLAVES: string[] = TEMAS.map((t) => t.clave);

// Deja solo claves conocidas y sin repetir.
export function temasValidos(valores: unknown[]): string[] {
  return CLAVES.filter((clave) => valores.includes(clave));
}

export function nombresDeTemas(claves: string[]) {
  return TEMAS.filter((t) => claves.includes(t.clave)).map((t) => t.nombre);
}

export function sugerirTemas(texto: string): string[] {
  const limpio = ` ${texto.toLowerCase()} `;
  return TEMAS.filter((t) =>
    t.palabras.some((p) =>
      // Al inicio de palabra: "arte" no debe coincidir con "parte".
      new RegExp(`(?<![a-záéíóúñ])${p}`).test(limpio),
    ),
  ).map((t) => t.clave);
}
