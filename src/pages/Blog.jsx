import { Container, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import Boton from "../components/atoms/Boton";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { ENTRADAS_BLOG } from "../data/blog";
import { formatearFecha } from "../utils/formato";

function Blog() {
  const navigate = useNavigate();
  useTituloPagina("Blog");

  return (
    <PlantillaPublica>
      <Container className="py-4">
        <header className="mb-4 text-center">
          <h1 className="fw-bold text-primary">Blog</h1>
          <p className="text-muted fs-5">
            Consejos para el cuidado de tu mascota.
          </p>
        </header>

        <Row className="g-4 justify-content-center">
          {ENTRADAS_BLOG.map((entrada) => (
            <Col key={entrada.slug} md={6} lg={5}>
              <article className="card h-100 shadow-sm">
                <div className="card-body d-flex flex-column">
                  <small className="text-muted">{formatearFecha(entrada.fecha)}</small>
                  <h2 className="h5 fw-bold text-primary">{entrada.titulo}</h2>
                  <p className="text-muted flex-grow-1">{entrada.resumen}</p>
                  <Boton
                    texto="Leer más"
                    variante="outline-primary"
                    onClick={() => navigate(`/blog/${entrada.slug}`)}
                  />
                </div>
              </article>
            </Col>
          ))}
        </Row>
      </Container>
    </PlantillaPublica>
  );
}

export default Blog;
