import { edadDe } from "../../utils/pacientes";

// Props: mascota (la que devuelve la ficha de la API)
function DatosPaciente(props) {
  const m = props.mascota;
  const sinPeso = m.peso_kg === null || m.peso_kg === undefined;
  const datos = [
    ["Dueño", m.duenio ? m.duenio.nombre : "—"],
    ["Especie", m.especie],
    ["Raza", m.raza || "No registrada"],
    ["Edad", edadDe(m.fecha_nacimiento)],
    ["Peso", sinPeso ? "No registrado" : `${m.peso_kg} kg`],
  ];

  return (
    <div className="card p-3 mb-4">
      <div className="row g-3">
        {datos.map(([etiqueta, valor]) => (
          <div key={etiqueta} className="col-6 col-md">
            <small className="text-muted d-block">{etiqueta}</small>
            <span className="fw-semibold">{valor}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DatosPaciente;