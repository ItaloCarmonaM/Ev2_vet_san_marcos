import { useEffect, useState } from "react";
import { Row, Col } from "react-bootstrap";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import CampoFormulario from "../components/molecules/CampoFormulario";
import Boton from "../components/atoms/Boton";
import Cargando from "../components/atoms/Cargando";
import Alerta from "../components/atoms/Alerta";
import {
  obtenerReporteAtenciones,
  obtenerReportePacientesNuevos,
  obtenerReporteCitas,
} from "../services/panelService";
import { obtenerMensajeError } from "../services/errores";
import { formatearPrecio } from "../utils/formato";

const OPCIONES_AGRUPAR = [
  { valor: "dia", texto: "Por día" },
  { valor: "semana", texto: "Por semana" },
  { valor: "mes", texto: "Por mes" },
];

export default function AdminReportes() {
  const [filtros, setFiltros] = useState({ desde: "", hasta: "", agrupar: "dia" });
  const [atenciones, setAtenciones] = useState(null);
  const [pacientes, setPacientes] = useState(null);
  const [citas, setCitas] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  async function cargarReportes(paramsActuales) {
    setCargando(true);
    setError("");
    const query = { agrupar: paramsActuales.agrupar || "dia" };
    if (paramsActuales.desde) query.desde = paramsActuales.desde;
    if (paramsActuales.hasta) query.hasta = paramsActuales.hasta;

    try {
      const [repAtenciones, repPacientes, repCitas] = await Promise.all([
        obtenerReporteAtenciones(query),
        obtenerReportePacientesNuevos(query),
        obtenerReporteCitas(query),
      ]);
      setAtenciones(repAtenciones);
      setPacientes(repPacientes);
      setCitas(repCitas);
    } catch (e) {
      setError(obtenerMensajeError(e));
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarReportes(filtros);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function manejarCambio(e) {
    const { name, value } = e.target;
    setFiltros((anterior) => ({ ...anterior, [name]: value }));
  }

  function handleFiltrar(e) {
    e.preventDefault();
    cargarReportes(filtros);
  }

  function limpiarFiltros() {
    const limpio = { desde: "", hasta: "", agrupar: "dia" };
    setFiltros(limpio);
    cargarReportes(limpio);
  }

  const esAdminConIngresos = citas && typeof citas.ingresos_completadas === "number";

  return (
    <PlantillaAdmin titulo="Reportes de gestión">
      <form onSubmit={handleFiltrar} className="card p-3 shadow-sm mb-4" noValidate>
        <Row className="g-3 align-items-end">
          <Col md={3}>
            <CampoFormulario
              id="desde"
              name="desde"
              etiqueta="Desde"
              tipo="date"
              valor={filtros.desde}
              onChange={manejarCambio}
            />
          </Col>
          <Col md={3}>
            <CampoFormulario
              id="hasta"
              name="hasta"
              etiqueta="Hasta"
              tipo="date"
              valor={filtros.hasta}
              onChange={manejarCambio}
            />
          </Col>
          <Col md={3}>
            <CampoFormulario
              id="agrupar"
              name="agrupar"
              etiqueta="Agrupar por"
              tipo="select"
              opciones={OPCIONES_AGRUPAR}
              valor={filtros.agrupar}
              onChange={manejarCambio}
            />
          </Col>
          <Col md={3} className="d-flex gap-2 mb-3">
            <Boton tipo="submit" texto="Aplicar" variante="primary" className="flex-grow-1" />
            <Boton texto="Limpiar" variante="outline-secondary" onClick={limpiarFiltros} />
          </Col>
        </Row>
      </form>

      {cargando ? (
        <Cargando texto="Generando reportes..." />
      ) : error ? (
        <Alerta texto={error} />
      ) : (
        <>
          {citas?.periodo && (
            <p className="text-muted small mb-3">
              Período consultado: <strong>{citas.periodo.desde}</strong> al{" "}
              <strong>{citas.periodo.hasta}</strong> (agrupado por {citas.periodo.agrupar})
            </p>
          )}

          {/* Resumen de totales */}
          <Row className="g-3 mb-4">
            <Col xs={6} md={3}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="text-muted small">Total citas</div>
                  <div className="fs-3 fw-bold text-primary">{citas?.total ?? 0}</div>
                  <div className="text-muted small">
                    Completadas: {citas?.por_estado?.Completada ?? 0}
                  </div>
                </div>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="text-muted small">Atenciones médicas</div>
                  <div className="fs-3 fw-bold text-success">{atenciones?.total ?? 0}</div>
                  <div className="text-muted small">
                    Mascotas atendidas: {atenciones?.mascotas_atendidas ?? 0}
                  </div>
                </div>
              </div>
            </Col>
            <Col xs={6} md={3}>
              <div className="card shadow-sm h-100">
                <div className="card-body">
                  <div className="text-muted small">Pacientes nuevos</div>
                  <div className="fs-3 fw-bold text-info">{pacientes?.total ?? 0}</div>
                  <div className="text-muted small">Mascotas registradas</div>
                </div>
              </div>
            </Col>
            {esAdminConIngresos && (
              <Col xs={6} md={3}>
                <div className="card shadow-sm h-100">
                  <div className="card-body">
                    <div className="text-muted small">Ingresos (completadas)</div>
                    <div className="fs-3 fw-bold text-dark">
                      ${formatearPrecio(citas.ingresos_completadas)}
                    </div>
                    <div className="text-muted small">Solo visible para administrador</div>
                  </div>
                </div>
              </Col>
            )}
          </Row>

          {/* Desglose de citas por estado */}
          {citas?.por_estado && (
            <section className="mb-4">
              <h2 className="h5 fw-bold mb-2">Citas por estado</h2>
              <Row className="g-2">
                {Object.entries(citas.por_estado).map(([estado, cantidad]) => (
                  <Col key={estado} xs={6} md={2}>
                    <div className="card text-center shadow-sm">
                      <div className="card-body py-2">
                        <div className="text-muted small">{estado}</div>
                        <div className="fs-5 fw-bold">{cantidad}</div>
                      </div>
                    </div>
                  </Col>
                ))}
              </Row>
            </section>
          )}

          {/* Servicios más solicitados */}
          <section className="mb-4">
            <h2 className="h5 fw-bold mb-2">Servicios más solicitados</h2>
            {!citas?.por_servicio?.length ? (
              <p className="text-muted">No hay citas registradas en este período.</p>
            ) : (
              <div className="card shadow-sm">
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Servicio</th>
                        <th>Citas solicitadas</th>
                        {esAdminConIngresos && <th>Ingresos</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {citas.por_servicio.map((s) => (
                        <tr key={s.codigo}>
                          <td>{s.codigo}</td>
                          <td className="fw-semibold">{s.nombre}</td>
                          <td>{s.total}</td>
                          {esAdminConIngresos && (
                            <td>
                              {typeof s.ingresos === "number"
                                ? `$${formatearPrecio(s.ingresos)}`
                                : "—"}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          {/* Atenciones por registrador y Pacientes por especie */}
          <Row className="g-4">
            <Col md={6}>
              <h2 className="h5 fw-bold mb-2">Atenciones por profesional</h2>
              {!atenciones?.por_registrador?.length ? (
                <p className="text-muted">Sin atenciones registradas en el período.</p>
              ) : (
                <div className="card shadow-sm">
                  <div className="table-responsive">
                    <table className="table table-sm table-hover align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Profesional</th>
                          <th>Atenciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {atenciones.por_registrador.map((r) => (
                          <tr key={r.id}>
                            <td>{r.nombre}</td>
                            <td className="fw-semibold">{r.total}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </Col>

            <Col md={6}>
              <h2 className="h5 fw-bold mb-2">Pacientes nuevos por especie</h2>
              {!pacientes?.por_especie?.length ? (
                <p className="text-muted">Sin pacientes nuevos en el período.</p>
              ) : (
                <div className="card shadow-sm">
                  <div className="table-responsive">
                    <table className="table table-sm table-hover align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Especie</th>
                          <th>Registros</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pacientes.por_especie.map((e) => (
                          <tr key={e.especie}>
                            <td>{e.especie}</td>
                            <td className="fw-semibold">{e.total}</td>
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
    </PlantillaAdmin>
  );
}