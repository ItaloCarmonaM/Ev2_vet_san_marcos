import { useState } from "react";
import CampoFormulario from "../molecules/CampoFormulario";
import Boton from "../atoms/Boton";
import {
  campoObligatorio,
  validarEmail,
  validarTelefonoOpcional,
} from "../../utils/validaciones";

function FormularioEditarUsuario(props) {
  const inicial = props.usuario || { nombre: "", email: "", telefono: "" };
  const [datos, setDatos] = useState({
    nombre: inicial.nombre || "",
    email: inicial.email || "",
    telefono: inicial.telefono || "",
  });
  const [errores, setErrores] = useState({});

  function manejarCambio(e) {
    const { name, value } = e.target;
    setDatos((anterior) => ({ ...anterior, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const nuevos = {
      nombre: campoObligatorio(datos.nombre, "El nombre"),
      email: validarEmail(datos.email),
      telefono: validarTelefonoOpcional(datos.telefono),
    };
    setErrores(nuevos);

    const hayErrores = Object.values(nuevos).some((mensaje) => mensaje !== "");
    if (hayErrores || !props.onGuardar) return;

    await props.onGuardar(datos);
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4" noValidate>
      <div className="row">
        <div className="col-md-4">
          <CampoFormulario id="nombre" name="nombre" etiqueta="Nombre completo"
            valor={datos.nombre} onChange={manejarCambio} error={errores.nombre} />
        </div>
        <div className="col-md-4">
          <CampoFormulario id="email" name="email" etiqueta="Correo electrónico" tipo="email"
            valor={datos.email} onChange={manejarCambio} error={errores.email} />
        </div>
        <div className="col-md-4">
          <CampoFormulario id="telefono" name="telefono" etiqueta="Teléfono" tipo="tel"
            placeholder="+56 9 1234 5678"
            valor={datos.telefono} onChange={manejarCambio} error={errores.telefono} />
        </div>
      </div>

      <div className="d-flex gap-2">
        <Boton
          tipo="submit"
          texto={props.guardando ? "Guardando..." : "Guardar cambios"}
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

export default FormularioEditarUsuario;