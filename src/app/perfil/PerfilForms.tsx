"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { CampoPassword } from "@/components/ui/CampoPassword";
import { TEMAS } from "@/lib/content/temas";
import {
  guardarAvisos,
  guardarCuenta,
  reenviarVerificacion,
  solicitarSerAutor,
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

const CAMPO =
  "border-border text-ink min-h-11 w-full rounded-xl border px-3.5 text-[15px] font-normal outline-none focus:border-navy-700";

export function CuentaForm({ nombre }: { nombre: string }) {
  const [estado, accion, pendiente] = useActionState(guardarCuenta, inicial);
  return (
    <details>
      <summary className="text-navy-700 cursor-pointer font-semibold">
        Editar mis datos y contraseña
      </summary>
      <form action={accion} className="mt-4 flex flex-col gap-3 text-sm">
        <label className="flex flex-col gap-1">
          Nombre
          <input
            name="nombre"
            defaultValue={nombre}
            required
            maxLength={80}
            className={CAMPO}
          />
        </label>
        <label className="flex flex-col gap-1">
          Contraseña actual (solo si la vas a cambiar)
          <CampoPassword
            name="actual"
            autoComplete="current-password"
            className={CAMPO}
          />
        </label>
        <label className="flex flex-col gap-1">
          Contraseña nueva (opcional)
          <CampoPassword
            name="nueva"
            autoComplete="new-password"
            minLength={8}
            className={CAMPO}
          />
        </label>
        <Mensaje estado={estado} />
        <Button
          type="submit"
          variant="outline"
          disabled={pendiente}
          className="self-start"
        >
          {pendiente ? "Guardando…" : "Actualizar cuenta"}
        </Button>
      </form>
    </details>
  );
}

export function SolicitudForm() {
  const [estado, accion, pendiente] = useActionState(
    solicitarSerAutor,
    inicial,
  );
  return (
    <form action={accion} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm">
        ¿Por qué quieres ser autor? (opcional)
        <textarea
          name="mensaje"
          maxLength={500}
          rows={3}
          className={`${CAMPO} py-2`}
        />
      </label>
      <Mensaje estado={estado} />
      <Button
        type="submit"
        variant="outline"
        disabled={pendiente}
        className="self-start"
      >
        {pendiente ? "Enviando…" : "Solicitar ser autor"}
      </Button>
    </form>
  );
}
