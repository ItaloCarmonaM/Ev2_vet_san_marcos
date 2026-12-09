import { useState } from "react";
import CampoFormulario from "../molecules/CampoFormulario";
import SelectorFechaHora from "../molecules/SelectorFechaHora";
import Boton from "../atoms/Boton";
import { validarLargoMaximo } from "../../utils/validaciones";
import { errorDeFecha, errorDeHora } from "../../utils/validacionesCita";
import { CODIGO_URGENCIA } from "../../utils/horario";
import { nombreDeMascota, nombreDeServicio, formatearFecha } from "../../utils/formato";

const MAX_NOTA = 300;

function codigoDeServicio(cita) {
  if (cita.servicio && typeof cita.servicio === "object") return cita.servicio.codigo;
  return cita.servicio_codigo;
}

// Formulario pequeño con el que recepción propone otro horario para una cita
function FormularioProponerHorario(props) {
  const cita = props.cita;
  const urgencia = codigoDeServicio(cita) === CODIGO_URGENCIA;
  const [datos, setDatos] = useState({ fecha: "", hora: "", nota: "" });
  const [errores, setErrores] = useState({});

  function manejarCambio(e) {
    const { name, value } = e.target;
    setDatos((anterior) => ({ ...anterior, [name]: value }));
    setErrores((anterior) => ({ ...anterior, [name]: "" }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    const errorFecha = !datos.fecha
      ? "Selecciona una fecha"
      : errorDeFecha(datos.fecha, { urgencia });
    const errorHoraTexto = errorFecha
      ? ""
      : !datos.hora
      ? "Selecciona una hora"
      : errorDeHora(datos.fecha, datos.hora, props.ocupadas, { urgencia });

    const nuevos = {
      fecha: errorFecha,
      hora: errorHoraTexto,
      nota: validarLargoMaximo(datos.nota, MAX_NOTA, "La nota"),
    };
    setErrores(nuevos);

    const hayErrores = Object.values(nuevos).some((mensaje) => mensaje !== "");
    if (!hayErrores && props.onProponer) {
      props.onProponer({
        fecha: datos.fecha,
        hora: datos.hora,
        nota: datos.nota.trim(),
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-3 mb-4" noValidate>
      <h2 className="h5 fw-bold">Proponer horario</h2>
      <p className="text-muted small">
        {nombreDeMascota(cita)} · {nombreDeServicio(cita)} · horario actual:{" "}
        {formatearFecha(cita.fecha)} {String(cita.hora || "").slice(0, 5)}
      </p>

      <SelectorFechaHora
        id="propuesta"
        fecha={datos.fecha}
        hora={datos.hora}
        onChangeFecha={manejarCambio}
        onChangeHora={manejarCambio}
        ocupadas={props.ocupadas}
        errorFecha={errores.fecha}
        errorHora={errores.hora}
        urgencia={urgencia}
      />

      <CampoFormulario
        id="propuesta-nota"
        name="nota"
        tipo="textarea"
        etiqueta="Nota para el dueño (opcional)"
        placeholder="Ej: Ese día el veterinario no atiende en la mañana"
        valor={datos.nota}
        onChange={manejarCambio}
        error={errores.nota}
      />

      <div className="d-flex gap-2">
        <Boton tipo="submit" texto="Enviar propuesta" variante="primary" />
        <Boton texto="Cerrar" variante="outline-secondary" onClick={props.onCancelar} />
      </div>
    </form>
  );
}

export default FormularioProponerHorario;
