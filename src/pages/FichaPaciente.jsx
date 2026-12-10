import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import DatosPaciente from "../components/molecules/DatosPaciente";
import AlertaVacunas from "../components/molecules/AlertaVacunas";
import HistorialAtenciones from "../components/organisms/HistorialAtenciones";
import TablaVacunas from "../components/organisms/TablaVacunas";
import Boton from "../components/atoms/Boton";
import Cargando from "../components/atoms/Cargando";
import Alerta from "../components/atoms/Alerta";
import { obtenerFicha } from "../services/mascotaService";
import { obtenerMensajeError } from "../services/errores";

export default function FichaPaciente() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ficha, setFicha] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError("");
    obtenerFicha(id)
      .then((datos) => {
        if (activo) setFicha(datos);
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

  return (
    <PlantillaAdmin titulo={ficha ? `Ficha de ${ficha.mascota.nombre}` : "Ficha del paciente"}>
      <Boton
        texto="← Volver a pacientes"
        variante="link"
        className="px-0 mb-3"
        onClick={() => navigate("/veterinario")}
      />

      {cargando ? (
        <Cargando texto="Cargando la ficha..." />
      ) : error ? (
        <Alerta texto={error} />
      ) : (
        <>
          <DatosPaciente mascota={ficha.mascota} />

          <section className="mb-5">
            <h2 className="h4 fw-bold mb-3">Historial de atenciones</h2>
            <HistorialAtenciones atenciones={ficha.atenciones} />
          </section>

          <section className="mb-5">
            <h2 className="h4 fw-bold mb-3">Vacunas</h2>
            <AlertaVacunas
              nombre={ficha.mascota.nombre}
              vacunas={ficha.vacunas}
              resumen={ficha.resumen_vacunas}
            />
            <TablaVacunas vacunas={ficha.vacunas} />
          </section>
        </>
      )}
    </PlantillaAdmin>
  );
}