"use server";

import { revalidatePath } from "next/cache";
import { requerirPermiso } from "@/lib/auth/session";
import { resolverSolicitud } from "@/lib/db/extras";

export async function resolver(formData: FormData) {
  const admin = await requerirPermiso("gestionar_usuarios");
  const id = String(formData.get("id") ?? "");
  const decision = String(formData.get("decision") ?? "");
  if (!id || !["aprobar", "rechazar"].includes(decision)) return;
  await resolverSolicitud(id, decision === "aprobar", admin.id);
  revalidatePath("/dashboard", "layout");
}
