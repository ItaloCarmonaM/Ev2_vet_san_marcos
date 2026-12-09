// Entradas del blog (datos locales: no hay endpoint para el blog).
export const ENTRADAS_BLOG = [
  {
    slug: "vacunas-al-dia",
    titulo: "Por qué mantener las vacunas al día",
    fecha: "2026-11-12",
    autor: "Equipo Veterinaria San Marcos",
    resumen:
      "Las vacunas protegen a tu mascota de enfermedades graves. Te contamos cómo llevar su calendario sin olvidos.",
    contenido: [
      "Las vacunas son una de las formas más efectivas de proteger a perros, gatos, conejos y aves frente a enfermedades que pueden ser graves o contagiosas.",
      "El calendario depende de la especie, la edad y el estilo de vida de cada mascota, por eso lo define el médico veterinario en la consulta. Lo importante es no dejar pasar las fechas de refuerzo.",
      "En tu cuenta puedes revisar la sección «Mis vacunas»: cada vacuna aparece como Al día, Próxima a vencer (dentro de 30 días) o Vencida, para que sepas cuándo agendar una hora.",
      "Si ves que alguna vacuna está por vencer, agenda una cita de vacunación desde la página de servicios.",
    ],
  },
  {
    slug: "cuidados-en-verano",
    titulo: "Cuidados para tu mascota en los días de calor",
    fecha: "2026-12-01",
    autor: "Equipo Veterinaria San Marcos",
    resumen:
      "Agua fresca, sombra y paseos en horas suaves: consejos simples para que tu mascota lo pase bien en verano.",
    contenido: [
      "Con el calor, las mascotas se deshidratan y se agotan más rápido que nosotros. Algunas medidas sencillas ayudan mucho.",
      "Deja siempre agua fresca disponible y un lugar con sombra y buena ventilación. Saca a pasear a tu perro temprano en la mañana o al atardecer, y evita el pavimento caliente.",
      "Nunca dejes a una mascota dentro de un auto estacionado, ni siquiera por pocos minutos.",
      "Si notas jadeo excesivo, decaimiento, vómitos o desorientación, es una situación de riesgo. Puedes solicitar una consulta de urgencia, que se atiende cualquier día y a cualquier hora.",
    ],
  },
];

export function buscarEntrada(slug) {
  return ENTRADAS_BLOG.find((e) => e.slug === slug) || null;
}
