import { api } from "./api";

export async function obtenerResumenPanel() {
  const respuesta = await api.get("/panel/resumen");
  return respuesta.data;
}

export async function obtenerItemsCriticos(dias = 14) {
  const respuesta = await api.get("/panel/items-criticos", {
    params: { dias },
  });
  return respuesta.data;
}

export async function obtenerReporteAtenciones(filtros = {}) {
  const respuesta = await api.get("/panel/reportes/atenciones", {
    params: filtros,
  });
  return respuesta.data;
}

export async function obtenerReportePacientesNuevos(filtros = {}) {
  const respuesta = await api.get("/panel/reportes/pacientes-nuevos", {
    params: filtros,
  });
  return respuesta.data;
}

export async function obtenerReporteCitas(filtros = {}) {
  const respuesta = await api.get("/panel/reportes/citas", {
    params: filtros,
  });
  return respuesta.data;
}