import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminCitas from './AdminCitas';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as citaService from '../services/citaService';

vi.mock('../services/citaService', () => ({
  listarCitas: vi.fn(),
  crearCita: vi.fn(),
  cambiarEstadoCita: vi.fn(),
  listarOcupadas: vi.fn(),
}));

const INICIALES = [
  { id: 1, mascota: 'Rocky', especie: 'Perro', servicio: 'Vacunación', fecha: '2026-10-20', hora: '10:00', estado: 'Pendiente' },
  { id: 2, mascota: 'Misu', especie: 'Gato', servicio: 'Consulta general', fecha: '2026-10-21', hora: '15:30', estado: 'Confirmada' },
];

const abrir = () =>
  renderEnRuta(<AdminCitas />, { ruta: '/admin/citas', path: '/admin/citas', citas: INICIALES });

const filaDe = (mascota) => screen.getByRole('cell', { name: new RegExp(mascota) }).closest('tr');

beforeEach(() => {
  vi.resetAllMocks();
  citaService.listarCitas.mockResolvedValue(INICIALES);
  citaService.listarOcupadas.mockResolvedValue([]);
});

describe('Página AdminCitas', () => {
  it('lista las citas iniciales con fecha dd-mm-aaaa', async () => {
    abrir();
    expect(screen.getByRole('heading', { name: 'Administrar citas' })).toBeInTheDocument();
    expect(await screen.findByText('20-10-2026')).toBeInTheDocument();
    expect(screen.getByText('Vacunación')).toBeInTheDocument();
  });

  it('una cita Pendiente se puede Confirmar y luego Completar', async () => {
    citaService.cambiarEstadoCita
      .mockResolvedValueOnce({ ...INICIALES[0], estado: 'Confirmada' })
      .mockResolvedValueOnce({ ...INICIALES[0], estado: 'Completada' });

    abrir();
    await screen.findByText('20-10-2026');
    await userEvent.click(within(filaDe('Rocky')).getByRole('button', { name: 'Confirmar' }));
    expect(await within(filaDe('Rocky')).findByText('Confirmada')).toBeInTheDocument();

    await userEvent.click(within(filaDe('Rocky')).getByRole('button', { name: 'Completar' }));
    expect(await within(filaDe('Rocky')).findByText('Completada')).toBeInTheDocument();
    expect(within(filaDe('Rocky')).queryByRole('button')).not.toBeInTheDocument();
  });

  it('cancelar una cita deja de ofrecer acciones', async () => {
    citaService.cambiarEstadoCita.mockResolvedValueOnce({ ...INICIALES[1], estado: 'Cancelada' });

    abrir();
    await screen.findByText('20-10-2026');
    await userEvent.click(within(filaDe('Misu')).getByRole('button', { name: 'Cancelar' }));
    expect(await within(filaDe('Misu')).findByText('Cancelada')).toBeInTheDocument();
    expect(within(filaDe('Misu')).queryByRole('button')).not.toBeInTheDocument();
  });
});