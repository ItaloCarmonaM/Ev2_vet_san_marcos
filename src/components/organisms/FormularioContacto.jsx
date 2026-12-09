import { useState } from "react";
import CampoFormulario from "../molecules/CampoFormulario";
import Boton from "../atoms/Boton";
import { validarContacto } from "../../utils/validaciones";

const VACIO = { nombre: "", correo: "", asunto: "", mensaje: "" };

function FormularioContacto(props) {
  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});

  function manejarCambio(e) {
    const { name, value } = e.target;
    setDatos((anterior) => ({ ...anterior, [name]: value }));
    setErrores((anterior) => ({ ...anterior, [name]: "" }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nuevos = validarContacto(datos);
    setErrores(nuevos);

    const hayErrores = Object.values(nuevos).some((mensaje) => mensaje !== "");
    if (hayErrores) return;

    if (props.onEnviar) {
      props.onEnviar({
        nombre: datos.nombre.trim(),
        correo: datos.correo.trim(),
        asunto: datos.asunto.trim(),
        mensaje: datos.mensaje.trim(),
      });
    }
    setDatos(VACIO);
  }

  return (
    <form onSubmit={handleSubmit} className="card p-4" noValidate>
      <CampoFormulario
        id="contacto-nombre"
        name="nombre"
        etiqueta="Nombre"
        placeholder="Tu nombre"
        valor={datos.nombre}
        onChange={manejarCambio}
        error={errores.nombre}
      />
      <CampoFormulario
        id="contacto-correo"
        name="correo"
        etiqueta="Correo"
        tipo="email"
        placeholder="tucorreo@ejemplo.cl"
        valor={datos.correo}
        onChange={manejarCambio}
        error={errores.correo}
      />
      <CampoFormulario
        id="contacto-asunto"
        name="asunto"
        etiqueta="Asunto"
        placeholder="¿Sobre qué quieres consultarnos?"
        valor={datos.asunto}
        onChange={manejarCambio}
        error={errores.asunto}
      />
      <CampoFormulario
        id="contacto-mensaje"
        name="mensaje"
        tipo="textarea"
        filas={5}
        etiqueta="Mensaje"
        placeholder="Escribe tu mensaje"
        valor={datos.mensaje}
        onChange={manejarCambio}
        error={errores.mensaje}
      />
      <Boton tipo="submit" texto="Enviar mensaje" variante="primary" className="w-100" />
    </form>
  );
}

export default FormularioContacto;
