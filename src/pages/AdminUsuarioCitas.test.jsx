import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminUsuarioCitas from './AdminUsuarioCitas';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as usuarioService from '../services/usuarioService';

vi.mock('../services/usuarioService', () => ({
  listarUsuarios: vi.fn(),
  crearUsuario: vi.fn(),
  actualizarUsuario: vi.fn(),
  cambiarRolUsuario: vi.fn(),
  cambiarEstadoUsuario: vi.fn(),
  obtenerCitasUsuario: vi.fn(),
}));

const RESPUESTA_MOCK = {
  usuario: {
    id: 5,
    nombre: 'Matias Yañez',
    email: 'matias@correo.cl',
    rol: 'dueno_mascota',
    activo: true,
  },
  resumen: {
    total: 2,
    por_estado: {
      Pendiente: 1,
      Confirmada: 0,
      Propuesta: 0,
      Completada: 1,
      Cancelada: 0,
    },
  },
  citas: [
    {
      id: 10,
      fecha: '2026-11-15',
      hora: '10:30:00',
      mascota: { nombre: 'Leon' },
      servicio: { nombre: 'Consulta general' },
      estado: 'Completada',
      precio_final: 15000,
    },
    {
      id: 11,
      fecha: '2026-12-10',
      hora: '16:00:00',
      mascota_nombre: 'Rocky',
      servicio_nombre: 'Vacunación',
      estado: 'Pendiente',
      precio_final: null,
    },
  ],
};

function abrir(id = '5') {
  return renderEnRuta(<AdminUsuarioCitas />, {
    ruta: `/admin/usuarios/${id}/citas`,
    path: '/admin/usuarios/:id/citas',
    servicios: [],
    citas: [],
  });
}

describe('Página AdminUsuarioCitas', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('muestra datos del usuario, resumen por estado y tabla de citas', async () => {
    usuarioService.obtenerCitasUsuario.mockResolvedValue(RESPUESTA_MOCK);
    abrir('5');

    expect(await screen.findByText('Matias Yañez')).toBeInTheDocument();
    expect(usuarioService.obtenerCitasUsuario).toHaveBeenCalledWith('5');
    expect(screen.getByText(/matias@correo\.cl/)).toBeInTheDocument();
    expect(screen.getByText('Activo')).toBeInTheDocument();

    expect(screen.getByText('Leon')).toBeInTheDocument();
    expect(screen.getByText('Consulta general')).toBeInTheDocument();
    expect(screen.getByText('$15.000')).toBeInTheDocument();

    expect(screen.getByText('Rocky')).toBeInTheDocument();
    expect(screen.getByText('Vacunación')).toBeInTheDocument();
  });

  it('muestra mensaje cuando el usuario no tiene citas registradas', async () => {
    usuarioService.obtenerCitasUsuario.mockResolvedValue({
      usuario: RESPUESTA_MOCK.usuario,
      resumen: { total: 0 },
      citas: [],
    });
    abrir('5');

    expect(
      await screen.findByText('Este usuario no tiene citas registradas.')
    ).toBeInTheDocument();
  });

  it('muestra alerta si falla la carga desde la API', async () => {
    usuarioService.obtenerCitasUsuario.mockRejectedValue({
      response: { status: 404, data: { mensaje: 'Usuario no encontrado.', detalles: [] } },
    });
    abrir('999');

    expect(await screen.findByText('Usuario no encontrado.')).toBeInTheDocument();
  });

  it('vuelve a /admin/usuarios al hacer clic en Volver a usuarios', async () => {
    usuarioService.obtenerCitasUsuario.mockResolvedValue(RESPUESTA_MOCK);
    abrir('5');

    await screen.findByText('Matias Yañez');
    await userEvent.click(screen.getByRole('button', { name: 'Volver a usuarios' }));
    expect(screen.getByTestId('ruta')).toHaveTextContent('/admin/usuarios');
  });
});