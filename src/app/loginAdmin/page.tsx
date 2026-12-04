import type { Metadata } from "next";
import { PantallaIngreso } from "@/app/login/PantallaIngreso";
import { NO_INDEXAR } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administración",
  robots: NO_INDEXAR,
};

export default async function LoginAdminPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <PantallaIngreso admin searchParams={await props.searchParams} />;
}
