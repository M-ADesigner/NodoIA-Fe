// El nombre va en correos y en el sitio: sin enlaces, para evitar spam.
export function errorDeNombre(nombre: string): string | null {
  if (nombre.length < 2 || nombre.length > 80) {
    return "El nombre debe tener entre 2 y 80 caracteres.";
  }
  return /[<>\r\n]|:\/\/|www\./i.test(nombre)
    ? "El nombre no puede incluir enlaces ni símbolos < >."
    : null;
}
