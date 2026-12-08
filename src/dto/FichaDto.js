export function atencionRequestDto(formulario) {
  return {
    ...(formulario.fecha ? { fecha: formulario.fecha } : {}),
    motivo: formulario.motivo.trim(),
    diagnostico: formulario.diagnostico.trim(),
    tratamiento: String(formulario.tratamiento ?? "").trim(),
    medicamentos: String(formulario.medicamentos ?? "").trim(),
    proximo_control: formulario.proximo_control || null,
  };
}

export function vacunaRequestDto(formulario) {
  return {
    nombre: formulario.nombre.trim(),
    fecha_aplicacion: formulario.fecha_aplicacion,
    proxima_dosis: formulario.proxima_dosis || null,
  };
}