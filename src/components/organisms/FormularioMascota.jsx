import { useState } from "react";
import CampoFormulario from "../molecules/CampoFormulario";
import Boton from "../atoms/Boton";
import {
  campoObligatorio,
  validarPeso,
  validarFechaNoFutura,
} from "../../utils/validaciones";

const ESPECIES = ["Perro", "Gato", "Conejo", "Ave"].map((e) => ({ valor: e, texto: e }));

const VACIO = { nombre: "", especie: "", raza: "", fecha_nacimiento: "", peso_kg: "" };

function valoresDe(mascota) {
  if (!mascota) return VACIO;
  return {
    nombre: mascota.nombre,
    especie: mascota.especie,
    raza: mascota.raza || "",
    fecha_nacimiento: mascota.fecha_nacimiento || "",
    peso_kg: mascota.peso_kg === null || mascota.peso_kg === undefined ? "" : String(mascota.peso_kg),
  };
}

function FormularioMascota(props) {
  const editando = Boolean(props.mascota);
  const [datos, setDatos] = useState(() => valoresDe(props.mascota));
  const [errores, setErrores] = useState({});

  function manejarCambio(e) {
    const { name, value } = e.target;
    setDatos((anterior) => ({ ...anterior, [name]: value }));
    setErrores((anterior) => ({ ...anterior, [name]: "" }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const nuevos = {
      nombre: campoObligatorio(datos.nombre, "El nombre"),
      especie: campoObligatorio(datos.especie, "La especie"),
      fecha_nacimiento: validarFechaNoFutura(datos.fecha_nacimiento, "La fecha de nacimiento"),
      peso_kg: validarPeso(datos.peso_kg),
    };
    setErrores(nuevos);

    const hayErrores = Object.values(nuevos).some((mensaje) => mensaje !== "");
    if (hayErrores || !props.onGuardar) return;

    // Al crear, el formulario se limpia solo si la página confirma que se guardó
    const guardado = await props.onGuardar(datos);
    if (guardado && !editando) setDatos(VACIO);
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4" noValidate>
      <div className="row">
        <div className="col-md-6">
          <CampoFormulario id="nombre" name="nombre" etiqueta="Nombre de la mascota"
            placeholder="Ej: Rocky" valor={datos.nombre}
            onChange={manejarCambio} error={errores.nombre} />
        </div>
        <div className="col-md-6">
          <CampoFormulario id="especie" name="especie" etiqueta="Especie" opciones={ESPECIES}
            placeholder="Selecciona una especie" valor={datos.especie}
            onChange={manejarCambio} error={errores.especie} />
        </div>
        <div className="col-md-6">
          <CampoFormulario id="raza" name="raza" etiqueta="Raza (opcional)"
            placeholder="Ej: Golden Retriever" valor={datos.raza}
            onChange={manejarCambio} error={errores.raza} />
        </div>
        <div className="col-md-3">
          <CampoFormulario id="fecha_nacimiento" name="fecha_nacimiento" etiqueta="Nacimiento (opcional)"
            tipo="date" valor={datos.fecha_nacimiento}
            onChange={manejarCambio} error={errores.fecha_nacimiento} />
        </div>
        <div className="col-md-3">
          <CampoFormulario id="peso_kg" name="peso_kg" etiqueta="Peso en kg (opcional)"
            placeholder="Ej: 12,5" valor={datos.peso_kg}
            onChange={manejarCambio} error={errores.peso_kg} />
        </div>
      </div>

      <div className="d-flex gap-2">
        <Boton
          tipo="submit"
          texto={props.guardando ? "Guardando..." : editando ? "Guardar cambios" : "Agregar mascota"}
          variante="primary"
          deshabilitado={props.guardando}
        />
        {editando && props.onCancelar && (
          <Boton texto="Cancelar" variante="outline-secondary" onClick={props.onCancelar} />
        )}
      </div>
    </form>
  );
}

export default FormularioMascota;