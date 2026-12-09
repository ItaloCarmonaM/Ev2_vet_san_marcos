import EtiquetaEspecie from "../atoms/EtiquetaEspecie";
import EtiquetaEstadoCita from "../atoms/EtiquetaEstadoCita";
import Boton from "../atoms/Boton";
import {
  separarEspecies,
  formatearFecha,
  nombreDeServicio,
  nombreDeMascota,
  especieDeCita,
} from "../../utils/formato";

const CANCELAR = { texto: "Cancelar", estado: "Cancelada", variante: "outline-danger" };
const PROPONER = { texto: "Proponer horario", proponer: true, variante: "outline-primary" };
const PROPONER_OTRO = { texto: "Proponer otro horario", proponer: true, variante: "outline-primary" };
const ACCIONES = {
  pendiente: [{ texto: "Confirmar", estado: "Confirmada", variante: "primary" }, PROPONER, CANCELAR],
  confirmada: [{ texto: "Completar", estado: "Completada", variante: "primary" }, PROPONER, CANCELAR],
  // Una cita en Propuesta solo se puede cancelar o proponer otro horario
  propuesta: [PROPONER_OTRO, CANCELAR],
};

function FilaTablaCita(props) {
  const nombreServicio = nombreDeServicio(props.cita);
  const estadoNorm = String(props.cita.estado || "").toLowerCase();
  const acciones = (ACCIONES[estadoNorm] || []).filter((a) => !a.proponer || props.onProponer);
  const mascota = nombreDeMascota(props.cita);
  const especie = especieDeCita(props.cita);
  const propuesta = estadoNorm === "propuesta" ? props.cita.propuesta : null;

  return (
    <tr>
      <td>{formatearFecha(props.cita.fecha)}</td>
      <td>{String(props.cita.hora || "").slice(0, 5)}</td>
      <td>
        {mascota}{" "}
        {separarEspecies(especie).map((e) => (
          <EtiquetaEspecie key={e} especie={e} />
        ))}
      </td>
      <td>{nombreServicio}</td>
      <td>
        <EtiquetaEstadoCita estado={props.cita.estado} />
        {propuesta && (
          <div className="small text-muted">
            Propuesta: {formatearFecha(propuesta.fecha)} {String(propuesta.hora || "").slice(0, 5)}
          </div>
        )}
      </td>
      {props.onCambiarEstado && (
        <td>
          {acciones.length === 0 ? (
            <span className="text-muted">—</span>
          ) : (
            <div className="d-flex gap-2 flex-wrap">
              {acciones.map((a) => (
                <Boton
                  key={a.texto}
                  texto={a.texto}
                  variante={a.variante}
                  className="btn-sm"
                  onClick={() =>
                    a.proponer
                      ? props.onProponer(props.cita)
                      : props.onCambiarEstado(props.cita.id, a.estado)
                  }
                />
              ))}
            </div>
          )}
        </td>
      )}
    </tr>
  );
}

export default FilaTablaCita;
