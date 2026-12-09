import { useState } from "react";
import CampoFormulario from "../molecules/CampoFormulario";
import SelectorFechaHora from "../molecules/SelectorFechaHora";
import Boton from "../atoms/Boton";
import Alerta from "../atoms/Alerta"; // CAMBIO
import { campoObligatorio, validarLargoMaximo } from "../../utils/validaciones"; // CAMBIO
import { errorDeFecha, errorDeHora } from "../../utils/validacionesCita";
import { formatearPrecio } from "../../utils/formato";
import { CODIGO_URGENCIA, horasDelDia, esFueraDeHorario } from "../../utils/horario"; // CAMBIO
import { calcularPrecioServicio, RECARGO_FUERA_DE_HORARIO } from "../../utils/precios"; // CAMBIO

const ESPECIES = ["Perro", "Gato", "Conejo", "Ave"].map((e) => ({ valor: e, texto: e }));
const MAX_MOTIVO = 300; // CAMBIO

function FormularioSolicitudCita(props) {
  const servicios = props.servicios || [];
  const [datos, setDatos] = useState({
    mascota: "",
    especie: "",
    servicio: props.servicioInicial || "",
    fecha: "",
    hora: "",
    motivo: "", // CAMBIO
  });
  const [errores, setErrores] = useState({});

  // CAMBIO: la urgencia se atiende cualquier día y a cualquier hora
  const urgencia = datos.servicio === CODIGO_URGENCIA;
  const servicioElegido = servicios.find((s) => s.codigo === datos.servicio);

  const opcionesServicio = servicios.map((s) => ({
    valor: s.codigo,
    texto: `${s.nombre} ($${formatearPrecio(s.precio)})`,
  }));

  function manejarCambio(e) {
    const { name, value } = e.target;
    setDatos((anterior) => {
      const siguiente = { ...anterior, [name]: value };
      // CAMBIO: si cambia el servicio y la hora elegida ya no es válida, se limpia
      if (name === "servicio" && anterior.hora) {
        const validas = horasDelDia(siguiente.fecha, props.ocupadas, {
          urgencia: value === CODIGO_URGENCIA,
        });
        if (!validas.some((h) => h.valor === anterior.hora && !h.deshabilitada)) {
          siguiente.hora = "";
        }
      }
      return siguiente;
    });
    setErrores((anterior) => ({ ...anterior, [name]: "", ...(name === "servicio" ? { fecha: "", hora: "" } : {}) }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    const errorFecha = !datos.fecha
      ? "Selecciona una fecha"
      : errorDeFecha(datos.fecha, { urgencia }); // CAMBIO
    const errorHora = errorFecha
      ? ""
      : !datos.hora
      ? "Selecciona una hora"
      : errorDeHora(datos.fecha, datos.hora, props.ocupadas, { urgencia }); // CAMBIO

    const nuevos = {
      mascota: campoObligatorio(datos.mascota, "El nombre de la mascota"),
      especie: campoObligatorio(datos.especie, "La especie"),
      servicio: campoObligatorio(datos.servicio, "El servicio"),
      fecha: errorFecha,
      hora: errorHora,
      motivo: validarLargoMaximo(datos.motivo, MAX_MOTIVO, "El motivo"), // CAMBIO
    };
    setErrores(nuevos);

    const hayErrores = Object.values(nuevos).some((mensaje) => mensaje !== "");
    if (!hayErrores && props.onSolicitar) {
      props.onSolicitar({
        mascota: datos.mascota.trim(),
        especie: datos.especie,
        servicio: servicioElegido,
        fecha: datos.fecha,
        hora: datos.hora,
        motivo: datos.motivo.trim(), // CAMBIO
      });
    }
  }

  // CAMBIO: aviso de precio y recargo para urgencia
  const fechaHoraElegida =
    datos.fecha && datos.hora ? new Date(`${datos.fecha}T${datos.hora}:00`) : null;
  const fueraDeHorario = fechaHoraElegida ? esFueraDeHorario(fechaHoraElegida) : false;
  const precioFinal =
    servicioElegido && fechaHoraElegida
      ? calcularPrecioServicio(servicioElegido, fechaHoraElegida)
      : 0;

  return (
    <form onSubmit={handleSubmit} className="card p-4 tarjeta-login" noValidate>
      <CampoFormulario
        id="mascota"
        name="mascota"
        etiqueta="Nombre de la mascota"
        placeholder="Ej: Rocky"
        valor={datos.mascota}
        onChange={manejarCambio}
        error={errores.mascota}
      />
      <CampoFormulario
        id="especie"
        name="especie"
        etiqueta="Especie"
        opciones={ESPECIES}
        valor={datos.especie}
        onChange={manejarCambio}
        error={errores.especie}
      />
      <CampoFormulario
        id="servicio"
        name="servicio"
        etiqueta="Servicio"
        opciones={opcionesServicio}
        placeholder="Selecciona un servicio"
        valor={datos.servicio}
        onChange={manejarCambio}
        error={errores.servicio}
      />

      <SelectorFechaHora
        fecha={datos.fecha}
        hora={datos.hora}
        onChangeFecha={manejarCambio}
        onChangeHora={manejarCambio}
        ocupadas={props.ocupadas}
        errorFecha={errores.fecha}
        errorHora={errores.hora}
        urgencia={urgencia} // CAMBIO
      />

      {/* CAMBIO: aviso de precio y recargo */}
      {urgencia && fechaHoraElegida && (
        <Alerta
          variante={fueraDeHorario ? "warning" : "info"}
          texto={
            fueraDeHorario
              ? `Estás fuera del horario de atención: el precio es $${formatearPrecio(precioFinal)} (incluye un recargo de $${formatearPrecio(RECARGO_FUERA_DE_HORARIO)}).`
              : `Precio: $${formatearPrecio(precioFinal)}.`
          }
        />
      )}

      {/* CAMBIO: campo motivo */}
      <CampoFormulario
        id="motivo"
        name="motivo"
        tipo="textarea"
        etiqueta="Motivo de la consulta (opcional)"
        placeholder="Ej: Vómitos desde ayer, chequeo general..."
        valor={datos.motivo}
        onChange={manejarCambio}
        error={errores.motivo}
      />
      <small className={`d-block mb-3 ${datos.motivo.length > MAX_MOTIVO ? "text-danger" : "text-muted"}`}>
        {datos.motivo.length}/{MAX_MOTIVO}
      </small>

      <Boton tipo="submit" texto="Solicitar cita" variante="primary" className="w-100 btn-lg" />
    </form>
  );
}

export default FormularioSolicitudCita;