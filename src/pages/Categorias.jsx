import { useEffect, useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import Boton from "../components/atoms/Boton";
import Cargando from "../components/atoms/Cargando";
import Alerta from "../components/atoms/Alerta";
import { listarCategorias } from "../services/categoriaService";
import { useServicios } from "../hooks/useServicios";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { obtenerMensajeError } from "../services/errores";

function Categorias() {
  const navigate = useNavigate();
  const { servicios } = useServicios();
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  useTituloPagina("Categorías");

  useEffect(() => {
    let activo = true;
    listarCategorias()
      .then((lista) => {
        if (activo) setCategorias(Array.isArray(lista) ? lista : []);
      })
      .catch((e) => {
        if (activo) setError(obtenerMensajeError(e));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  return (
    <PlantillaPublica>
      <Container className="py-4">
        <header className="mb-4 text-center">
          <h1 className="fw-bold text-primary">Categorías de Servicios</h1>
          <p className="text-muted fs-5">
            Explora nuestros servicios veterinarios agrupados por especialidad.
          </p>
        </header>

        {cargando ? (
          <Cargando texto="Cargando categorías..." />
        ) : error ? (
          <Alerta texto={error} />
        ) : (
          <Row className="g-4">
            {categorias.map((cat) => {
              const cantidad =
                cat.cantidad_servicios ??
                servicios.filter((s) => s.categoria === cat.nombre || s.categoria_id === cat.id).length;
              return (
                <Col key={cat.id} xs={12} md={6} lg={4}>
                  <div className="card h-100 shadow-sm">
                    <div className="card-body d-flex flex-column">
                      <h2 className="h5 fw-bold text-primary">{cat.nombre}</h2>
                      {cat.descripcion && (
                        <p className="text-muted small mb-2">{cat.descripcion}</p>
                      )}
                      <p className="text-muted flex-grow-1">
                        {cantidad} {cantidad === 1 ? "servicio disponible" : "servicios disponibles"} en esta categoría.
                      </p>
                      <Boton
                        texto="Ver servicios"
                        variante="outline-primary"
                        onClick={() => navigate(`/servicios?categoria=${encodeURIComponent(cat.nombre)}`)}
                      />
                    </div>
                  </div>
                </Col>
              );
            })}
          </Row>
        )}
      </Container>
    </PlantillaPublica>
  );
}

export default Categorias;