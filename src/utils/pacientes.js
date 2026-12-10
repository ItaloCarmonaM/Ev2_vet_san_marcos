import { normalizarTexto } from "./formato";

// Un paciente es una mascota de la API: { id, nombre, especie, raza, duenio: { id, nombre } }
export function filtrarPacientes(pacientes, texto) {
  const buscado = normalizarTexto(texto.trim());
  return pacientes.filter(
    (p) =>
      normalizarTexto(p.nombre).includes(buscado) ||
      normalizarTexto(p.duenio?.nombre ?? "").includes(buscado)
  );
}

// "2022-03-15" -> "4 años", "8 meses" o "Menos de 1 mes". Sin fecha: "No registrada"
export function edadDe(fechaNacimiento, hoy = new Date()) {
  if (!fechaNacimiento) return "No registrada";
  const [anio, mes, dia] = String(fechaNacimiento).split("-").map(Number);
  let meses = (hoy.getFullYear() - anio) * 12 + (hoy.getMonth() + 1 - mes);
  if (hoy.getDate() < dia) meses -= 1;
  if (meses < 1) return "Menos de 1 mes";
  if (meses < 12) return `${meses} ${meses === 1 ? "mes" : "meses"}`;
  const anios = Math.floor(meses / 12);
  return `${anios} ${anios === 1 ? "año" : "años"}`;
}