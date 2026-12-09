import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MisCitas from './MisCitas';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as citaService from '../services/citaService';

vi.mock('../services/citaService', () => ({
  listarCitas: vi.fn(),
  crearCita: vi.fn(),
  cambiarEstadoCita: vi.fn(),
  listarOcupadas: vi.fn(),
  responderPropuesta: vi.fn(),
}));

const NORMAL = {
  id: 1,
  fecha: '2030-03-05',
  hora: '10:00:00',
  estado: 'Confirmada',
  mascota: { id: 1, nombre: 'Rocky', especie: 'Perro' },
  servicio: { id: 1, codigo: 'SV001', nombre: 'Consulta general' },
  propuesta: null,
};

const CON_PROPUESTA = {
  id: 2,
  fecha: '2030-03-06',
  hora: '09:00:00',
  estado: 'Propuesta',
  mascota: { id: 2, nombre: 'Misu', especie: 'Gato' },
  servicio: { id: 2, codigo: 'VA001', nombre: 'Vacunación' },
  propuesta: { fecha: '2030-03-12', hora: '11:30:00', nota: 'Ese día no atiende el veterinario' },
};

const abrir = () => renderEnRuta(<MisCitas />, { ruta: '/mis-citas', path: '/mis-citas' });
const tarjetaDe = (mascota) => screen.getByText(new RegExp(`Mascota: ${mascota}`)).closest('.card');

beforeEach(() => {
  vi.resetAllMocks();
});

describe('Página MisCitas', () => {
  it('lista las citas del usuario desde la API', async () => {
    citaService.listarCitas.mockResolvedValue([NORMAL]);
    abrir();
    expect(await screen.findByText('Consulta general')).toBeInTheDocument();
    expect(screen.getByText('Confirmada')).toBeInTheDocument();
  });

  it('el botón Ver detalle lleva al comprobante /cita/:id', async () => {
    citaService.listarCitas.mockResolvedValue([NORMAL]);
    abrir();
    await userEvent.click(await screen.findByRole('button', { name: 'Ver detalle' }));
    expect(await screen.findByTestId('ruta')).toHaveTextContent('/cita/1');
  });

  it('una cita en Propuesta muestra el horario propuesto, la nota y los botones Aceptar y Rechazar', async () => {
    citaService.listarCitas.mockResolvedValue([NORMAL, CON_PROPUESTA]);
    abrir();
    await screen.findByText('Vacunación');

    const tarjeta = tarjetaDe('Misu');
    expect(within(tarjeta).getByText('Propuesta')).toBeInTheDocument();
    expect(within(tarjeta).getByText(/12-03-2030 a las 11:30/)).toBeInTheDocument();
    expect(within(tarjeta).getByText(/Ese día no atiende el veterinario/)).toBeInTheDocument();
    expect(within(tarjeta).getByRole('button', { name: 'Aceptar' })).toBeInTheDocument();
    expect(within(tarjeta).getByRole('button', { name: 'Rechazar' })).toBeInTheDocument();

    // la cita normal no ofrece esos botones
    expect(within(tarjetaDe('Rocky')).queryByRole('button', { name: 'Aceptar' })).not.toBeInTheDocument();
  });

  it('Aceptar responde "aceptar" y deja la cita Confirmada', async () => {
    citaService.listarCitas.mockResolvedValue([CON_PROPUESTA]);
    citaService.responderPropuesta.mockResolvedValue({
      ...CON_PROPUESTA, fecha: '2030-03-12', hora: '11:30:00', estado: 'Confirmada', propuesta: null,
    });
    abrir();
    await userEvent.click(await screen.findByRole('button', { name: 'Aceptar' }));

    expect(citaService.responderPropuesta).toHaveBeenCalledWith(2, 'aceptar');
    expect(await screen.findByText('Confirmada')).toBeInTheDocument();
    expect(screen.getByText(/tu cita quedó confirmada/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Aceptar' })).not.toBeInTheDocument();
  });

  it('Rechazar responde "rechazar" y deja la cita Cancelada', async () => {
    citaService.listarCitas.mockResolvedValue([CON_PROPUESTA]);
    citaService.responderPropuesta.mockResolvedValue({ ...CON_PROPUESTA, estado: 'Cancelada', propuesta: null });
    abrir();
    await userEvent.click(await screen.findByRole('button', { name: 'Rechazar' }));

    expect(citaService.responderPropuesta).toHaveBeenCalledWith(2, 'rechazar');
    expect(await screen.findByText('Cancelada')).toBeInTheDocument();
  });

  it('muestra el error de la API si la propuesta ya no está disponible', async () => {
    citaService.listarCitas.mockResolvedValue([CON_PROPUESTA]);
    citaService.responderPropuesta.mockRejectedValue({
      response: { status: 409, data: { mensaje: 'El horario propuesto ya fue ocupado. Pide otra propuesta.' } },
    });
    abrir();
    await userEvent.click(await screen.findByRole('button', { name: 'Aceptar' }));

    expect(await screen.findByText('El horario propuesto ya fue ocupado. Pide otra propuesta.')).toBeInTheDocument();
    expect(screen.getByText('Propuesta')).toBeInTheDocument();
  });
});
