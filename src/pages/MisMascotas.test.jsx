import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MisMascotas from './MisMascotas';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as mascotaService from '../services/mascotaService';

vi.mock('../services/mascotaService', () => ({
  listarMascotas: vi.fn(),
  obtenerMascota: vi.fn(),
  crearMascota: vi.fn(),
  actualizarMascota: vi.fn(),
  eliminarMascota: vi.fn(),
  obtenerFicha: vi.fn(),
}));

const MASCOTAS = [
  { id: 1, nombre: 'Misu', especie: 'Gato', raza: null, fecha_nacimiento: null, peso_kg: null, duenio: { id: 5, nombre: 'Ana' } },
  { id: 2, nombre: 'Rocky', especie: 'Perro', raza: 'Golden Retriever', fecha_nacimiento: '2022-03-15', peso_kg: 28.5, duenio: { id: 5, nombre: 'Ana' } },
];

const abrir = () =>
  renderEnRuta(<MisMascotas />, { ruta: '/mis-mascotas', path: '/mis-mascotas', servicios: [], citas: [] });

const filaDe = (nombre) => screen.getByRole('cell', { name: nombre }).closest('tr');

beforeEach(() => {
  vi.resetAllMocks();
  mascotaService.listarMascotas.mockResolvedValue(MASCOTAS);
});

afterEach(() => vi.restoreAllMocks());

