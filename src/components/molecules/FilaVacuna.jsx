import EtiquetaEstadoVacuna from "../atoms/EtiquetaEstadoVacuna";
import { formatearFecha } from "../../utils/formato";

// El estado (Al día, Próxima a vencer, Vencida o Reemplazada) lo calcula la API
function FilaVacuna(props) {
  return (
    <tr>
      <td className="fw-semibold">{props.vacuna.nombre}</td>
      <td>{formatearFecha(props.vacuna.fecha_aplicacion)}</td>
      <td>{props.vacuna.proxima_dosis ? formatearFecha(props.vacuna.proxima_dosis) : "—"}</td>
      <td>
        <EtiquetaEstadoVacuna estado={props.vacuna.estado} />
      </td>
    </tr>
  );
}

export default FilaVacuna;