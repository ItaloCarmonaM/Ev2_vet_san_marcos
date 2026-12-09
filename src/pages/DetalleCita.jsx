import { useEffect, useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import Boton from "../components/atoms/Boton";
import Cargando from "../components/atoms/Cargando";
import Alerta from "../components/atoms/Alerta";
import EtiquetaEstadoCita from "../components/atoms/EtiquetaEstadoCita";
import { obtenerCita } from "../services/citaService";
import { obtenerMensajeError } from "../services/errores";
import { useAuth } from "../hooks/useAuth";
import { useTituloPagina } from "../hooks/useTituloPagina";
import {
  formatearFecha,
  formatearPrecio,
  nombreDeServicio,
  nombreDeMascota,
  especieDeCita,
} from "../utils/formato";

// Comprobante de una cita. Los datos vienen de GET /citas/:id,
// así que se puede abrir directo, recargar o compartir el enlace (no usa location.state).
function DetalleCita() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [cita, setCita] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  useTituloPagina("Comprobante de cita");

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError("");
    obtenerCita(id)
      .then((datos) => {
        if (activo) setCita(datos);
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

  const rutaVolver = usuario?.rol === "dueno_mascota" || !usuario ? "/mis-citas" : "/admin/citas";
  const textoVolver = rutaVolver === "/mis-citas" ? "Volver a mis citas" : "Volver a las citas";

  if (cargando) {
    return (
      <PlantillaPublica>
        <Cargando texto="Cargando comprobante..." />
      </PlantillaPublica>
    );
  }

  if (error || !cita) {
    return (
      <PlantillaPublica>
        <Container className="py-5">
          <Row className="justify-content-center">
            <Col md={8} lg={6} className="text-center">
              <Alerta texto={error || "No se encontró la cita."} />
              <Boton texto={textoVolver} onClick={() => navigate(rutaVolver)} />
            </Col>
          </Row>
        </Container>
      </PlantillaPublica>
    );
  }

  const comprobante = cita.comprobante || `C-${String(cita.id).padStart(6, "0")}`;
  const horaCorta = String(cita.hora || "").slice(0, 5);
  const precio = Number(cita.precio_final ?? 0);
  const especie = especieDeCita(cita);
  const propuesta = cita.estado === "Propuesta" ? cita.propuesta : null;

  return (
    <PlantillaPublica>
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={8} lg={6}>
            <div className="card p-4 shadow-sm">
              <div className="text-center mb-3">
                <h1 className="h3 fw-bold text-primary mb-1">Comprobante de cita</h1>
                <p className="fs-5 fw-bold mb-0">{comprobante}</p>
              </div>

              <ul className="list-unstyled my-3">
                <li>
                  <strong>Mascota:</strong> {nombreDeMascota(cita)} {especie ? `(${especie})` : ""}
                </li>
                {cita.duenio?.nombre && (
                  <li>
                    <strong>Dueño:</strong> {cita.duenio.nombre}
                  </li>
                )}
                <li>
                  <strong>Servicio:</strong> {nombreDeServicio(cita)}
                </li>
                <li>
                  <strong>Fecha:</strong> {formatearFecha(cita.fecha)}
                </li>
                <li>
                  <strong>Hora:</strong> {horaCorta}
                </li>
                {cita.motivo && (
                  <li>
                    <strong>Motivo:</strong> {cita.motivo}
                  </li>
                )}
                <li>
                  <strong>Precio:</strong> ${formatearPrecio(precio)}
                </li>
                <li>
                  <strong>Estado:</strong> <EtiquetaEstadoCita estado={cita.estado} />
                </li>
              </ul>

              {propuesta && (
                <div className="alert alert-info">
                  <strong>Nuevo horario propuesto:</strong> {formatearFecha(propuesta.fecha)} a las{" "}
                  {String(propuesta.hora || "").slice(0, 5)}
                  {propuesta.nota && <div className="small mt-1">Nota: {propuesta.nota}</div>}
                </div>
              )}

              <div className="text-center">
                <Boton texto={textoVolver} onClick={() => navigate(rutaVolver)} />
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </PlantillaPublica>
  );
}

export default DetalleCita;
