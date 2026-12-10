import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PanelVeterinario from './PanelVeterinario';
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

const PACIENTES = [
  { id: 1, nombre: 'Rocky', especie: 'Perro', raza: 'Golden Retriever', duenio: { id: 5, nombre: 'María Pérez' } },
  { id: 2, nombre: 'Misu', especie: 'Gato', raza: null, duenio: { id: 6, nombre: 'Jorge Díaz' } },
];

const CITAS = [
  { id: 1, mascota: { nombre: 'Rocky', especie: 'Perro' }, servicio: { nombre: 'Consulta general' }, fecha: '2999-01-01', hora: '10:00:00', estado: 'Pendiente' },
  { id: 2, mascota: { nombre: 'Misu', especie: 'Gato' }, servicio: { nombre: 'Vacuna triple felina' }, fecha: '2020-01-01', hora: '09:00:00', estado: 'Confirmada' },
  { id: 3, mascota: { nombre: 'Misu', especie: 'Gato' }, servicio: { nombre: 'Corte de uñas' }, fecha: '2999-01-02', hora: '11:00:00', estado: 'Cancelada' },
];

const abrir = () =>
  renderEnRuta(<PanelVeterinario />, { ruta: '/veterinario', path: '/veterinario', servicios: [], citas: CITAS });

beforeEach(() => {
  vi.resetAllMocks();
  mascotaService.listarMascotas.mockResolvedValue(PACIENTES);
});

describe('Página PanelVeterinario', () => {
  it('lista los pacientes con el nombre de su dueño', async () => {
    abrir();
    expect(await screen.findByRole('cell', { name: 'María Pérez' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Jorge Díaz' })).toBeInTheDocument();
    expect(screen.getByText('Golden Retriever')).toBeInTheDocument();
  });

  it('la agenda muestra solo citas pendientes o confirmadas desde hoy', async () => {
    abrir();
    await screen.findByRole('cell', { name: 'María Pérez' });
    expect(screen.getByText('Consulta general')).toBeInTheDocument();
    expect(screen.queryByText('Vacuna triple felina')).not.toBeInTheDocument();
    expect(screen.queryByText('Corte de uñas')).not.toBeInTheDocument();
  });

  it('filtra por el dueño sin distinguir tildes', async () => {
    abrir();
    await screen.findByRole('cell', { name: 'María Pérez' });
    await userEvent.type(screen.getByRole('searchbox'), 'maria');
    expect(screen.getByRole('cell', { name: 'María Pérez' })).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'Jorge Díaz' })).not.toBeInTheDocument();
  });

  it('muestra un mensaje cuando la búsqueda no encuentra pacientes', async () => {
    abrir();
    await screen.findByRole('cell', { name: 'María Pérez' });
    await userEvent.type(screen.getByRole('searchbox'), 'zzzzz');
    expect(screen.getByText('No hay pacientes que coincidan con la búsqueda.')).toBeInTheDocument();
  });

  it('Ver ficha navega a la ficha del paciente', async () => {
    abrir();
    await screen.findByRole('cell', { name: 'María Pérez' });
    await userEvent.click(screen.getAllByRole('button', { name: 'Ver ficha' })[0]);
    expect(screen.getByTestId('ruta')).toHaveTextContent('/veterinario/paciente/1');
  });

  it('muestra una alerta si falla la carga de pacientes', async () => {
    mascotaService.listarMascotas.mockRejectedValue({
      response: { status: 500, data: { mensaje: 'Error interno del servidor.', detalles: [] } },
    });
    abrir();
    expect(await screen.findByText('Error interno del servidor.')).toBeInTheDocument();
  });
});