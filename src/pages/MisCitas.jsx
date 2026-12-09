import { useEffect, useState } from "react";
import { Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import ListaMisCitas from "../components/organisms/ListaMisCitas";
import Boton from "../components/atoms/Boton";
import Cargando from "../components/atoms/Cargando";
import Alerta from "../components/atoms/Alerta";
import { listarCitas, responderPropuesta } from "../services/citaService";
import { obtenerMensajeError } from "../services/errores";
import { useTituloPagina } from "../hooks/useTituloPagina";

function MisCitas() {
  const navigate = useNavigate();
  const [citas, setCitas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [exito, setExito] = useState("");
  const [error, setError] = useState("");
  useTituloPagina("Mis citas");

  // Se pide la lista al entrar, así aparecen las citas recién solicitadas
  useEffect(() => {
    let activo = true;
    listarCitas()
      .then((lista) => {
        if (activo) setCitas(Array.isArray(lista) ? lista : []);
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
  }, []);

  async function responder(cita, respuesta) {
    setExito("");
    setError("");
    try {
      const actualizada = await responderPropuesta(cita.id, respuesta);
      setCitas((anterior) => anterior.map((c) => (c.id === actualizada.id ? actualizada : c)));
      setExito(
        respuesta === "aceptar"
          ? "Aceptaste el nuevo horario: tu cita quedó confirmada."
          : "Rechazaste la propuesta: la cita fue cancelada."
      );
    } catch (e) {
      setError(obtenerMensajeError(e));
    }
  }

  return (
    <PlantillaPublica>
      <Container className="py-4">
        <header className="mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
          <h1 className="fw-bold text-primary mb-0">Mis citas</h1>
          <Boton texto="Solicitar cita" onClick={() => navigate("/solicitar-cita")} />
        </header>

        {exito && <Alerta variante="success" texto={exito} />}
        {error && <Alerta texto={error} />}
        {cargando ? (
          <Cargando texto="Cargando tus citas..." />
        ) : (
          <ListaMisCitas
            citas={citas}
            onSolicitar={() => navigate("/solicitar-cita")}
            onVerDetalle={(cita) => navigate(`/cita/${cita.id}`)}
            onResponder={responder}
          />
        )}
      </Container>
    </PlantillaPublica>
  );
}

export default MisCitas;
