export function loginRequestDto(formulario) {
  return {
    email: formulario.email.trim().toLowerCase(),
    password: formulario.password,
  };
}

export function registroRequestDto(formulario) {
  const dto = {
    nombre: formulario.nombre.trim(),
    email: formulario.email.trim().toLowerCase(),
    password: formulario.clave,
  };
  if (formulario.telefono?.trim()) {
    dto.telefono = formulario.telefono.trim();
  }
  return dto;
}