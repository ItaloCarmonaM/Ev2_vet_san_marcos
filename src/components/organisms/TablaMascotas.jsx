import FilaMascota from "../molecules/FilaMascota";

// Props: mascotas, onEditar(mascota), onEliminar(mascota)
function TablaMascotas(props) {
  const mascotas = props.mascotas || [];

  if (mascotas.length === 0) {
    return <p className="text-center text-muted py-4">Aún no tienes mascotas registradas.</p>;
  }

  return (
    <div className="card shadow-sm">
      <div className="table-responsive">
        <table className="table table-hover align-middle mb-0">
          <thead>
            <tr>
              <th scope="col">Nombre</th>
              <th scope="col">Especie</th>
              <th scope="col">Raza</th>
              <th scope="col">Nacimiento</th>
              <th scope="col">Peso</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {mascotas.map((m) => (
              <FilaMascota
                key={m.id}
                mascota={m}
                onEditar={props.onEditar}
                onEliminar={props.onEliminar}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TablaMascotas;