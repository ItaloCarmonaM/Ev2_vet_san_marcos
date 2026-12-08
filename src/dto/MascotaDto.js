// Los campos opcionales vacíos viajan como null; el peso viaja como número
export function mascotaRequestDto(formulario) {
  const peso = String(formulario.peso_kg ?? "").trim().replace(",", ".");
  return {
    nombre: formulario.nombre.trim(),
    especie: formulario.especie,
    raza: String(formulario.raza ?? "").trim() || null,
    fecha_nacimiento: formulario.fecha_nacimiento || null,
    peso_kg: peso === "" ? null : Number(peso),
  };
}