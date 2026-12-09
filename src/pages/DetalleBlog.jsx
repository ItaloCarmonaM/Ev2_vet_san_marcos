import { Container, Row, Col } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import Boton from "../components/atoms/Boton";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { buscarEntrada } from "../data/blog";
import { formatearFecha } from "../utils/formato";

function DetalleBlog() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const entrada = buscarEntrada(slug);
  useTituloPagina(entrada ? entrada.titulo : "Entrada no encontrada");

  if (!entrada) {
    return (
      <PlantillaPublica>
        <Container className="py-5 text-center">
          <h1 className="h3 fw-bold">Entrada no encontrada</h1>
          <p className="text-muted">La entrada que buscas no existe o fue retirada.</p>
          <Boton texto="Volver al blog" onClick={() => navigate("/blog")} />
        </Container>
      </PlantillaPublica>
    );
  }

  return (
    <PlantillaPublica>
      <Container className="py-4">
        <Row className="justify-content-center">
          <Col lg={8}>
            <article>
              <small className="text-muted">
                {formatearFecha(entrada.fecha)} · {entrada.autor}
              </small>
              <h1 className="fw-bold text-primary mb-4">{entrada.titulo}</h1>
              {entrada.contenido.map((parrafo) => (
                <p key={parrafo}>{parrafo}</p>
              ))}
            </article>
            <Boton
              texto="Volver al blog"
              variante="outline-primary"
              onClick={() => navigate("/blog")}
            />
          </Col>
        </Row>
      </Container>
    </PlantillaPublica>
  );
}

export default DetalleBlog;
