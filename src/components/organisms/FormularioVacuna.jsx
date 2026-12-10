import { useState } from "react";
import CampoFormulario from "../molecules/CampoFormulario";
import Boton from "../atoms/Boton";
import { campoObligatorio, validarFechaNoFutura } from "../../utils/validaciones";

const VACIO = { nombre: "", fecha_aplicacion: "", proxima_dosis: "" };

function valoresDe(vacuna) {
  if (!vacuna) return VACIO;
  return {
    nombre: vacuna.nombre || "",
    fecha_aplicacion: vacuna.fecha_aplicacion || "",
    proxima_dosis: vacuna.proxima_dosis || "",
  };
}

// Props: vacuna (para editar), onGuardar(datos) -> true si se guardó, onCancelar, guardando
function FormularioVacuna(props) {
  const editando = Boolean(props.vacuna);
  const [datos, setDatos] = useState(() => valoresDe(props.vacuna));
  const [errores, setErrores] = useState({});

  function manejarCambio(e) {
    const { name, value } = e.target;
    setDatos((anterior) => ({ ...anterior, [name]: value }));
    setErrores((anterior) => ({ ...anterior, [name]: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const errorProxima =
      datos.proxima_dosis && datos.fecha_aplicacion && datos.proxima_dosis <= datos.fecha_aplicacion
        ? "La próxima dosis debe ser posterior a la fecha de aplicación"
        : "";

    const nuevos = {
      nombre: campoObligatorio(datos.nombre, "El nombre de la vacuna"),
      fecha_aplicacion:
        campoObligatorio(datos.fecha_aplicacion, "La fecha de aplicación") ||
        validarFechaNoFutura(datos.fecha_aplicacion, "La fecha de aplicación"),
      proxima_dosis: errorProxima,
    };
    setErrores(nuevos);

    const hayErrores = Object.values(nuevos).some((mensaje) => mensaje !== "");
    if (hayErrores || !props.onGuardar) return;

    const guardado = await props.onGuardar(datos);
    if (guardado && !editando) setDatos(VACIO);
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4" noValidate>
      <div className="row">
        <div className="col-md-4">
          <CampoFormulario id="vacuna-nombre" name="nombre" etiqueta="Vacuna"
            placeholder="Ej: Séxtuple canina" valor={datos.nombre}
            onChange={manejarCambio} error={errores.nombre} />
        </div>
        <div className="col-md-4">
          <CampoFormulario id="vacuna-fecha" name="fecha_aplicacion" etiqueta="Fecha de aplicación"
            tipo="date" valor={datos.fecha_aplicacion}
            onChange={manejarCambio} error={errores.fecha_aplicacion} />
        </div>
        <div className="col-md-4">
          <CampoFormulario id="vacuna-proxima" name="proxima_dosis" etiqueta="Próxima dosis (opcional)"
            tipo="date" valor={datos.proxima_dosis}
            onChange={manejarCambio} error={errores.proxima_dosis} />
        </div>
      </div>

      <div className="d-flex gap-2">
        <Boton
          tipo="submit"
          texto={props.guardando ? "Guardando..." : editando ? "Guardar cambios" : "Registrar vacuna"}
          variante="primary"
          deshabilitado={props.guardando}
        />
        {props.onCancelar && (
          <Boton texto="Cancelar" variante="outline-secondary" onClick={props.onCancelar} />
        )}
      </div>
    </form>
  );
}

export default FormularioVacuna;