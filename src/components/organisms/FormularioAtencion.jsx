import { useState } from "react";
import CampoFormulario from "../molecules/CampoFormulario";
import Boton from "../atoms/Boton";
import { campoObligatorio, validarFechaNoFutura, validarLargoMaximo } from "../../utils/validaciones";
import { fechaHoy } from "../../utils/horario";

const VACIO = {
  fecha: "",
  motivo: "",
  diagnostico: "",
  tratamiento: "",
  medicamentos: "",
  proximo_control: "",
};

function valoresDe(atencion) {
  if (!atencion) return VACIO;
  return {
    fecha: atencion.fecha || "",
    motivo: atencion.motivo || "",
    diagnostico: atencion.diagnostico || "",
    tratamiento: atencion.tratamiento || "",
    medicamentos: atencion.medicamentos || "",
    proximo_control: atencion.proximo_control || "",
  };
}

// Props: atencion (para editar), onGuardar(datos) -> true si se guardó, onCancelar, guardando
function FormularioAtencion(props) {
  const editando = Boolean(props.atencion);
  const [datos, setDatos] = useState(() => valoresDe(props.atencion));
  const [errores, setErrores] = useState({});

  function manejarCambio(e) {
    const { name, value } = e.target;
    setDatos((anterior) => ({ ...anterior, [name]: value }));
    setErrores((anterior) => ({ ...anterior, [name]: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // Si no se indica la fecha, la API usa la de hoy
    const fechaAtencion = datos.fecha || fechaHoy();
    const errorControl =
      datos.proximo_control && datos.proximo_control < fechaAtencion
        ? "El próximo control no puede ser anterior a la atención"
        : "";

    const nuevos = {
      fecha: validarFechaNoFutura(datos.fecha, "La fecha de la atención"),
      motivo:
        campoObligatorio(datos.motivo, "El motivo") ||
        validarLargoMaximo(datos.motivo, 300, "El motivo"),
      diagnostico:
        campoObligatorio(datos.diagnostico, "El diagnóstico") ||
        validarLargoMaximo(datos.diagnostico, 1000, "El diagnóstico"),
      tratamiento: validarLargoMaximo(datos.tratamiento, 1000, "El tratamiento"),
      medicamentos: validarLargoMaximo(datos.medicamentos, 500, "Los medicamentos"),
      proximo_control: errorControl,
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
        <div className="col-md-6">
          <CampoFormulario id="atencion-fecha" name="fecha" etiqueta="Fecha de la atención (opcional)"
            tipo="date" valor={datos.fecha} onChange={manejarCambio} error={errores.fecha} />
        </div>
        <div className="col-md-6">
          <CampoFormulario id="atencion-proximo-control" name="proximo_control"
            etiqueta="Próximo control (opcional)" tipo="date"
            valor={datos.proximo_control} onChange={manejarCambio} error={errores.proximo_control} />
        </div>
      </div>

      <CampoFormulario id="atencion-motivo" name="motivo" etiqueta="Motivo de la consulta"
        placeholder="Ej: Vómitos, chequeo general..." valor={datos.motivo}
        onChange={manejarCambio} error={errores.motivo} />
      <CampoFormulario id="atencion-diagnostico" name="diagnostico" etiqueta="Diagnóstico"
        tipo="textarea" filas={3} placeholder="Diagnóstico del paciente" valor={datos.diagnostico}
        onChange={manejarCambio} error={errores.diagnostico} />
      <CampoFormulario id="atencion-tratamiento" name="tratamiento" etiqueta="Tratamiento (opcional)"
        tipo="textarea" filas={3} placeholder="Ej: Limpieza ótica diaria" valor={datos.tratamiento}
        onChange={manejarCambio} error={errores.tratamiento} />
      <CampoFormulario id="atencion-medicamentos" name="medicamentos" etiqueta="Medicamentos (opcional)"
        tipo="textarea" placeholder="Ej: Amoxicilina 250 mg cada 12 hrs por 7 días" valor={datos.medicamentos}
        onChange={manejarCambio} error={errores.medicamentos} />

      <div className="d-flex gap-2">
        <Boton
          tipo="submit"
          texto={props.guardando ? "Guardando..." : editando ? "Guardar cambios" : "Registrar atención"}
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

export default FormularioAtencion;