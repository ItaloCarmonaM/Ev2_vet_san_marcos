import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import DatosPaciente from "../components/molecules/DatosPaciente";
import AlertaVacunas from "../components/molecules/AlertaVacunas";
import HistorialAtenciones from "../components/organisms/HistorialAtenciones";
import TablaVacunas from "../components/organisms/TablaVacunas";
import FormularioAtencion from "../components/organisms/FormularioAtencion";
import FormularioVacuna from "../components/organisms/FormularioVacuna";
import Boton from "../components/atoms/Boton";
import Cargando from "../components/atoms/Cargando";
import Alerta from "../components/atoms/Alerta";
import { useAuth } from "../hooks/useAuth";
import { obtenerFicha } from "../services/mascotaService";
import {
  crearAtencion,
  actualizarAtencion,
  eliminarAtencion,
  crearVacuna,
  actualizarVacuna,
  eliminarVacuna,
} from "../services/fichaService";
import { atencionRequestDto, vacunaRequestDto } from "../dto/FichaDto";
import { obtenerMensajeError } from "../services/errores";

export default function FichaPaciente() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const esAdmin = usuario?.rol === "administrador";

  const [ficha, setFicha] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [editandoAtencion, setEditandoAtencion] = useState(null);
  const [editandoVacuna, setEditandoVacuna] = useState(null);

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

  // Ejecuta un cambio en la API y recarga la ficha. Devuelve true si salió bien.
  async function ejecutar(accion, mensajeExito) {
    setGuardando(true);
    setExito("");
    setErrorAccion("");
    try {
      await accion();
      setFicha(await obtenerFicha(id));
      setExito(mensajeExito);
      return true;
    } catch (e) {
      setErrorAccion(obtenerMensajeError(e));
      return false;
    } finally {
      setGuardando(false);
    }
  }

  async function guardarAtencion(formulario) {
    const dto = atencionRequestDto(formulario);
    const guardada = await ejecutar(
      () => (editandoAtencion ? actualizarAtencion(id, editandoAtencion.id, dto) : crearAtencion(id, dto)),
      editandoAtencion ? "Atención actualizada." : "Atención registrada."
    );
    if (guardada) setEditandoAtencion(null);
    return guardada;
  }

  async function borrarAtencion(atencion) {
    if (!window.confirm("¿Eliminar esta atención?")) return;
    const borrada = await ejecutar(() => eliminarAtencion(id, atencion.id), "Atención eliminada.");
    if (borrada && editandoAtencion?.id === atencion.id) setEditandoAtencion(null);
  }

  async function guardarVacuna(formulario) {
    const dto = vacunaRequestDto(formulario);
    const guardada = await ejecutar(
      () => (editandoVacuna ? actualizarVacuna(id, editandoVacuna.id, dto) : crearVacuna(id, dto)),
      editandoVacuna ? "Vacuna actualizada." : "Vacuna registrada."
    );
    if (guardada) setEditandoVacuna(null);
    return guardada;
  }

  async function borrarVacuna(vacuna) {
    if (!window.confirm(`¿Eliminar la vacuna "${vacuna.nombre}"?`)) return;
    const borrada = await ejecutar(() => eliminarVacuna(id, vacuna.id), "Vacuna eliminada.");
    if (borrada && editandoVacuna?.id === vacuna.id) setEditandoVacuna(null);
  }

  function iniciarEdicionAtencion(atencion) {
    setExito("");
    setErrorAccion("");
    setEditandoAtencion(atencion);
  }

  function iniciarEdicionVacuna(vacuna) {
    setExito("");
    setErrorAccion("");
    setEditandoVacuna(vacuna);
  }

  return (
    <PlantillaAdmin titulo={ficha ? `Ficha de ${ficha.mascota.nombre}` : "Ficha del paciente"}>
      <Boton
        texto="← Volver a pacientes"
        variante="link"
        className="px-0 mb-3"
        onClick={() => navigate("/veterinario")}
      />

      {exito && <Alerta variante="success" texto={exito} />}
      {errorAccion && <Alerta texto={errorAccion} />}

      {cargando ? (
        <Cargando texto="Cargando la ficha..." />
      ) : error ? (
        <Alerta texto={error} />
      ) : (
        <>
          <DatosPaciente mascota={ficha.mascota} />

          <section className="mb-5">
            <h2 className="h4 fw-bold mb-3">Historial de atenciones</h2>
            <div className="mb-3">
              <h3 className="h6 fw-bold">
                {editandoAtencion ? "Editar atención" : "Registrar atención"}
              </h3>
              <FormularioAtencion
                key={editandoAtencion?.id ?? "nueva"}
                atencion={editandoAtencion}
                onGuardar={guardarAtencion}
                onCancelar={editandoAtencion ? () => setEditandoAtencion(null) : undefined}
                guardando={guardando}
              />
            </div>
            <HistorialAtenciones
              atenciones={ficha.atenciones}
              onEditar={iniciarEdicionAtencion}
              onEliminar={esAdmin ? borrarAtencion : undefined}
            />
          </section>

          <section className="mb-5">
            <h2 className="h4 fw-bold mb-3">Vacunas</h2>
            <AlertaVacunas
              nombre={ficha.mascota.nombre}
              vacunas={ficha.vacunas}
              resumen={ficha.resumen_vacunas}
            />
            <div className="mb-3">
              <h3 className="h6 fw-bold">
                {editandoVacuna ? "Editar vacuna" : "Registrar vacuna"}
              </h3>
              <FormularioVacuna
                key={editandoVacuna?.id ?? "nueva"}
                vacuna={editandoVacuna}
                onGuardar={guardarVacuna}
                onCancelar={editandoVacuna ? () => setEditandoVacuna(null) : undefined}
                guardando={guardando}
              />
            </div>
            <TablaVacunas
              vacunas={ficha.vacunas}
              onEditar={iniciarEdicionVacuna}
              onEliminar={esAdmin ? borrarVacuna : undefined}
            />
          </section>
        </>
      )}
    </PlantillaAdmin>
  );
}