import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Boton from "../atoms/Boton";

const iconoClinica = L.divIcon({
  className: "marcador-clinica",
  html: `
    <svg width="30" height="45" viewBox="0 0 24 36" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24C24 5.4 18.6 0 12 0z" fill="#1e7a68"/>
      <circle cx="12" cy="12" r="5" fill="#ffffff"/>
    </svg>`,
  iconSize: [30, 45],
  iconAnchor: [15, 45],
  popupAnchor: [0, -40],
});

// Props opcionales: latitud, longitud
function MapaUbicacion(props) {
  const latitud = props.latitud ?? -34.1701;
  const longitud = props.longitud ?? -70.7444;
  const contenedor = useRef(null);
  const mapaRef = useRef(null); // CAMBIO
  const rutaRef = useRef(null); // CAMBIO
  const [aviso, setAviso] = useState(""); // CAMBIO
  const [enlace, setEnlace] = useState(""); // CAMBIO

  // Enlace de respaldo: funciona aunque el usuario no dé su ubicación
  const enlaceSinOrigen = `https://www.google.com/maps/dir/?api=1&destination=${latitud},${longitud}`;

  useEffect(() => {
    const mapa = L.map(contenedor.current).setView([latitud, longitud], 15);
    mapaRef.current = mapa; // CAMBIO

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(mapa);

    L.marker([latitud, longitud], { icon: iconoClinica })
      .addTo(mapa)
      .bindPopup("<b>Veterinaria San Marcos</b><br>Rancagua, Chile")
      .openPopup();

    // Al salir de la página (o en la segunda pasada de StrictMode) se destruye el mapa
    return () => {
      mapa.remove();
      mapaRef.current = null; // CAMBIO
      rutaRef.current = null; // CAMBIO
    };
  }, [latitud, longitud]);

  // CAMBIO: pide la ubicación del navegador y dibuja la ruta
  function comoLlegar() {
    setAviso("");
    if (!navigator.geolocation) {
      setAviso("Tu navegador no permite obtener la ubicación.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const origen = [coords.latitude, coords.longitude];
        if (rutaRef.current) rutaRef.current.remove();
        rutaRef.current = L.polyline([origen, [latitud, longitud]], { color: "#1e7a68" }).addTo(
          mapaRef.current
        );
        mapaRef.current.fitBounds(rutaRef.current.getBounds(), { padding: [40, 40] });
        setEnlace(
          `https://www.google.com/maps/dir/?api=1&origin=${origen[0]},${origen[1]}&destination=${latitud},${longitud}`
        );
      },
      (err) => {
        setEnlace("");
        setAviso(
          err.code === err.PERMISSION_DENIED
            ? "No diste permiso de ubicación. Puedes abrir la ruta directamente en Google Maps."
            : "No pudimos obtener tu ubicación."
        );
      },
      { timeout: 10000 }
    );
  }

  return (
    <div>
      {/* CAMBIO: botón, avisos y enlaces */}
      <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
        <Boton texto="Cómo llegar" onClick={comoLlegar} />
        {enlace && (
          <a href={enlace} target="_blank" rel="noopener noreferrer">
            Abrir ruta en Google Maps
          </a>
        )}
        {aviso && (
          <>
            <span className="text-danger small">{aviso}</span>
            <a href={enlaceSinOrigen} target="_blank" rel="noopener noreferrer">
              Abrir en Google Maps
            </a>
          </>
        )}
      </div>

      <div
        ref={contenedor}
        className="mapa-ubicacion"
        role="region"
        aria-label="Mapa con la ubicación de la Veterinaria San Marcos en Rancagua"
      />
    </div>
  );
}

export default MapaUbicacion;