import { useEffect, useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTituloPagina } from "../hooks/useTituloPagina";
import { normalizarTexto } from "../utils/formato";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import BuscadorServicios from "../components/molecules/BuscadorServicios";
import CampoFormulario from "../components/molecules/CampoFormulario";
import ListaServicios from "../components/organisms/ListaServicios";
import { listarCategorias } from "../services/categoriaService";
import { useServicios } from "../hooks/useServicios";

function Servicios() {
  useTituloPagina("Servicios");
  const navigate = useNavigate();
  const { servicios } = useServicios();
  const [categorias, setCategorias] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [params] = useSearchParams();
  const [categoria, setCategoria] = useState(params.get("categoria") || "");

  useEffect(() => {
    let activo = true;
    listarCategorias()
      .then((lista) => {
        if (activo) setCategorias(Array.isArray(lista) ? lista : []);
      })
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, []);

  const opcionesCategoria = categorias.map((c) => ({ valor: c.nombre, texto: c.nombre }));
  const texto = normalizarTexto(busqueda.trim());

  const serviciosFiltrados = servicios.filter((s) => {
    const coincideTexto =
      normalizarTexto(s.nombre).includes(texto) ||
      normalizarTexto(s.observaciones).includes(texto);
    const coincideCategoria = categoria === "" || s.categoria === categoria;
    return coincideTexto && coincideCategoria;
  });

  function manejarSeleccionarServicio(servicio) {
    navigate(`/solicitar-cita/${servicio.codigo}`);
  }

  return (
    <PlantillaPublica>
      <Container className="py-4">
        <header className="mb-4 text-center">
          <h1 className="fw-bold text-primary">Nuestros Servicios Médicos</h1>
          <p className="text-muted fs-5">
            Conoce nuestras prestaciones para el cuidado y salud integral de tu mascota.
          </p>
        </header>

        <section className="mb-4">
          <Row className="g-3 align-items-start">
            <Col md={8}>
              <BuscadorServicios
                valor={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </Col>
            <Col md={4}>
              <CampoFormulario
                id="filtroCategoria"
                name="categoria"
                tipo="select"
                opciones={opcionesCategoria}
                placeholder="Todas las categorías"
                valor={categoria}
                onChange={(e) => setCategoria(e.target.value)}
              />
            </Col>
          </Row>
        </section>

        <section>
          <ListaServicios
            servicios={serviciosFiltrados}
            onSeleccionarServicio={manejarSeleccionarServicio}
            onVerDetalle={(s) => navigate(`/servicio/${s.codigo}`)}
          />
        </section>
      </Container>
    </PlantillaPublica>
  );
}

export default Servicios;