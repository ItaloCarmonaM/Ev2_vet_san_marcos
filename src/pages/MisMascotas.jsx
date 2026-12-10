import { useEffect, useState } from "react";
import { Container } from "react-bootstrap";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import FormularioMascota from "../components/organisms/FormularioMascota";
import TablaMascotas from "../components/organisms/TablaMascotas";
import Cargando from "../components/atoms/Cargando";
import Alerta from "../components/atoms/Alerta";
import { useTituloPagina } from "../hooks/useTituloPagina";
import {
  listarMascotas,
  crearMascota,
  actualizarMascota,
  eliminarMascota,
} from "../services/mascotaService";
import { mascotaRequestDto } from "../dto/MascotaDto";
import { obtenerMensajeError } from "../services/errores";

const porNombre = (a, b) => a.nombre.localeCompare(b.nombre);

function MisMascotas() {
  const [mascotas, setMascotas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorLista, setErrorLista] = useState("");
  const [exito, setExito] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [editando, setEditando] = useState(null);
  useTituloPagina("Mis mascotas");

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const datos = await listarMascotas();
        if (activo) setMascotas(datos);
      } catch (e) {
        if (activo) setErrorLista(obtenerMensajeError(e));
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, []);

  // Guarda (crea o edita) y devuelve true si salió bien, para que el formulario se limpie
  async function guardar(formulario) {
    setGuardando(true);
    setExito("");
    setErrorAccion("");
    try {
      const dto = mascotaRequestDto(formulario);
      if (editando) {
        const actualizada = await actualizarMascota(editando.id, dto);
        setMascotas((anteriores) =>
          anteriores.map((m) => (m.id === actualizada.id ? actualizada : m)).sort(porNombre)
        );
        setEditando(null);
        setExito("Mascota actualizada.");
      } else {
        const creada = await crearMascota(dto);
        setMascotas((anteriores) => [...anteriores, creada].sort(porNombre));
        setExito("Mascota registrada.");
      }
      return true;
    } catch (e) {
      setErrorAccion(obtenerMensajeError(e));
      return false;
    } finally {
      setGuardando(false);
    }
  }

  async function eliminar(mascota) {
    if (!window.confirm(`¿Eliminar a ${mascota.nombre}?`)) return;
    setExito("");
    setErrorAccion("");
    try {
      await eliminarMascota(mascota.id);
      setMascotas((anteriores) => anteriores.filter((m) => m.id !== mascota.id));
      if (editando?.id === mascota.id) setEditando(null);
      setExito("Mascota eliminada.");
    } catch (e) {
      setErrorAccion(obtenerMensajeError(e));
    }
  }

  function iniciarEdicion(mascota) {
    setExito("");
    setErrorAccion("");
    setEditando(mascota);
  }

  return (
    <PlantillaPublica>
      <Container className="py-4">
        <header className="mb-4">
          <h1 className="fw-bold text-primary mb-1">Mis mascotas</h1>
          <p className="text-muted mb-0">
            Registra a tus mascotas para pedir citas y consultar su historial.
          </p>
        </header>

        {exito && <Alerta variante="success" texto={exito} />}
        {errorAccion && <Alerta texto={errorAccion} />}

        <section className="mb-5">
          <h2 className="h4 fw-bold mb-3">{editando ? "Editar mascota" : "Nueva mascota"}</h2>
          <FormularioMascota
            key={editando?.id ?? "nueva"}
            mascota={editando}
            onGuardar={guardar}
            onCancelar={() => setEditando(null)}
            guardando={guardando}
          />
        </section>

        <section>
          <h2 className="h4 fw-bold mb-3">Mascotas registradas</h2>
          {cargando ? (
            <Cargando texto="Cargando tus mascotas..." />
          ) : errorLista ? (
            <Alerta texto={errorLista} />
          ) : (
            <TablaMascotas mascotas={mascotas} onEditar={iniciarEdicion} onEliminar={eliminar} />
          )}
        </section>
      </Container>
    </PlantillaPublica>
  );
}

export default MisMascotas;