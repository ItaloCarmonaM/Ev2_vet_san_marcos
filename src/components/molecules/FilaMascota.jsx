import EtiquetaEspecie from "../atoms/EtiquetaEspecie";
import Boton from "../atoms/Boton";
import { formatearFecha } from "../../utils/formato";

function FilaMascota(props) {
  const m = props.mascota;
  const sinPeso = m.peso_kg === null || m.peso_kg === undefined;

  return (
    <tr>
      <td className="fw-semibold">{m.nombre}</td>
      <td>
        <EtiquetaEspecie especie={m.especie} />
      </td>
      <td>{m.raza || "—"}</td>
      <td>{m.fecha_nacimiento ? formatearFecha(m.fecha_nacimiento) : "—"}</td>
      <td>{sinPeso ? "—" : `${m.peso_kg} kg`}</td>
      <td>
        <div className="d-flex gap-2">
          <Boton
            texto="Editar"
            variante="outline-secondary"
            className="btn-sm"
            onClick={() => props.onEditar(m)}
          />
          <Boton
            texto="Eliminar"
            variante="outline-danger"
            className="btn-sm"
            onClick={() => props.onEliminar(m)}
          />
        </div>
      </td>
    </tr>
  );
}

export default FilaMascota;