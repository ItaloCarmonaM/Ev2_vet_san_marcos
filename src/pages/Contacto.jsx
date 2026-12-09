import { useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import FormularioContacto from "../components/organisms/FormularioContacto";
import Alerta from "../components/atoms/Alerta";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { CLINICA } from "../data/clinica";

function Contacto() {
  const [enviado, setEnviado] = useState(null);
  useTituloPagina("Contacto");

  // No hay endpoint para guardar el mensaje: solo se confirma al usuario
  function alEnviar(datos) {
    setEnviado(datos);
  }

  return (
    <PlantillaPublica>
      <Container className="py-4">
        <header className="mb-4 text-center">
          <h1 className="fw-bold text-primary">Contacto</h1>
          <p className="text-muted fs-5">
            Escríbenos y te responderemos a la brevedad.
          </p>
        </header>

        <Row className="g-4 justify-content-center">
          <Col md={7} lg={6}>
            {enviado && (
              <Alerta
                variante="success"
                texto={`¡Gracias, ${enviado.nombre}! Tu mensaje fue enviado correctamente.`}
              />
            )}
            <FormularioContacto onEnviar={alEnviar} />
          </Col>

          <Col md={5} lg={4}>
            <div className="card p-4 h-100">
              <h2 className="h5 fw-bold">Datos de la clínica</h2>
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
      </Container>
    </PlantillaPublica>
  );
}

export default Contacto;
