import EtiquetaEspecie from "../atoms/EtiquetaEspecie";
import Boton from "../atoms/Boton";

function FilaPaciente(props) {
  return (
    <tr>
      <td className="fw-semibold">{props.paciente.nombre}</td>
      <td>{props.paciente.duenio ? props.paciente.duenio.nombre : "—"}</td>
      <td>
        <EtiquetaEspecie especie={props.paciente.especie} />
      </td>
      <td>{props.paciente.raza || "—"}</td>
      <td>
        <Boton
          texto="Ver ficha"
          variante="outline-primary"
          className="btn-sm"
          onClick={() => props.onVerFicha(props.paciente)}
        />
      </td>
    </tr>
  );
}

export default FilaPaciente;