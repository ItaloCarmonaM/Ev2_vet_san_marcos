import { api } from "./api";

export async function listarCitas() {
  const respuesta = await api.get("/citas");
  return respuesta.data;
}

export async function crearCita(dto) {
  const respuesta = await api.post("/citas", dto);
  return respuesta.data;
}

export async function cambiarEstadoCita(id, estado) {
  const respuesta = await api.patch(`/citas/${id}/estado`, { estado });
  return respuesta.data;
}

export async function listarOcupadas() {
  const respuesta = await api.get("/citas/ocupadas");
  return respuesta.data;
}

export async function obtenerCita(id) {
  return (await api.get(`/citas/${id}`)).data;
}
export async function proponerHorario(id, { fecha, hora, nota }) {
  return (await api.post(`/citas/${id}/propuesta`, { fecha, hora, nota })).data;
}
export async function responderPropuesta(id, respuesta) { // 'aceptar' | 'rechazar'
  return (await api.patch(`/citas/${id}/respuesta`, { respuesta })).data;
}
export async function listarDisponibilidad() {
  const respuesta = await api.get("/citas/disponibilidad");
  return respuesta.data;
}