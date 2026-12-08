import { api } from "./api";

export async function listarCategorias() {
  const respuesta = await api.get("/categorias");
  return respuesta.data;
}

export async function crearCategoria(datos) {
  const respuesta = await api.post("/categorias", datos);
  return respuesta.data;
}

export async function actualizarCategoria(id, datos) {
  const respuesta = await api.put(`/categorias/${id}`, datos);
  return respuesta.data;
}

export async function eliminarCategoria(id) {
  await api.delete(`/categorias/${id}`);
}