import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import DetalleCita from './DetalleCita';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as citaService from '../services/citaService';

vi.mock('../services/citaService', () => ({
  listarCitas: vi.fn(),
  crearCita: vi.fn(),
  cambiarEstadoCita: vi.fn(),
  listarOcupadas: vi.fn(),
  obtenerCita: vi.fn(),
}));

const CITA = {
  id: 7,
  comprobante: 'C-000007',
  fecha: '2030-03-10',
  hora: '03:00:00',
  estado: 'Pendiente',
  motivo: 'Vómitos desde ayer',
  precio_final: '35000.00',
  mascota: { id: 1, nombre: 'Rocky', especie: 'Perro' },
  servicio: { id: 3, codigo: 'SV002', nombre: 'Consulta de urgencia', duracion: '30 min' },
  duenio: { id: 5, nombre: 'Ana Pérez' },
  propuesta: null,
};

// Sin location.state: el comprobante se recupera solo desde la API
const abrir = (id = 7) =>
  renderEnRuta(<DetalleCita />, { ruta: `/cita/${id}`, path: '/cita/:id' });

beforeEach(() => {
  vi.resetAllMocks();
});

describe('Página DetalleCita (comprobante)', () => {
  it('pide la cita por el id de la URL y muestra el comprobante completo', async () => {
    citaService.obtenerCita.mockResolvedValue(CITA);
    abrir(7);

    expect(await screen.findByText('C-000007')).toBeInTheDocument();
    expect(citaService.obtenerCita).toHaveBeenCalledWith('7');
    expect(screen.getByText(/Rocky/)).toBeInTheDocument();
    expect(screen.getByText('Consulta de urgencia')).toBeInTheDocument();
    expect(screen.getByText('10-03-2030')).toBeInTheDocument();
    expect(screen.getByText('03:00')).toBeInTheDocument();
    expect(screen.getByText('Vómitos desde ayer')).toBeInTheDocument();
    expect(screen.getByText('Pendiente')).toBeInTheDocument();
  });

  it('muestra el precio final que calculó el backend (con recargo)', async () => {
    citaService.obtenerCita.mockResolvedValue(CITA);
    abrir();
    expect(await screen.findByText(/\$35\.000/)).toBeInTheDocument();
  });

  it('si el backend no manda el número, lo arma con el id', async () => {
    citaService.obtenerCita.mockResolvedValue({ ...CITA, id: 42, comprobante: undefined });
    abrir(42);
    expect(await screen.findByText('C-000042')).toBeInTheDocument();
  });

  it('muestra el horario propuesto cuando la cita está en Propuesta', async () => {
    citaService.obtenerCita.mockResolvedValue({
      ...CITA,
      estado: 'Propuesta',
      propuesta: { fecha: '2030-03-12', hora: '11:30:00', nota: 'Ese día no atiende el veterinario' },
    });
    abrir();
    expect(await screen.findByText('Propuesta')).toBeInTheDocument();
    expect(screen.getByText(/12-03-2030 a las 11:30/)).toBeInTheDocument();
    expect(screen.getByText(/Ese día no atiende el veterinario/)).toBeInTheDocument();
  });

  it('muestra el mensaje de la API si la cita no existe o no es del usuario', async () => {
    citaService.obtenerCita.mockRejectedValue({
      response: { status: 404, data: { mensaje: 'Cita no encontrada.' } },
    });
    abrir(999);
    expect(await screen.findByText('Cita no encontrada.')).toBeInTheDocument();
    expect(screen.queryByText(/C-0000/)).not.toBeInTheDocument();
  });
});
