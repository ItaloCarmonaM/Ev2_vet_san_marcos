// Datos de la clínica (los usan Nosotros, Contacto y el Blog).
// El horario coincide con src/utils/horario.js y con el backend.
export const CLINICA = {
  nombre: "Veterinaria San Marcos",
  fundacion: 2009,
  direccion: "Av. San Marcos 1234, Rancagua",
  telefono: "+56 9 1234 5678",
  correo: "contacto@veterinariasanmarcos.cl",
  especies: ["perros", "gatos", "conejos", "aves"],
  horario: [
    "Lunes a viernes: 09:00 - 19:00 hrs",
    "Sábados: 09:00 - 14:00 hrs",
    "Domingos: cerrado",
    "Consulta de urgencia: todos los días, a cualquier hora (fuera del horario de atención tiene un recargo de $10.000)",
  ],
  historia: [
    "Veterinaria San Marcos nació en 2009 en Rancagua con una idea simple: que cada mascota reciba atención profesional y cercana, como un integrante más de la familia.",
    "Hoy atendemos a perros, gatos, conejos y aves, con servicios que van desde la consulta general y la vacunación hasta la cirugía menor, la desparasitación y el control de peso.",
    "Nuestro equipo de médicos veterinarios lleva la ficha clínica de cada paciente, con su historial de atenciones y su calendario de vacunas, para que cada visita continúe donde quedó la anterior.",
  ],
  cifras: [
    { numero: "2009", texto: "Año de fundación" },
    { numero: "3", texto: "Médicos veterinarios" },
    { numero: "25", texto: "Pacientes atendidos al día" },
  ],
};
