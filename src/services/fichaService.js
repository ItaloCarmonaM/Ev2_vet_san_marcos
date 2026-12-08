import { api } from "./api";

// Atenciones 

export async function crearAtencion(mascotaId, dto) {
  const respuesta = await api.post(`/mascotas/${mascotaId}/atenciones`, dto);
  return respuesta.data;
}

export async function actualizarAtencion(mascotaId, atencionId, dto) {
  const respuesta = await api.put(`/mascotas/${mascotaId}/atenciones/${atencionId}`, dto);
  return respuesta.data;
}

export async function eliminarAtencion(mascotaId, atencionId) {
  await api.delete(`/mascotas/${mascotaId}/atenciones/${atencionId}`);
}

// Vacunas 

export async function crearVacuna(mascotaId, dto) {
  const respuesta = await api.post(`/mascotas/${mascotaId}/vacunas`, dto);
  return respuesta.data;
}

export async function actualizarVacuna(mascotaId, vacunaId, dto) {
  const respuesta = await api.put(`/mascotas/${mascotaId}/vacunas/${vacunaId}`, dto);
  return respuesta.data;
}

export async function eliminarVacuna(mascotaId, vacunaId) {
  await api.delete(`/mascotas/${mascotaId}/vacunas/${vacunaId}`);
}

// { generado_el, dias_de_aviso, resumen: { vencidas, por_vencer }, alertas }
export async function listarAlertasVacunas() {
  const respuesta = await api.get("/mascotas/alertas-vacunas");
  return respuesta.data;
}