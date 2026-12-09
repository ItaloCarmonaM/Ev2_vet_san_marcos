import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminCitas from './AdminCitas';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as citaService from '../services/citaService';

vi.mock('../services/citaService', () => ({
  listarCitas: vi.fn(),
  crearCita: vi.fn(),
  cambiarEstadoCita: vi.fn(),
  listarOcupadas: vi.fn(),
  proponerHorario: vi.fn(),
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

  describe('proponer otro horario', () => {
    it('una cita Pendiente ofrece Proponer horario; al enviar pasa a Propuesta', async () => {
      citaService.proponerHorario.mockResolvedValueOnce({
        ...INICIALES[0],
        estado: 'Propuesta',
        propuesta: { fecha: '2030-03-05', hora: '11:30', nota: 'El veterinario no atiende ese día' },
      });

      abrir();
      await screen.findByText('20-10-2026');
      await userEvent.click(within(filaDe('Rocky')).getByRole('button', { name: 'Proponer horario' }));

      fireEvent.change(screen.getByLabelText('Fecha'), { target: { name: 'fecha', value: '2030-03-05' } });
      await userEvent.selectOptions(screen.getByLabelText('Hora'), '11:30');
      await userEvent.type(screen.getByLabelText('Nota para el dueño (opcional)'), 'El veterinario no atiende ese día');
      await userEvent.click(screen.getByRole('button', { name: 'Enviar propuesta' }));

      expect(citaService.proponerHorario).toHaveBeenCalledWith(1, {
        fecha: '2030-03-05',
        hora: '11:30',
        nota: 'El veterinario no atiende ese día',
      });
      expect(await within(filaDe('Rocky')).findByText('Propuesta')).toBeInTheDocument();
      expect(screen.getByText(/Propuesta enviada/)).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Enviar propuesta' })).not.toBeInTheDocument();
    });

    it('exige fecha y hora antes de enviar la propuesta', async () => {
      abrir();
      await screen.findByText('20-10-2026');
      await userEvent.click(within(filaDe('Misu')).getByRole('button', { name: 'Proponer horario' }));
      await userEvent.click(screen.getByRole('button', { name: 'Enviar propuesta' }));

      expect(screen.getByText('Selecciona una fecha')).toBeInTheDocument();
      expect(citaService.proponerHorario).not.toHaveBeenCalled();
    });

    it('una cita en Propuesta solo ofrece Proponer otro horario y Cancelar', async () => {
      citaService.listarCitas.mockResolvedValue([
        { id: 3, mascota: 'Lola', especie: 'Gato', servicio: 'Vacunación', fecha: '2026-10-22', hora: '09:00', estado: 'Propuesta',
          propuesta: { fecha: '2030-03-05', hora: '11:30', nota: null } },
      ]);

      abrir();
      await screen.findByText('22-10-2026');
      const fila = filaDe('Lola');
      const botones = within(fila).getAllByRole('button').map((b) => b.textContent);
      expect(botones).toEqual(['Proponer otro horario', 'Cancelar']);
      expect(within(fila).getByText(/Propuesta: 05-03-2030 11:30/)).toBeInTheDocument();
    });

    it('muestra el error del backend si la propuesta falla', async () => {
      citaService.proponerHorario.mockRejectedValueOnce({
        response: { status: 409, data: { mensaje: 'Ese horario ya está ocupado. Propón otro.' } },
      });

      abrir();
      await screen.findByText('20-10-2026');
      await userEvent.click(within(filaDe('Rocky')).getByRole('button', { name: 'Proponer horario' }));
      fireEvent.change(screen.getByLabelText('Fecha'), { target: { name: 'fecha', value: '2030-03-05' } });
      await userEvent.selectOptions(screen.getByLabelText('Hora'), '11:30');
      await userEvent.click(screen.getByRole('button', { name: 'Enviar propuesta' }));

      expect(await screen.findByText('Ese horario ya está ocupado. Propón otro.')).toBeInTheDocument();
    });
  });
});