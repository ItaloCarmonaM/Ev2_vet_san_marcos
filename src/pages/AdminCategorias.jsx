import { useEffect, useState } from "react";
import PlantillaAdmin from "../components/templates/PlantillaAdmin";
import CampoFormulario from "../components/molecules/CampoFormulario";
import Boton from "../components/atoms/Boton";
import Cargando from "../components/atoms/Cargando";
import Alerta from "../components/atoms/Alerta";
import {
  listarCategorias,
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
} from "../services/categoriaService";
import { campoObligatorio } from "../utils/validaciones";
import { obtenerMensajeError } from "../services/errores";

export default function AdminCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorLista, setErrorLista] = useState("");
  const [exito, setExito] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [guardando, setGuardando] = useState(false);

  const [editando, setEditando] = useState(null);
  const [datos, setDatos] = useState({ nombre: "", descripcion: "" });
  const [errores, setErrores] = useState({});

  useEffect(() => {
    let activo = true;
    async function cargar() {
      try {
        const lista = await listarCategorias();
        if (activo) setCategorias(Array.isArray(lista) ? lista : []);
      } catch (e) {
        if (activo) setErrorLista(obtenerMensajeError(e));
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => {
      activo = false;
    };
  }, []);

  function manejarCambio(e) {
    const { name, value } = e.target;
    setDatos((anterior) => ({ ...anterior, [name]: value }));
  }

  function iniciarEdicion(categoria) {
    setExito("");
    setErrorAccion("");
    setErrores({});
    setEditando(categoria);
    setDatos({
      nombre: categoria.nombre || "",
      descripcion: categoria.descripcion || "",
    });
  }

  function cancelarEdicion() {
    setEditando(null);
    setDatos({ nombre: "", descripcion: "" });
    setErrores({});
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setExito("");
    setErrorAccion("");

    const nuevosErrores = {
      nombre: campoObligatorio(datos.nombre, "El nombre"),
    };
    setErrores(nuevosErrores);
    if (nuevosErrores.nombre) return;

    const payload = {
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion.trim(),
    };

    setGuardando(true);
    try {
      if (editando) {
        const actualizada = await actualizarCategoria(editando.id, payload);
        setCategorias((anteriores) =>
          anteriores.map((c) => (c.id === actualizada.id ? actualizada : c))
        );
        setExito("Categoría actualizada correctamente.");
        cancelarEdicion();
      } else {
        const creada = await crearCategoria(payload);
        setCategorias((anteriores) => [...anteriores, creada]);
        setExito("Categoría creada correctamente.");
        setDatos({ nombre: "", descripcion: "" });
      }
    } catch (e) {
      setErrorAccion(obtenerMensajeError(e));
    } finally {
      setGuardando(false);
    }
  }

  async function manejarEliminar(categoria) {
    if (!window.confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) return;
    setExito("");
    setErrorAccion("");
    try {
      await eliminarCategoria(categoria.id);
      setCategorias((anteriores) => anteriores.filter((c) => c.id !== categoria.id));
      if (editando?.id === categoria.id) cancelarEdicion();
      setExito("Categoría eliminada.");
    } catch (e) {
      setErrorAccion(obtenerMensajeError(e));
    }
  }

  return (
    <PlantillaAdmin titulo="Administrar categorías">
      {exito && <Alerta variante="success" texto={exito} />}
      {errorAccion && <Alerta texto={errorAccion} />}

      <section className="mb-5">
        <h2 className="h4 fw-bold mb-3">
          {editando ? "Editar categoría" : "Nueva categoría"}
        </h2>
        <form onSubmit={handleSubmit} className="card p-4" noValidate>
          <div className="row">
            <div className="col-md-5">
              <CampoFormulario
                id="nombre"
                name="nombre"
                etiqueta="Nombre"
                valor={datos.nombre}
                onChange={manejarCambio}
                error={errores.nombre}
              />
            </div>
            <div className="col-md-7">
              <CampoFormulario
                id="descripcion"
                name="descripcion"
                etiqueta="Descripción"
                valor={datos.descripcion}
                onChange={manejarCambio}
              />
            </div>
          </div>

          <div className="d-flex gap-2">
            <Boton
              tipo="submit"
              texto={
                guardando
                  ? "Guardando..."
                  : editando
                  ? "Guardar cambios"
                  : "Agregar categoría"
              }
              variante="primary"
              deshabilitado={guardando}
            />
            {editando && (
              <Boton
                texto="Cancelar"
                variante="outline-secondary"
                onClick={cancelarEdicion}
              />
            )}
          </div>
        </form>
      </section>

      <section>
        <h2 className="h4 fw-bold mb-3">Categorías registradas</h2>
        {cargando ? (
          <Cargando texto="Cargando categorías..." />
        ) : errorLista ? (
          <Alerta texto={errorLista} />
        ) : categorias.length === 0 ? (
          <p className="text-center text-muted py-4">No hay categorías registradas.</p>
        ) : (
          <div className="card shadow-sm">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th scope="col">Nombre</th>
                    <th scope="col">Descripción</th>
                    <th scope="col">Servicios</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {categorias.map((c) => (
                    <tr key={c.id}>
                      <td className="fw-semibold">{c.nombre}</td>
                      <td>{c.descripcion || "—"}</td>
                      <td>{c.cantidad_servicios ?? 0}</td>
                      <td>
                        <div className="d-flex gap-2">
                          <Boton
                            texto="Editar"
                            variante="outline-secondary"
                            className="btn-sm"
                            onClick={() => iniciarEdicion(c)}
                          />
                          <Boton
                            texto="Eliminar"
                            variante="outline-danger"
                            className="btn-sm"
                            onClick={() => manejarEliminar(c)}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </PlantillaAdmin>
  );
}