export const ENLACES_PUBLICOS = [
  { texto: "Inicio", ruta: "/" },
  { texto: "Servicios", ruta: "/servicios" },
  { texto: "Categorías", ruta: "/categorias" },
  { texto: "Nosotros", ruta: "/nosotros" },
  { texto: "Contacto", ruta: "/contacto" },
  { texto: "Blog", ruta: "/blog" },
];

export const ENLACES_POR_ROL = {
  dueno_mascota: [
    { texto: "Inicio", ruta: "/" },
    { texto: "Servicios", ruta: "/servicios" },
    { texto: "Solicitar cita", ruta: "/solicitar-cita" },
    { texto: "Mis citas", ruta: "/mis-citas" },
    { texto: "Mis mascotas", ruta: "/mis-mascotas" },
    { texto: "Mis vacunas", ruta: "/mis-vacunas" },    
    { texto: "Nosotros", ruta: "/nosotros" },
    { texto: "Contacto", ruta: "/contacto" },
    { texto: "Blog", ruta: "/blog" },
    { texto: "Mi perfil", ruta: "/mi-perfil" },
  ],
  recepcionista: [
    { texto: "Inicio", ruta: "/" },
    { texto: "Servicios", ruta: "/servicios" },
    // { texto: "Panel", ruta: "/admin/panel" },
    { texto: "Citas", ruta: "/admin/citas" },
    // { texto: "Reportes", ruta: "/admin/reportes" },
    { texto: "Mi perfil", ruta: "/mi-perfil" },
    { texto: "Pacientes", ruta: "/veterinario" },
  ],
  administrador: [
    { texto: "Inicio", ruta: "/" },
    // { texto: "Panel", ruta: "/admin/panel" },
    { texto: "Servicios", ruta: "/admin/servicios" },
    { texto: "Categorías", ruta: "/admin/categorias" },
    { texto: "Citas", ruta: "/admin/citas" },
    { texto: "Usuarios", ruta: "/admin/usuarios" },
    // { texto: "Reportes", ruta: "/admin/reportes" },
    { texto: "Mi perfil", ruta: "/mi-perfil" },
    { texto: "Pacientes", ruta: "/veterinario" },
  ],
};

export function enlacesDeRol(rol) {
  return ENLACES_POR_ROL[rol] || ENLACES_PUBLICOS;
}

export function rutaInicialDeRol(rol) {
  if (rol === "administrador") return "/admin/servicios";
  if (rol === "recepcionista") return "/admin/citas";
  return "/";
}