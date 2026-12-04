// Pruebas de lógica del informe (PT-08 a PT-10). Ejecutar con: npx tsx tests/logica.test.mts
import { hashPassword, verifyPassword } from "../src/lib/auth/password.ts";
import { puedeTransicionar } from "../src/lib/content/workflow.ts";
import { tienePermiso, vistasPermitidas } from "../src/lib/auth/roles.ts";
import { coincide } from "../src/lib/content/buscar.ts";

const resultados: [string, boolean][] = [];
const registrar = (nombre: string, ok: boolean) =>
  resultados.push([nombre, ok]);

const hash1 = await hashPassword("Clave-Segura-1");
const hash2 = await hashPassword("Clave-Segura-1");
registrar(
  "PT-08 hash scrypt con prefijo y sal distinta por usuario",
  hash1.startsWith("scrypt$") && hash1 !== hash2,
);
registrar(
  "PT-08 acepta la clave correcta",
  await verifyPassword("Clave-Segura-1", hash1),
);
registrar(
  "PT-08 rechaza la clave incorrecta",
  !(await verifyPassword("otra", hash1)),
);

registrar(
  "PT-09 borrador -> en_revision permitido",
  puedeTransicionar("borrador", "en_revision"),
);
registrar(
  "PT-09 borrador -> publicado bloqueado",
  !puedeTransicionar("borrador", "publicado"),
);
registrar(
  "PT-09 publicado no admite transiciones",
  !puedeTransicionar("publicado", "borrador"),
);

registrar(
  "PT-10 revisor no gestiona usuarios",
  !tienePermiso("revisor", "gestionar_usuarios"),
);
registrar(
  "PT-10 autor ve Contenido y Generador",
  vistasPermitidas("autor")
    .map((v) => v.label)
    .join() === "Contenido,Generador",
);
registrar(
  "PT-10 administrador ve 6 vistas",
  vistasPermitidas("administrador").length === 6,
);
registrar(
  "PT-10 revisor ve estados pero no gestiona contenido",
  tienePermiso("revisor", "ver_contenido") &&
    !tienePermiso("revisor", "gestionar_contenido"),
);
registrar("PT-11 búsqueda sin tildes", coincide("educacion", "La Educación"));
registrar(
  "PT-11 búsqueda con error de tipeo",
  coincide("inteligensia", "Inteligencia Artificial"),
);
registrar(
  "PT-11 no coincide con otra cosa",
  !coincide("minería", "Salud pública"),
);

for (const [nombre, ok] of resultados) {
  console.log(ok ? "OK  " : "FAIL", nombre);
}
if (resultados.some(([, ok]) => !ok)) process.exit(1);
