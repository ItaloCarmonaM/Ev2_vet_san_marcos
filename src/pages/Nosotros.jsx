import { Container, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import Boton from "../components/atoms/Boton";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { CLINICA } from "../data/clinica";

function Nosotros() {
  const navigate = useNavigate();
  useTituloPagina("Nosotros");

  return (
    <PlantillaPublica>
      <Container className="py-4">
        <header className="mb-4 text-center">
          <h1 className="fw-bold text-primary">Nosotros</h1>
          <p className="text-muted fs-5">
            Conoce la historia de {CLINICA.nombre}.
          </p>
        </header>

        <Row className="g-4 justify-content-center">
          <Col lg={7}>
            <h2 className="h4 fw-bold">Nuestra historia</h2>
            {CLINICA.historia.map((parrafo) => (
              <p key={parrafo} className="text-muted">
                {parrafo}
              </p>
            ))}
          </Col>

          <Col lg={4}>
            <div className="card p-4">
              <h2 className="h5 fw-bold">Dónde encontrarnos</h2>
              <ul className="list-unstyled mb-3">
                <li>📍 {CLINICA.direccion}</li>
                <li>📞 {CLINICA.telefono}</li>
                <li>✉️ {CLINICA.correo}</li>
              </ul>
              <h3 className="h6 fw-bold">Horario de atención</h3>
              <ul className="list-unstyled small text-muted mb-0">
                {CLINICA.horario.map((linea) => (
                  <li key={linea}>{linea}</li>
                ))}
              </ul>
            </div>
          </Col>
        </Row>

        <Row className="g-3 text-center mt-4">
          {CLINICA.cifras.map((c) => (
            <Col key={c.texto} md={4}>
              <div className="card shadow-sm p-3 h-100">
                <p className="fs-2 fw-bold text-primary mb-0">{c.numero}</p>
                <p className="text-muted mb-0">{c.texto}</p>
              </div>
            </Col>
          ))}
        </Row>

        <div className="text-center mt-5">
          <Boton
            texto="Agendar una cita"
            className="btn-lg"
            onClick={() => navigate("/solicitar-cita")}
          />
        </div>
      </Container>
    </PlantillaPublica>
  );
}

export default Nosotros;
