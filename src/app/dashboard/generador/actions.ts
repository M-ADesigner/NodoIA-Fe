import { NextResponse } from "next/server";

type EnfoqueRedaccion = "divulgacion" | "tecnico";

interface FuenteItem {
  origen: string;
  titulo: string;
  url: string;
  anio?: number;
  resumen?: string;
}

interface FilaArticulo {
  parrafo_id: number;
  seccion: string;
  texto: string;
  fuente_url: string;
  aprobado: boolean;
  estado_revision: string;
}

const ANIO_ACTUAL = new Date().getFullYear(); // 2026

function construirSystemPrompt(enfoque: EnfoqueRedaccion): string {
  if (enfoque === "tecnico") {
    return `
Eres un redactor técnico-académico. Sintetiza evidencia verificable de las fuentes provistas con precisión metodológica, sin inventar datos ni citar años futuros (${ANIO_ACTUAL} como máximo).
Devuelve JSON válido con: tema_limpio, keywords_en, filas (parrafo_id, seccion, texto, fuente_url, aprobado, estado_revision).
`.trim();
  }

  return `
Eres un editor de divulgación para público general (personas sin formación técnica ni académica).
Tu objetivo es explicar temas de tecnología y trabajo cotidiano con claridad, calidez y utilidad práctica.

REGLAS OBLIGATORIAS PARA DIVULGACIÓN:
1. CERO JERGA SIN TRADUCIR: Evita términos académicos o estadísticos duros ("ansiedad algorítmica", "captura contable", "puntos logarítmicos", "TAM-SRL", "bootstrap", "regresión logística", "sistemas legados", "gobernanza ética"). Si mencionas un concepto, exprésalo en lenguaje cotidiano (por ejemplo, "dudas sobre quién se queda con las ganancias" o "programas antiguos difíciles de conectar").
2. PROHIBIDO REPETIR DATOS O ESTUDIOS: Cada cifra, ejemplo o estudio debe aparecer en UNA sola sección. No repitas las mismas estadísticas ni los mismos ejemplos entre secciones.
3. ESTRUCTURA CON SENTIDO PRÁCTICO: Organiza las filas en secciones claras y distintas, por ejemplo:
   - TITULO: un título directo y atractivo para público general (sin subtítulos académicos pesados).
   - RESUMEN: qué cambia en la vida o el trabajo diario y qué conviene saber en 3-4 líneas.
   - QUE_CAMBIA: cómo se usa en el día a día con ejemplos concretos y cercanos.
   - LO_BUENO: beneficios reales (ahorro de tiempo, apoyo en tareas repetitivas, aprendizaje más rápido).
   - CUIDADOS_Y_LIMITES: riesgos cotidianos (errores, privacidad, dependencia, falta de capacitación o brecha entre quienes mandan y quienes ejecutan).
   - COMO_EMPEZAR: pasos simples y prudentes para probarlo sin exponerse.
4. COHERENCIA DE FECHAS Y FUENTES: Nunca cites estudios con año posterior a ${ANIO_ACTUAL}. Si una fuente trata de un sector específico (por ejemplo, tecnología/IT o grandes empresas), acláralo con honestidad en vez de forzarlo como si aplicara igual a todos los rubros.
5. USA SOLO LAS FUENTES ENTREGADAS: Asigna a cada fila una fuente_url real de la lista proporcionada. No inventes URLs ni cifras.

Responde ÚNICAMENTE con un JSON válido con esta forma:
{
  "tema_limpio": "string",
  "keywords_en": "string",
  "filas": [
    {
      "parrafo_id": 1,
      "seccion": "TITULO",
      "texto": "string",
      "fuente_url": "string",
      "aprobado": false,
      "estado_revision": "Pendiente de revisión"
    }
  ]
}
`.trim();
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = String(body?.prompt ?? "").trim();
    const enfoque: EnfoqueRedaccion =
      body?.enfoque === "tecnico" ? "tecnico" : "divulgacion";

    if (!prompt) {
      return NextResponse.json(
        { error: "Debes ingresar un tema." },
        { status: 400 },
      );
    }

    // 1. Reemplaza esto por tu lógica real de extracción de keywords y consulta a
    //    OpenAlex, Semantic Scholar, CrossRef y ArXiv.
    const temaLimpio = prompt;
    const keywordsEn = prompt;
    const fuentesCrudas: FuenteItem[] = [];

    // Filtra años futuros si vienen en los metadatos de la fuente
    const fuentesFiltradas = fuentesCrudas.filter(
      (f) => !f.anio || f.anio <= ANIO_ACTUAL,
    );

    const urlsValidas = new Set(
      fuentesFiltradas.map((f) => f.url).filter(Boolean),
    );
    const fuentePorDefecto =
      fuentesFiltradas[0]?.url ?? "https://openalex.org";

    // 2. Reemplaza esto por tu llamada real al modelo de lenguaje usando
    //    construirSystemPrompt(enfoque) y el contexto de fuentesFiltradas.
    const respuestaModelo: {
      tema_limpio?: string;
      keywords_en?: string;
      filas?: FilaArticulo[];
    } = {
      tema_limpio: temaLimpio,
      keywords_en: keywordsEn,
      filas: [],
    };

    const filasSaneadas: FilaArticulo[] = (respuestaModelo.filas ?? []).map(
      (fila, idx) => ({
        parrafo_id: fila.parrafo_id ?? idx + 1,
        seccion: String(fila.seccion ?? "CONTENIDO").trim(),
        texto: String(fila.texto ?? "").trim(),
        fuente_url: urlsValidas.has(fila.fuente_url)
          ? fila.fuente_url
          : fuentePorDefecto,
        aprobado: Boolean(fila.aprobado),
        estado_revision: fila.aprobado ? "Aprobado" : "Pendiente de revisión",
      }),
    );

    return NextResponse.json({
      tema_limpio: respuestaModelo.tema_limpio || temaLimpio,
      keywords_en: respuestaModelo.keywords_en || keywordsEn,
      total_fuentes: fuentesFiltradas.length,
      fuentes: fuentesFiltradas.map(({ origen, titulo, url }) => ({
        origen,
        titulo,
        url,
      })),
      filas: filasSaneadas,
    });
  } catch (err: unknown) {
    const mensaje =
      err instanceof Error ? err.message : "Error al generar el artículo";
    return NextResponse.json({ error: mensaje }, { status: 500 });
  }
}