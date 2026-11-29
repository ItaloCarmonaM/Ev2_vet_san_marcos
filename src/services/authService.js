import { api } from "./api";

export async function login(dto) {
  const respuesta = await api.post("/auth/login", dto);
  return respuesta.data;
}

export async function registrar(dto) {
  const respuesta = await api.post("/auth/register", dto);
  return respuesta.data;
}

export async function obtenerPerfil() {
  const respuesta = await api.get("/auth/me");
  return respuesta.data.usuario;
}


export async function actualizarMiPerfil(dto) {
  const respuesta = await api.patch("/auth/me", dto);
  return respuesta.data.usuario;
}
