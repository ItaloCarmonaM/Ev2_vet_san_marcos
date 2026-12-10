import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FichaPaciente from './FichaPaciente';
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

const FICHA = {
  mascota: {
    id: 2, nombre: 'Rocky', especie: 'Perro', raza: 'Golden Retriever',
    fecha_nacimiento: '2022-03-15', peso_kg: 28.5, duenio: { id: 5, nombre: 'María Pérez' },
  },
  atenciones: [
    {
      id: 1, fecha: '2026-12-01', motivo: 'Rascado de orejas', diagnostico: 'Otitis leve',
      tratamiento: 'Limpieza ótica diaria', medicamentos: 'Gotas óticas cada 12 hrs',
      proximo_control: '2026-12-15', registrado_por: { id: 2, nombre: 'Valentina Muñoz' },
    },
  ],
  vacunas: [
    { id: 1, nombre: 'Séxtuple canina', fecha_aplicacion: '2025-09-20', proxima_dosis: '2026-09-20', estado: 'Vencida', registrado_por: null },
    { id: 2, nombre: 'Antirrábica', fecha_aplicacion: '2026-03-05', proxima_dosis: null, estado: 'Al día', registrado_por: null },
  ],
  resumen_vacunas: { vencidas: 1, por_vencer: 0 },
};

const abrir = (id = '2') =>
  renderEnRuta(<FichaPaciente />, {
    ruta: `/veterinario/paciente/${id}`,
    path: '/veterinario/paciente/:id',
    servicios: [],
    citas: [],
  });

beforeEach(() => {
  vi.resetAllMocks();
  mascotaService.obtenerFicha.mockResolvedValue(FICHA);
});

describe('Página FichaPaciente', () => {
  it('carga la ficha desde la API con el id de la URL', async () => {
    abrir('2');
    expect(await screen.findByRole('heading', { name: 'Ficha de Rocky' })).toBeInTheDocument();
    expect(mascotaService.obtenerFicha).toHaveBeenCalledWith('2');
  });

  it('muestra los datos del paciente', async () => {
    abrir();
    await screen.findByRole('heading', { name: 'Ficha de Rocky' });
    expect(screen.getByText('María Pérez')).toBeInTheDocument();
    expect(screen.getByText('Golden Retriever')).toBeInTheDocument();
    expect(screen.getByText('28.5 kg')).toBeInTheDocument();
    expect(screen.getByText(/\d+ años?/)).toBeInTheDocument();
  });

  it('muestra el historial de atenciones con tratamiento y quién las registró', async () => {
    abrir();
    const celda = await screen.findByRole('cell', { name: 'Otitis leve' });
    const fila = within(celda.closest('tr'));
    expect(fila.getByText('01-12-2026')).toBeInTheDocument();
    expect(fila.getByText('Limpieza ótica diaria')).toBeInTheDocument();
    expect(fila.getByText('15-12-2026')).toBeInTheDocument();
    expect(fila.getByText('Valentina Muñoz')).toBeInTheDocument();
  });

  it('muestra las vacunas con su estado y la alerta de la API', async () => {
    abrir();
    await screen.findByRole('heading', { name: 'Ficha de Rocky' });
    expect(screen.getByText('Atención, Rocky: 1 vencida.')).toBeInTheDocument();
    expect(screen.getByText('Vencida')).toBeInTheDocument();
    expect(screen.getByText('Al día')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Séxtuple canina' })).toBeInTheDocument();
  });

  it('indica cuando el paciente no tiene atenciones ni vacunas', async () => {
    mascotaService.obtenerFicha.mockResolvedValue({
      ...FICHA, atenciones: [], vacunas: [], resumen_vacunas: { vencidas: 0, por_vencer: 0 },
    });
    abrir();
    expect(await screen.findByText('Este paciente aún no tiene atenciones.')).toBeInTheDocument();
    expect(screen.getByText('Sin vacunas registradas.')).toBeInTheDocument();
  });

  it('muestra el mensaje de la API si la mascota no existe', async () => {
    mascotaService.obtenerFicha.mockRejectedValue({
      response: { status: 404, data: { mensaje: 'Mascota no encontrada.', detalles: [] } },
    });
    abrir('999');
    expect(await screen.findByText('Mascota no encontrada.')).toBeInTheDocument();
  });

  it('el botón volver lleva al panel clínico', async () => {
    abrir();
    await screen.findByRole('heading', { name: 'Ficha de Rocky' });
    await userEvent.click(screen.getByRole('button', { name: /volver a pacientes/i }));
    expect(screen.getByTestId('ruta')).toHaveTextContent('/veterinario');
  });
});