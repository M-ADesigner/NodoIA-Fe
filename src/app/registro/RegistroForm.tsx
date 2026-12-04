"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { CampoPassword } from "@/components/ui/CampoPassword";
import { registrarse, type RegistroState } from "./actions";

const inicial: RegistroState = {};

const INPUT_CLASS =
  "min-h-[50px] rounded-[14px] border-[1.5px] border-border-btn bg-white px-4 text-base text-ink outline-none focus:border-navy-700 focus:ring-4 focus:ring-navy-700/20";

const CAMPOS = [
  { name: "nombre", label: "Nombre", type: "text", autoComplete: "name" },
  { name: "correo", label: "Correo", type: "email", autoComplete: "email" },
  {
    name: "password",
    label: "Contraseña (mínimo 8)",
    type: "password",
    autoComplete: "new-password",
  },
];

export function RegistroForm() {
  const [estado, accion, pendiente] = useActionState(registrarse, inicial);

  return (
    <form action={accion} className="flex flex-col gap-[18px]">
      {CAMPOS.map((campo) => (
        <label
          key={campo.name}
          className="text-navy-800 flex flex-col gap-2 text-sm font-semibold"
        >
          {campo.label}
          {campo.type === "password" ? (
            <CampoPassword
              name={campo.name}
              autoComplete={campo.autoComplete}
              minLength={8}
              required
              className={INPUT_CLASS}
            />
          ) : (
            <input
              name={campo.name}
              type={campo.type}
              autoComplete={campo.autoComplete}
              minLength={2}
              required
              className={INPUT_CLASS}
            />
          )}
        </label>
      ))}
      {estado.error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-800"
        >
          {estado.error}
        </p>
      )}
      <Button type="submit" disabled={pendiente} className="min-h-[52px]">
        {pendiente ? "Creando cuenta…" : "Crear cuenta"}
      </Button>
    </form>
  );
}