describe('Página MisMascotas', () => {
  it('lista las mascotas del dueño con sus datos', async () => {
    abrir();
    expect(await screen.findByRole('cell', { name: 'Rocky' })).toBeInTheDocument();
    const rocky = within(filaDe('Rocky'));
    expect(rocky.getByText('Golden Retriever')).toBeInTheDocument();
    expect(rocky.getByText('15-03-2022')).toBeInTheDocument();
    expect(rocky.getByText('28.5 kg')).toBeInTheDocument();
    expect(within(filaDe('Misu')).getAllByText('—')).toHaveLength(3);
  });

  it('muestra un mensaje cuando no hay mascotas', async () => {
    mascotaService.listarMascotas.mockResolvedValue([]);
    abrir();
    expect(await screen.findByText('Aún no tienes mascotas registradas.')).toBeInTheDocument();
  });

  it('muestra una alerta si falla la carga', async () => {
    mascotaService.listarMascotas.mockRejectedValue({
      response: { status: 500, data: { mensaje: 'Error interno del servidor.', detalles: [] } },
    });
    abrir();
    expect(await screen.findByText('Error interno del servidor.')).toBeInTheDocument();
  });

  it('valida nombre, especie y peso sin llamar a la API', async () => {
    abrir();
    await screen.findByRole('cell', { name: 'Rocky' });
    await userEvent.type(screen.getByLabelText('Peso en kg (opcional)'), '500');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar mascota' }));
    expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('La especie es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('Ingresa un peso entre 0,1 y 200 kg')).toBeInTheDocument();
    expect(mascotaService.crearMascota).not.toHaveBeenCalled();
  });

  it('registra una mascota con los opcionales vacíos como null', async () => {
    mascotaService.crearMascota.mockResolvedValue({
      id: 3, nombre: 'Kiwi', especie: 'Ave', raza: null, fecha_nacimiento: null, peso_kg: null,
    });
    abrir();
    await screen.findByRole('cell', { name: 'Rocky' });
    await userEvent.type(screen.getByLabelText('Nombre de la mascota'), '  Kiwi ');
    await userEvent.selectOptions(screen.getByLabelText('Especie'), 'Ave');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar mascota' }));

    expect(await screen.findByRole('cell', { name: 'Kiwi' })).toBeInTheDocument();
    expect(mascotaService.crearMascota).toHaveBeenCalledWith({
      nombre: 'Kiwi', especie: 'Ave', raza: null, fecha_nacimiento: null, peso_kg: null,
    });
    expect(screen.getByText('Mascota registrada.')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre de la mascota')).toHaveValue('');
  });

  it('acepta el peso con coma y lo envía como número', async () => {
    mascotaService.crearMascota.mockResolvedValue({
      id: 3, nombre: 'Luna', especie: 'Gato', raza: null, fecha_nacimiento: null, peso_kg: 4.5,
    });
    abrir();
    await screen.findByRole('cell', { name: 'Rocky' });
    await userEvent.type(screen.getByLabelText('Nombre de la mascota'), 'Luna');
    await userEvent.selectOptions(screen.getByLabelText('Especie'), 'Gato');
    await userEvent.type(screen.getByLabelText('Peso en kg (opcional)'), '4,5');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar mascota' }));

    expect(await screen.findByRole('cell', { name: 'Luna' })).toBeInTheDocument();
    expect(mascotaService.crearMascota).toHaveBeenCalledWith(expect.objectContaining({ peso_kg: 4.5 }));
  });

  it('muestra el mensaje de la API si el nombre ya existe y conserva lo escrito', async () => {
    mascotaService.crearMascota.mockRejectedValue({
      response: { status: 409, data: { mensaje: 'Ya existe una mascota con ese nombre para este dueño.', detalles: [] } },
    });
    abrir();
    await screen.findByRole('cell', { name: 'Rocky' });
    await userEvent.type(screen.getByLabelText('Nombre de la mascota'), 'Rocky');
    await userEvent.selectOptions(screen.getByLabelText('Especie'), 'Perro');
    await userEvent.click(screen.getByRole('button', { name: 'Agregar mascota' }));

    expect(await screen.findByText('Ya existe una mascota con ese nombre para este dueño.')).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre de la mascota')).toHaveValue('Rocky');
  });

  it('edita una mascota existente', async () => {
    mascotaService.actualizarMascota.mockResolvedValue({ ...MASCOTAS[1], peso_kg: 29 });
    abrir();
    await screen.findByRole('cell', { name: 'Rocky' });
    await userEvent.click(within(filaDe('Rocky')).getByRole('button', { name: 'Editar' }));

    expect(screen.getByRole('heading', { name: 'Editar mascota' })).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre de la mascota')).toHaveValue('Rocky');
    expect(screen.getByLabelText('Peso en kg (opcional)')).toHaveValue('28.5');

    await userEvent.clear(screen.getByLabelText('Peso en kg (opcional)'));
    await userEvent.type(screen.getByLabelText('Peso en kg (opcional)'), '29');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByText('29 kg')).toBeInTheDocument();
    expect(mascotaService.actualizarMascota).toHaveBeenCalledWith(2, {
      nombre: 'Rocky', especie: 'Perro', raza: 'Golden Retriever', fecha_nacimiento: '2022-03-15', peso_kg: 29,
    });
    expect(screen.getByRole('heading', { name: 'Nueva mascota' })).toBeInTheDocument();
  });

  it('elimina una mascota solo si se confirma', async () => {
    mascotaService.eliminarMascota.mockResolvedValue();
    const confirmar = vi.spyOn(window, 'confirm');
    abrir();
    await screen.findByRole('cell', { name: 'Rocky' });

    confirmar.mockReturnValueOnce(false);
    await userEvent.click(within(filaDe('Rocky')).getByRole('button', { name: 'Eliminar' }));
    expect(mascotaService.eliminarMascota).not.toHaveBeenCalled();

    confirmar.mockReturnValueOnce(true);
    await userEvent.click(within(filaDe('Rocky')).getByRole('button', { name: 'Eliminar' }));
    expect(mascotaService.eliminarMascota).toHaveBeenCalledWith(2);
    expect(screen.queryByRole('cell', { name: 'Rocky' })).not.toBeInTheDocument();
    expect(screen.getByText('Mascota eliminada.')).toBeInTheDocument();
  });

  it('muestra el error 409 si la mascota tiene citas vigentes', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    mascotaService.eliminarMascota.mockRejectedValue({
      response: { status: 409, data: { mensaje: 'No se puede eliminar: la mascota tiene citas pendientes o confirmadas.', detalles: [] } },
    });
    abrir();
    await screen.findByRole('cell', { name: 'Rocky' });
    await userEvent.click(within(filaDe('Rocky')).getByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByText('No se puede eliminar: la mascota tiene citas pendientes o confirmadas.')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Rocky' })).toBeInTheDocument();
  });
});