import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import TablaCitas from "../components/organisms/TablaCitas";
import TablaPacientes from "../components/organisms/TablaPacientes";
import BuscadorPacientes from "../components/molecules/BuscadorPacientes";
import Cargando from "../components/atoms/Cargando";
import Alerta from "../components/atoms/Alerta";
import { useCitas } from "../hooks/useCitas";
import { fechaHoy } from "../utils/horario";
import { filtrarPacientes } from "../utils/pacientes";
import { listarMascotas } from "../services/mascotaService";
import { obtenerMensajeError } from "../services/errores";

export default function PanelVeterinario() {
  const navigate = useNavigate();
  const { citas } = useCitas();
  const [pacientes, setPacientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const datos = await listarMascotas();
        if (activo) setPacientes(datos);
      } catch (e) {
        if (activo) setError(obtenerMensajeError(e));
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, []);

  const hoy = fechaHoy();
  const agenda = citas
    .filter((c) => (c.estado === "Pendiente" || c.estado === "Confirmada") && c.fecha >= hoy)
    .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`));

  return (
    <PlantillaAdmin titulo="Panel clínico">
      <section className="mb-5">
        <h2 className="h4 fw-bold">Agenda</h2>
        <p className="text-muted">Citas pendientes y confirmadas, desde hoy en adelante.</p>
        <TablaCitas citas={agenda} />
      </section>

      <section>
        <h2 className="h4 fw-bold mb-3">Pacientes</h2>
        <BuscadorPacientes valor={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
        {cargando ? (
          <Cargando texto="Cargando pacientes..." />
        ) : error ? (
          <Alerta texto={error} />
        ) : (
          <TablaPacientes
            pacientes={filtrarPacientes(pacientes, busqueda)}
            onVerFicha={(p) => navigate(`/veterinario/paciente/${p.id}`)}
          />
        )}
      </section>
    </PlantillaAdmin>
  );
}