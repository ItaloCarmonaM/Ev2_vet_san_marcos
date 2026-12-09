import { useEffect, useState } from "react";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import TablaCitas from "../components/organisms/TablaCitas";
import FormularioProponerHorario from "../components/organisms/FormularioProponerHorario";
import Cargando from "../components/atoms/Cargando";
import Alerta from "../components/atoms/Alerta";
import {
  listarCitas,
  cambiarEstadoCita,
  listarOcupadas,
  proponerHorario,
} from "../services/citaService";
import { obtenerMensajeError } from "../services/errores";

export default function AdminCitas() {
  const [citas, setCitas] = useState([]);
  const [ocupadas, setOcupadas] = useState([]);
  const [proponiendo, setProponiendo] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [exito, setExito] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargar() {
      try {
        const [datos, ocup] = await Promise.all([
          listarCitas(),
          Promise.resolve(listarOcupadas()).catch(() => []),
        ]);
        setCitas(datos);
        setOcupadas(Array.isArray(ocup) ? ocup : []);
      } catch (e) {
        setError(obtenerMensajeError(e));
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  async function cambiarEstado(id, estado) {
    setExito(""); setError("");
    try {
      const actualizada = await cambiarEstadoCita(id, estado);
      setCitas((prev) => prev.map((c) => c.id === actualizada.id ? actualizada : c));
      setExito("Estado actualizado correctamente.");
    } catch (e) {
      setError(obtenerMensajeError(e));
    }
  }

  async function proponer(datos) {
    setExito(""); setError("");
    try {
      const actualizada = await proponerHorario(proponiendo.id, datos);
      setCitas((prev) => prev.map((c) => c.id === actualizada.id ? actualizada : c));
      setProponiendo(null);
      setExito("Propuesta enviada. El dueño debe aceptarla o rechazarla desde Mis citas.");
    } catch (e) {
      setError(obtenerMensajeError(e));
    }
  }

  return (
    <PlantillaAdmin titulo="Administrar citas">
      {exito && <Alerta variante="success" texto={exito} />}
      {error && <Alerta texto={error} />}
      {proponiendo && (
        <FormularioProponerHorario
          key={proponiendo.id}
          cita={proponiendo}
          ocupadas={ocupadas}
          onProponer={proponer}
          onCancelar={() => setProponiendo(null)}
        />
      )}
      {cargando ? (
        <Cargando texto="Cargando citas..." />
      ) : (
        <TablaCitas
          citas={citas}
          onCambiarEstado={cambiarEstado}
          onProponer={(cita) => {
            setExito(""); setError("");
            setProponiendo(cita);
          }}
        />
      )}
    </PlantillaAdmin>
  );
}
