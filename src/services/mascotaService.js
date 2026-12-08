import { api } from "./api";

export async function listarMascotas() {
  const respuesta = await api.get("/mascotas");
  return respuesta.data;
}

export async function obtenerMascota(id) {
  const respuesta = await api.get(`/mascotas/${id}`);
  return respuesta.data;
}

export async function crearMascota(dto) {
  const respuesta = await api.post("/mascotas", dto);
  return respuesta.data;
}

export async function actualizarMascota(id, dto) {
  const respuesta = await api.put(`/mascotas/${id}`, dto);
  return respuesta.data;
}

export async function eliminarMascota(id) {
  await api.delete(`/mascotas/${id}`);
}

export async function obtenerFicha(id) {
  const respuesta = await api.get(`/mascotas/${id}/ficha`);
  return respuesta.data;
}