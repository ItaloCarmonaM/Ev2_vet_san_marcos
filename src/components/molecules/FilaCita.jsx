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

function FilaCita(props) {
  const nombreServicio = nombreDeServicio(props.cita);
  const mascota = nombreDeMascota(props.cita);
  const especie = especieDeCita(props.cita);
  const propuesta = props.cita.estado === "Propuesta" ? props.cita.propuesta : null;

  return (
    <div className="card p-3 mb-2">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
        <div className="d-flex align-items-center gap-3 flex-wrap">
          <div>
            <h6 className="mb-0 fw-bold">{nombreServicio}</h6>
            <small className="text-muted">
              Mascota: {mascota} • {formatearFecha(props.cita.fecha)} {String(props.cita.hora || "").slice(0, 5)}
            </small>
          </div>
          <div>
            {separarEspecies(especie).map((e) => (
              <EtiquetaEspecie key={e} especie={e} />
            ))}
          </div>
          <EtiquetaEstadoCita estado={props.cita.estado} />
        </div>

        {props.onAccion && (
          <Boton
            texto="Ver detalle"
            onClick={() => props.onAccion(props.cita)}
            variante="outline-primary"
          />
        )}
      </div>

      {propuesta && (
        <div className="alert alert-info mt-3 mb-0">
          <strong>Nuevo horario propuesto:</strong> {formatearFecha(propuesta.fecha)} a las{" "}
          {String(propuesta.hora || "").slice(0, 5)}
          {propuesta.nota && <div className="small mt-1">Nota: {propuesta.nota}</div>}
          {props.onResponder && (
            <div className="d-flex gap-2 mt-2">
              <Boton
                texto="Aceptar"
                variante="success"
                className="btn-sm"
                onClick={() => props.onResponder(props.cita, "aceptar")}
              />
              <Boton
                texto="Rechazar"
                variante="outline-danger"
                className="btn-sm"
                onClick={() => props.onResponder(props.cita, "rechazar")}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default FilaCita;
