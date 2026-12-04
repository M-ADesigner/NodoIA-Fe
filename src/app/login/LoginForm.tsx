"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button, buttonClasses } from "@/components/ui/Button";
import { CampoPassword } from "@/components/ui/CampoPassword";
import { iniciarSesion, iniciarSesionAdmin, type LoginState } from "./actions";

const inicial: LoginState = {};

const INPUT_CLASS =
  "min-h-[50px] rounded-[14px] border-[1.5px] border-border-btn bg-white px-4 text-base text-ink outline-none focus:border-navy-700 focus:ring-4 focus:ring-navy-700/20";

export function LoginForm({ next, admin }: { next: string; admin: boolean }) {
  const [estado, accion, pendiente] = useActionState(
    admin ? iniciarSesionAdmin : iniciarSesion,
    inicial,
  );

  return (
    <form action={accion} className="flex flex-col gap-[18px]">
      <input type="hidden" name="next" value={next} />

      <label className="text-navy-800 flex flex-col gap-2 text-sm font-semibold">
        Correo
        <input
          name="correo"
          type="email"
          autoComplete="username"
          placeholder="nombre@cchia.cl"
          required
          className={INPUT_CLASS}
        />
      </label>

      <div className="flex flex-col gap-2">
        <label className="text-navy-800 flex flex-col gap-2 text-sm font-semibold">
          Contraseña
          <CampoPassword
            name="password"
            autoComplete="current-password"
            placeholder="Tu contraseña"
            required
            className={INPUT_CLASS}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {!admin && (
            <Link
              href="/registro"
              className={buttonClasses("outline", "min-h-11 flex-1 px-4 py-2")}
            >
              Hazte socio
            </Link>
          )}
          <Link
            href="/recuperar"
            className={buttonClasses("outline", "min-h-11 flex-1 px-4 py-2")}
          >
            Recuperar contraseña
          </Link>
        </div>
      </div>

      {estado.error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-3.5 py-3 text-sm leading-snug text-red-800"
        >
          {estado.error}
        </p>
      )}

      <Button type="submit" disabled={pendiente} className="mt-1 min-h-[52px]">
        {pendiente ? "Ingresando…" : "Ingresar"}
      </Button>
    </form>
  );
}
