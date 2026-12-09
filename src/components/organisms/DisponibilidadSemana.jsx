import { useEffect, useState } from "react";
import Badge from "react-bootstrap/Badge";
import Cargando from "../atoms/Cargando";
import Alerta from "../atoms/Alerta";
import { listarDisponibilidad } from "../../services/citaService";
import { obtenerMensajeError } from "../../services/errores";
import { formatearFecha } from "../../utils/formato";

const COLOR = {
  "Normal": "success",
  "Reducida": "warning",
  "Crítica": "danger",
  "Sin disponibilidad": "secondary",
};

function DisponibilidadSemana() {
  const [dias, setDias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargar() {
      try {
        setDias(await listarDisponibilidad());
      } catch (e) {
        setError(obtenerMensajeError(e));
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  if (cargando) return <Cargando texto="Cargando disponibilidad..." />;
  if (error) return <Alerta texto={error} />;

  return (
    <div className="d-flex flex-wrap gap-2 justify-content-center">
      {dias.map((d) => (
        <div key={d.fecha} className="card p-2 text-center" style={{ minWidth: 120 }}>
          <small className="text-muted">{formatearFecha(d.fecha)}</small>
          <Badge bg={COLOR[d.nivel] || "secondary"}>{d.nivel}</Badge>
        </div>
      ))}
    </div>
  );
}

export default DisponibilidadSemana;