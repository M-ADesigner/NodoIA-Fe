import type { Rol } from "@/types/user";

export type Permiso =
  "gestionar_usuarios" | "gestionar_contenido" | "ver_contenido" | "revisar";

export const ROLES: Rol[] = ["administrador", "revisor", "autor", "lector"];

export const ROL_LABEL: Record<Rol, string> = {
  administrador: "Administrador",
  revisor: "Revisor",
  autor: "Autor",
  lector: "Lector",
};

const PERMISOS_POR_ROL: Record<Rol, Permiso[]> = {
  administrador: [
    "gestionar_usuarios",
    "gestionar_contenido",
    "ver_contenido",
    "revisar",
  ],
  // El revisor mira en qué estado va cada artículo, pero no los crea ni envía.
  revisor: ["ver_contenido", "revisar"],
  autor: ["gestionar_contenido", "ver_contenido"],
  // Se registra solo: ve su perfil, no el panel.
  lector: [],
};

export function esRol(valor: unknown): valor is Rol {
  return typeof valor === "string" && (ROLES as string[]).includes(valor);
}

export function tienePermiso(rol: Rol, permiso: Permiso): boolean {
  return PERMISOS_POR_ROL[rol].includes(permiso);
}

// Vistas del panel interno y el permiso que exige cada una.
export const VISTAS_DASHBOARD: {
  href: string;
  label: string;
  permiso: Permiso;
}[] = [
  {
    href: "/dashboard/contenido",
    label: "Contenido",
    permiso: "ver_contenido",
  },
  {
    href: "/dashboard/generador",
    label: "Generador",
    permiso: "gestionar_contenido",
  },
  { href: "/dashboard/revision", label: "Revisión", permiso: "revisar" },
  {
    href: "/dashboard/admin",
    label: "Administración",
    permiso: "gestionar_usuarios",
  },
  {
    href: "/dashboard/solicitudes",
    label: "Solicitudes",
    permiso: "gestionar_usuarios",
  },
  {
    href: "/dashboard/historial",
    label: "Historial",
    permiso: "gestionar_usuarios",
  },
];

export function vistasPermitidas(rol: Rol) {
  return VISTAS_DASHBOARD.filter((vista) => tienePermiso(rol, vista.permiso));
}
