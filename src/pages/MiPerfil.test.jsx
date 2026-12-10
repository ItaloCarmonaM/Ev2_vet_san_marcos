import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MiPerfil from './MiPerfil';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as authService from '../services/authService';
import * as servicioService from '../services/servicioService';
import * as citaService from '../services/citaService';

vi.mock('../services/authService', () => ({
  login: vi.fn(),
  registrar: vi.fn(),
  obtenerPerfil: vi.fn(),
  actualizarMiPerfil: vi.fn(),
}));

vi.mock('../services/servicioService', () => ({
  listarServicios: vi.fn(),
  crearServicio: vi.fn(),
  actualizarServicio: vi.fn(),
  eliminarServicio: vi.fn(),
}));

vi.mock('../services/citaService', () => ({
  listarCitas: vi.fn(),
  crearCita: vi.fn(),
  cambiarEstadoCita: vi.fn(),
  listarOcupadas: vi.fn(),
}));

const perfil = { id: 1, nombre: 'Camilo Peña', email: 'camilo@correo.cl', telefono: '', rol: 'dueno_mascota' };

async function abrir() {
  sessionStorage.setItem('vet_token', 'token-falso');
  authService.obtenerPerfil.mockResolvedValue(perfil);
  renderEnRuta(<MiPerfil />, { ruta: '/mi-perfil', path: '/mi-perfil', servicios: [], citas: [] });
  await screen.findByLabelText(/nombre completo/i);
}

describe('Página Mi perfil', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.resetAllMocks();
    servicioService.listarServicios.mockResolvedValue([]);
    citaService.listarCitas.mockResolvedValue([]);
    citaService.listarOcupadas.mockResolvedValue([]);
  });

  it('muestra los datos actuales del usuario', async () => {
    await abrir();
    expect(screen.getByLabelText(/nombre completo/i)).toHaveValue('Camilo Peña');
    expect(screen.getByLabelText(/correo/i)).toHaveValue('camilo@correo.cl');
    expect(screen.getByLabelText(/teléfono/i)).toHaveValue('');
  });

  it('valida nombre vacío, correo inválido y teléfono inválido sin llamar a la API', async () => {
    await abrir();
    await userEvent.clear(screen.getByLabelText(/nombre completo/i));
    await userEvent.clear(screen.getByLabelText(/correo/i));
    await userEvent.type(screen.getByLabelText(/correo/i), 'no-es-correo');
    await userEvent.type(screen.getByLabelText(/teléfono/i), '123');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('Ingresa un correo válido')).toBeInTheDocument();
    expect(screen.getByText(/celular chileno válido/i)).toBeInTheDocument();
    expect(authService.actualizarMiPerfil).not.toHaveBeenCalled();
  });

  it('guarda los cambios y muestra el mensaje de éxito', async () => {
    await abrir();
    authService.actualizarMiPerfil.mockResolvedValue({
      ...perfil,
      nombre: 'Camilo P.',
      email: 'nuevo@correo.cl',
      telefono: '+56912345678',
    });
    await userEvent.clear(screen.getByLabelText(/nombre completo/i));
    await userEvent.type(screen.getByLabelText(/nombre completo/i), 'Camilo P.');
    await userEvent.clear(screen.getByLabelText(/correo/i));
    await userEvent.type(screen.getByLabelText(/correo/i), 'NUEVO@correo.cl');
    await userEvent.type(screen.getByLabelText(/teléfono/i), '+56 9 1234 5678');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() =>
      expect(authService.actualizarMiPerfil).toHaveBeenCalledWith({
        nombre: 'Camilo P.',
        email: 'nuevo@correo.cl',
        telefono: '+56 9 1234 5678',
      })
    );
    expect(await screen.findByText(/se actualizaron correctamente/i)).toBeInTheDocument();
  });

  it('muestra el mensaje de la API si el correo ya existe', async () => {
    await abrir();
    authService.actualizarMiPerfil.mockRejectedValue({
      response: { status: 409, data: { mensaje: 'El correo ya está registrado.', detalles: [] } },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByText('El correo ya está registrado.')).toBeInTheDocument();
  });
});