import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/ui/AuthCard";
import { usuarioActual } from "@/lib/auth/session";
import { NO_INDEXAR } from "@/lib/seo/metadata";
import { RegistroForm } from "./RegistroForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Crear cuenta", robots: NO_INDEXAR };

export default async function RegistroPage() {
  if (await usuarioActual()) redirect("/perfil");

  return (
    <AuthCard
      titulo="Crear cuenta"
      descripcion="Regístrate y elige los temas sobre los que quieres recibir avisos. Usaremos tu correo solo para tu cuenta y esos avisos."
    >
      <RegistroForm />
      <Link
        href="/login"
        className="text-navy-700 mt-6 inline-flex text-[15px] font-semibold hover:underline"
      >
        Ya tengo cuenta
      </Link>
    </AuthCard>
  );
}
