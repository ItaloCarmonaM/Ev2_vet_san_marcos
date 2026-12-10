import EtiquetaEstadoVacuna from "../atoms/EtiquetaEstadoVacuna";
import Boton from "../atoms/Boton";
import { formatearFecha } from "../../utils/formato";

function FilaVacuna(props) {
  const hayAcciones = Boolean(props.onEditar || props.onEliminar);

  return (
    <tr>
      <td className="fw-semibold">{props.vacuna.nombre}</td>
      <td>{formatearFecha(props.vacuna.fecha_aplicacion)}</td>
      <td>{props.vacuna.proxima_dosis ? formatearFecha(props.vacuna.proxima_dosis) : "—"}</td>
      <td>
        <EtiquetaEstadoVacuna estado={props.vacuna.estado} />
      </td>
      {hayAcciones && (
        <td>
          <div className="d-flex gap-2">
            {props.onEditar && (
              <Boton
                texto="Editar"
                variante="outline-secondary"
                className="btn-sm"
                onClick={() => props.onEditar(props.vacuna)}
              />
            )}
            {props.onEliminar && (
              <Boton
                texto="Eliminar"
                variante="outline-danger"
                className="btn-sm"
                onClick={() => props.onEliminar(props.vacuna)}
              />
            )}
          </div>
        </td>
      )}
    </tr>
  );
}

export default FilaVacuna;