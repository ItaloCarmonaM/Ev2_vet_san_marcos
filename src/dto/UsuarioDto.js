export function crearUsuarioRequestDto(formulario) {
  const dto = {
    nombre: formulario.nombre.trim(),
    email: formulario.email.trim().toLowerCase(),
    password: formulario.password,
    rol: formulario.rol,
  };
  if (formulario.telefono?.trim()) {
    dto.telefono = formulario.telefono.trim();
  }
  return dto;
}

export function editarUsuarioRequestDto(formulario) {
  const dto = {
    nombre: formulario.nombre.trim(),
    email: formulario.email.trim().toLowerCase(),
  };
  if (formulario.telefono !== undefined) {
    dto.telefono = formulario.telefono.trim();
  }
  return dto;
}