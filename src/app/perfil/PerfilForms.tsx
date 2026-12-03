"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { TEMAS } from "@/lib/content/temas";
import {
  guardarAvisos,
  reenviarVerificacion,
  type PerfilState,
} from "./actions";

const inicial: PerfilState = {};

function Mensaje({ estado }: { estado: PerfilState }) {
  if (estado.error) {
    return (
      <p role="alert" className="text-sm font-medium text-red-600">
        {estado.error}
      </p>
    );
  }
  return estado.ok ? (
    <p role="status" className="text-sm font-medium text-green-800">
      {estado.ok}
    </p>
  ) : null;
}

export function VerificarCorreo() {
  const [estado, accion, pendiente] = useActionState(
    reenviarVerificacion,
    inicial,
  );
  return (
    <form
      action={accion}
      className="flex flex-col items-start gap-3 rounded-xl bg-amber-50 p-4"
    >
      <p className="text-sm text-amber-900">
        Confirma tu correo para empezar a recibir avisos.
      </p>
      <Button type="submit" variant="outline" disabled={pendiente}>
        {pendiente ? "Enviando…" : "Enviar correo de confirmación"}
      </Button>
      <Mensaje estado={estado} />
    </form>
  );
}

export function AvisosForm({
  temas,
  notificar,
}: {
  temas: string[];
  notificar: boolean;
}) {
  const [estado, accion, pendiente] = useActionState(guardarAvisos, inicial);
  return (
    // La key restablece las casillas con lo recién guardado.
    <form
      key={`${temas.join()}-${notificar}`}
      action={accion}
      className="flex flex-col gap-4"
    >
      <label className="text-ink flex items-center gap-2 font-semibold">
        <input type="checkbox" name="notificar" defaultChecked={notificar} />
        Recibir avisos por correo
      </label>
      <fieldset className="flex flex-col gap-2.5">
        <legend className="text-ink mb-2 text-sm text-slate-600">
          Temas que me interesan
        </legend>
        {TEMAS.map((tema) => (
          <label key={tema.clave} className="text-ink flex items-center gap-2">
            <input
              type="checkbox"
              name="temas"
              value={tema.clave}
              defaultChecked={temas.includes(tema.clave)}
            />
            {tema.nombre}
          </label>
        ))}
      </fieldset>
      <Mensaje estado={estado} />
      <Button type="submit" disabled={pendiente} className="self-start">
        {pendiente ? "Guardando…" : "Guardar"}
      </Button>
    </form>
  );
}
