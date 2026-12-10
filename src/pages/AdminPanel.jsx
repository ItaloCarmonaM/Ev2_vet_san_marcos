import { useEffect, useState } from "react";
import { Row, Col, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import Boton from "../components/atoms/Boton";
import Cargando from "../components/atoms/Cargando";
import Alerta from "../components/atoms/Alerta";
import { obtenerResumenPanel, obtenerItemsCriticos } from "../services/panelService";
import { obtenerMensajeError } from "../services/errores";

const OPCIONES_DIAS = [7, 14, 30];

function varianteNivel(nivel) {
  if (nivel === "Sin disponibilidad") return "danger";
  if (nivel === "Crítica") return "warning";
  return "info";
}

export default function AdminPanel() {
  const navigate = useNavigate();
  const [resumen, setResumen] = useState(null);
  const [criticos, setCriticos] = useState(null);
  const [dias, setDias] = useState(14);
  const [cargando, setCargando] = useState(true);
  const [cargandoCriticos, setCargandoCriticos] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    async function cargarInicial() {
      setCargando(true);
      setError("");
      try {
        const [dataResumen, dataCriticos] = await Promise.all([
          obtenerResumenPanel(),
          obtenerItemsCriticos(14),
        ]);
        if (!activo) return;
        setResumen(dataResumen);
        setCriticos(dataCriticos);
      } catch (e) {
        if (activo) setError(obtenerMensajeError(e));
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargarInicial();
    return () => {
      activo = false;
    };
  }, []);

  async function cambiarVentanaDias(nuevoDias) {
    setDias(nuevoDias);
    setCargandoCriticos(true);
    setError("");
    try {
      const dataCriticos = await obtenerItemsCriticos(nuevoDias);
      setCriticos(dataCriticos);
    } catch (e) {
      setError(obtenerMensajeError(e));
    } finally {
      setCargandoCriticos(false);
    }
  }

  return (
    <PlantillaAdmin titulo="Panel operativo">
      {cargando ? (
        <Cargando texto="Cargando indicadores del panel..." />
      ) : error ? (
        <Alerta texto={error} />
      ) : (
        <>
          {resumen?.generado_el && (
            <p className="text-muted small mb-3">
              Actualizado el {resumen.generado_el.fecha} a las {resumen.generado_el.hora}
            </p>
          )}

          {/* KPIs principales */}
          <Row className="g-3 mb-4">
            <Col xs={6} md={3}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="text-muted small">Citas hoy</div>
                  <div className="fs-3 fw-bold text-primary">{resumen?.citas?.hoy ?? 0}</div>
                  <div className="text-muted small">
                    Próximos 7 días: {resumen?.citas?.proximos_7_dias ?? 0}
                  </div>
                </div>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="text-muted small">Pendientes por confirmar</div>
                  <div className="fs-3 fw-bold text-warning">
                    {resumen?.citas?.pendientes_por_confirmar ?? 0}
                  </div>
                  <div className="text-muted small">
                    Propuestas sin respuesta: {resumen?.citas?.propuestas_sin_respuesta ?? 0}
                  </div>
                </div>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="text-muted small">Días en riesgo (7d)</div>
                  <div className="fs-3 fw-bold text-danger">
                    {resumen?.disponibilidad?.dias_en_riesgo_proximos_7_dias ?? 0}
                  </div>
                  <div className="text-muted small">
                    Mascotas activas: {resumen?.pacientes?.mascotas_activas ?? 0}
                  </div>
                </div>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="text-muted small">Atenciones (30 días)</div>
                  <div className="fs-3 fw-bold text-success">
                    {resumen?.pacientes?.atenciones_ultimos_30_dias ?? 0}
                  </div>
                  <div className="text-muted small">
                    Pacientes nuevos: {resumen?.pacientes?.nuevos_ultimos_30_dias ?? 0}
                  </div>
                </div>
              </div>
            </Col>
          </Row>

          {/* Resumen de catálogo y usuarios */}
          <Row className="g-3 mb-4">
            <Col md={4}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h6 fw-bold text-primary mb-2">Catálogo</h2>
                  <p className="mb-1">
                    <strong>{resumen?.catalogo?.servicios ?? 0}</strong> servicios activos
                  </p>
                  <p className="mb-0 text-muted small">
                    Agrupados en {resumen?.catalogo?.categorias ?? 0} categorías
                  </p>
                </div>
              </div>
            </Col>
            <Col md={8}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <h2 className="h6 fw-bold text-primary mb-2">Usuarios activos</h2>
                  <div className="d-flex flex-wrap gap-4">
                    <div>
                      <span className="text-muted small d-block">Dueños de mascota</span>
                      <strong>{resumen?.usuarios?.activos_por_rol?.dueno_mascota ?? 0}</strong>
                    </div>
                    <div>
                      <span className="text-muted small d-block">Recepcionistas</span>
                      <strong>{resumen?.usuarios?.activos_por_rol?.recepcionista ?? 0}</strong>
                    </div>
                    <div>
                      <span className="text-muted small d-block">Administradores</span>
                      <strong>{resumen?.usuarios?.activos_por_rol?.administrador ?? 0}</strong>
                    </div>
                    <div>
                      <span className="text-muted small d-block">Inactivos</span>
                      <strong>{resumen?.usuarios?.inactivos ?? 0}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </Col>
          </Row>

          {/* Ítems críticos */}
          <section className="mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h2 className="h4 fw-bold mb-0">Ítems críticos y alertas</h2>
                {criticos?.criterios?.descripcion && (
                  <p className="text-muted small mb-0">{criticos.criterios.descripcion}</p>
                )}
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="text-muted small">Ventana:</span>
                {OPCIONES_DIAS.map((opcion) => (
                  <Boton
                    key={opcion}
                    texto={`${opcion} días`}
                    variante={dias === opcion ? "primary" : "outline-secondary"}
                    className="btn-sm"
                    onClick={() => cambiarVentanaDias(opcion)}
                  />
                ))}
              </div>
            </div>

            {cargandoCriticos ? (
              <Cargando texto="Actualizando ítems críticos..." />
            ) : (
              <>
                <h3 className="h5 fw-bold mb-2">Disponibilidad crítica</h3>
                {!criticos?.disponibilidad?.length ? (
                  <p className="text-muted mb-4">
                    No hay días con disponibilidad crítica en los próximos {dias} días.
                  </p>
                ) : (
                  <div className="card shadow-sm mb-4">
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead>
                          <tr>
                            <th>Fecha</th>
                            <th>Día</th>
                            <th>Ocupación</th>
                            <th>Bloques libres</th>
                            <th>Nivel</th>
                          </tr>
                        </thead>
                        <tbody>
                          {criticos.disponibilidad.map((item) => (
                            <tr key={item.fecha}>
                              <td>{item.fecha}</td>
                              <td className="text-capitalize">{item.dia}</td>
                              <td>
                                {item.ocupados}/{item.total} ({item.porcentaje_ocupacion}%)
                              </td>
                              <td>{item.libres}</td>
                              <td>
                                <Badge bg={varianteNivel(item.nivel)}>{item.nivel}</Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <Row className="g-4">
                  <Col md={6}>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h3 className="h5 fw-bold mb-0">
                        Pendientes por confirmar ({criticos?.pendientes_por_confirmar?.length ?? 0})
                      </h3>
                      <Boton
                        texto="Gestionar citas"
                        variante="outline-primary"
                        className="btn-sm"
                        onClick={() => navigate("/admin/citas")}
                      />
                    </div>
                    {!criticos?.pendientes_por_confirmar?.length ? (
                      <p className="text-muted">Sin citas pendientes próximas.</p>
                    ) : (
                      <div className="card shadow-sm">
                        <div className="table-responsive">
                          <table className="table table-sm table-hover align-middle mb-0">
                            <thead>
                              <tr>
                                <th>Fecha</th>
                                <th>Hora</th>
                                <th>Mascota</th>
                                <th>Servicio</th>
                              </tr>
                            </thead>
                            <tbody>
                              {criticos.pendientes_por_confirmar.map((c) => (
                                <tr key={c.id}>
                                  <td>{c.fecha}</td>
                                  <td>{String(c.hora || "").slice(0, 5)}</td>
                                  <td>{c.mascota}</td>
                                  <td>{c.servicio}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </Col>

                  <Col md={6}>
                    <h3 className="h5 fw-bold mb-2">
                      Propuestas sin respuesta ({criticos?.propuestas_sin_respuesta?.length ?? 0})
                    </h3>
                    {!criticos?.propuestas_sin_respuesta?.length ? (
                      <p className="text-muted">Sin propuestas pendientes de respuesta.</p>
                    ) : (
                      <div className="card shadow-sm">
                        <div className="table-responsive">
                          <table className="table table-sm table-hover align-middle mb-0">
                            <thead>
                              <tr>
                                <th>Mascota</th>
                                <th>Servicio</th>
                                <th>Original</th>
                                <th>Propuesta</th>
                              </tr>
                            </thead>
                            <tbody>
                              {criticos.propuestas_sin_respuesta.map((c) => (
                                <tr key={c.id}>
                                  <td>{c.mascota}</td>
                                  <td>{c.servicio}</td>
                                  <td>
                                    {c.fecha} {String(c.hora || "").slice(0, 5)}
                                  </td>
                                  <td>
                                    {c.propuesta
                                      ? `${c.propuesta.fecha} ${String(c.propuesta.hora || "").slice(0, 5)}`
                                      : "—"}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </Col>
                </Row>
              </>
            )}
          </section>
        </>
      )}
    </PlantillaAdmin>
  );
}