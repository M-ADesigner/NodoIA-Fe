import { requerirPermiso } from "@/lib/auth/session";
import { GeneradorClient } from "./GeneradorClient";

export const dynamic = "force-dynamic";

export default async function GeneradorPage() {
  await requerirPermiso("gestionar_contenido");
  return <GeneradorClient />;
}
