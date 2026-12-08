import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Row, Col } from "react-bootstrap";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import Boton from "../components/atoms/Boton";
import Alerta from "../components/atoms/Alerta";
import Cargando from "../components/atoms/Cargando";
import EtiquetaEstadoCita from "../components/atoms/EtiquetaEstadoCita";
import EtiquetaActivo from "../components/atoms/EtiquetaActivo";
import { ETIQUETA_ROL } from "../data/roles";
import { obtenerCitasUsuario } from "../services/usuarioService";
import { obtenerMensajeError } from "../services/errores";
import { formatearPrecio } from "../utils/formato";

const ESTADOS = ["Pendiente", "Confirmada", "Propuesta", "Completada", "Cancelada"];

export default function AdminUsuarioCitas() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError("");
    obtenerCitasUsuario(id)
      .then((res) => {
        if (activo) setDatos(res);
      })
      .catch((e) => {
        if (activo) setError(obtenerMensajeError(e));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [id]);

  const usuario = datos?.usuario;
  const resumen = datos?.resumen || {};
  const citas = datos?.citas || [];
  const porEstado = resumen.por_estado || resumen.porEstado || resumen;

  return (
    <PlantillaAdmin titulo="Historial de citas por usuario">
      <div className="mb-3">
        <Boton
          texto="Volver a usuarios"
          variante="outline-secondary"
          className="btn-sm"
          onClick={() => navigate("/admin/usuarios")}
        />
      </div>

      {cargando ? (
        <Cargando texto="Cargando historial del usuario..." />
      ) : error ? (
        <Alerta texto={error} />
      ) : (
        <>
          {usuario && (
            <div className="card shadow-sm mb-4">
              <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
                <div>
                  <h2 className="h5 fw-bold mb-1">{usuario.nombre}</h2>
                  <p className="text-muted mb-0">
                    {usuario.email} · {ETIQUETA_ROL[usuario.rol] || usuario.rol}
                  </p>
                </div>
                {typeof usuario.activo === "boolean" && (
                  <EtiquetaActivo activo={usuario.activo} />
                )}
              </div>
            </div>
          )}

          <Row className="g-3 mb-4">
            <Col xs={6} md={2}>
              <div className="card text-center shadow-sm h-100">
                <div className="card-body py-3">
                  <div className="text-muted small">Total</div>
                  <div className="fs-4 fw-bold text-primary">
                    {resumen.total ?? citas.length}
                  </div>
                </div>
              </div>
            </Col>
            {ESTADOS.map((estado) => (
              <Col key={estado} xs={6} md={2}>
                <div className="card text-center shadow-sm h-100">
                  <div className="card-body py-3">
                    <div className="text-muted small">{estado}</div>
                    <div className="fs-4 fw-bold">
                      {porEstado[estado] ??
                        citas.filter((c) => c.estado === estado).length}
                    </div>
                  </div>
                </div>
              </Col>
            ))}
          </Row>

          <h2 className="h4 fw-bold mb-3">Citas registradas</h2>
          {citas.length === 0 ? (
            <p className="text-center text-muted py-4">
              Este usuario no tiene citas registradas.
            </p>
          ) : (
            <div className="card shadow-sm">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Hora</th>
                      <th>Mascota</th>
                      <th>Servicio</th>
                      <th>Estado</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {citas.map((c) => (
                      <tr key={c.id}>
                        <td>{c.fecha}</td>
                        <td>{String(c.hora || "").slice(0, 5)}</td>
                        <td>{c.mascota?.nombre || c.mascota_nombre || "—"}</td>
                        <td>{c.servicio?.nombre || c.servicio_nombre || "—"}</td>
                        <td>
                          <EtiquetaEstadoCita estado={c.estado} />
                        </td>
                        <td>
                          {c.precio_final != null
                            ? `$${formatearPrecio(c.precio_final)}`
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </PlantillaAdmin>
  );
}