"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { CampoPassword } from "@/components/ui/CampoPassword";
import { restablecerPassword, type RestablecerState } from "./actions";

const inicial: RestablecerState = {};

const INPUT_CLASS =
  "min-h-[50px] rounded-[14px] border-[1.5px] border-border-btn bg-white px-4 text-base text-ink outline-none focus:border-navy-700 focus:ring-4 focus:ring-navy-700/20";

export function RestablecerForm({ token }: { token: string }) {
  const [estado, accion, pendiente] = useActionState(
    restablecerPassword,
    inicial,
  );

  return (
    <form action={accion} className="flex flex-col gap-[18px]">
      <input type="hidden" name="token" value={token} />

      <label className="text-navy-800 flex flex-col gap-2 text-sm font-semibold">
        Nueva contraseña
        <CampoPassword
          name="password"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          required
          minLength={8}
          maxLength={128}
          className={INPUT_CLASS}
        />
      </label>

      <label className="text-navy-800 flex flex-col gap-2 text-sm font-semibold">
        Repite la contraseña
        <CampoPassword
          name="confirmar"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={128}
          className={INPUT_CLASS}
        />
      </label>

      {estado.error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-3.5 py-3 text-sm leading-snug text-red-800"
        >
          {estado.error}
        </p>
      )}

      <Button type="submit" disabled={pendiente} className="mt-1 min-h-[52px]">
        {pendiente ? "Guardando…" : "Guardar contraseña"}
      </Button>
    </form>
  );
}
