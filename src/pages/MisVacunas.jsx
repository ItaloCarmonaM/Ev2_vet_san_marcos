import { useEffect, useState } from "react";
import { Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import AlertaVacunas from "../components/molecules/AlertaVacunas";
import TablaVacunas from "../components/organisms/TablaVacunas";
import EtiquetaEspecie from "../components/atoms/EtiquetaEspecie";
import Boton from "../components/atoms/Boton";
import Cargando from "../components/atoms/Cargando";
import Alerta from "../components/atoms/Alerta";
import { listarMascotas, obtenerFicha } from "../services/mascotaService";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { obtenerMensajeError } from "../services/errores";
import AvisoAlertasVacunas from "../components/molecules/AvisoAlertasVacunas";
import { listarAlertasVacunas } from "../services/fichaService";

function MisVacunas() {
  const navigate = useNavigate();
  const [fichas, setFichas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [alertas, setAlertas] = useState(null);
  useTituloPagina("Mis vacunas");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const mascotas = await listarMascotas();
        const [datos, resumenAlertas] = await Promise.all([
          Promise.all(mascotas.map((m) => obtenerFicha(m.id))),
          Promise.resolve(listarAlertasVacunas()).catch(() => null),
        ]);
        if (activo) {
          setFichas(datos);
          setAlertas(resumenAlertas);
        }
      } catch (e) {
        if (activo) setError(obtenerMensajeError(e));
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, []);

  return (
    <PlantillaPublica>
      <Container className="py-4">
        <header className="mb-4 text-center">
          <h1 className="fw-bold text-primary">Historial de vacunación</h1>
          <p className="text-muted fs-5">Revisa qué vacunas están al día y cuáles están por vencer.</p>
        </header>
        {!cargando && !error && <AvisoAlertasVacunas alertas={alertas} />}
        {cargando ? (
          <Cargando texto="Cargando las vacunas..." />
        ) : error ? (
          <Alerta texto={error} />
        ) : fichas.length === 0 ? (
          <div className="text-center text-muted py-5">
            <p>Aún no tienes mascotas registradas.</p>
            <Boton texto="Registrar una mascota" onClick={() => navigate("/mis-mascotas")} />
          </div>
        ) : (
          fichas.map((f) => (
            <section key={f.mascota.id} className="mb-5">
              <h2 className="h4 fw-bold mb-3">
                {f.mascota.nombre} <EtiquetaEspecie especie={f.mascota.especie} />
              </h2>
              <AlertaVacunas nombre={f.mascota.nombre} vacunas={f.vacunas} resumen={f.resumen_vacunas} />
              <TablaVacunas vacunas={f.vacunas} />
            </section>
          ))
        )}
      </Container>
    </PlantillaPublica>
  );
}

export default MisVacunas;