import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MisVacunas from './MisVacunas';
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

const MASCOTAS = [{ id: 1, nombre: 'Rocky' }, { id: 2, nombre: 'Misu' }];

const FICHAS = {
  1: {
    mascota: { id: 1, nombre: 'Rocky', especie: 'Perro' },
    atenciones: [],
    vacunas: [
      { id: 1, nombre: 'Séxtuple canina', fecha_aplicacion: '2025-09-20', proxima_dosis: '2026-09-20', estado: 'Vencida' },
      { id: 2, nombre: 'Bordetella', fecha_aplicacion: '2026-11-20', proxima_dosis: '2026-12-25', estado: 'Próxima a vencer' },
    ],
    resumen_vacunas: { vencidas: 1, por_vencer: 1 },
  },
  2: {
    mascota: { id: 2, nombre: 'Misu', especie: 'Gato' },
    atenciones: [],
    vacunas: [
      { id: 3, nombre: 'Triple felina', fecha_aplicacion: '2026-11-10', proxima_dosis: '2027-11-10', estado: 'Al día' },
    ],
    resumen_vacunas: { vencidas: 0, por_vencer: 0 },
  },
};

const abrir = () =>
  renderEnRuta(<MisVacunas />, { ruta: '/mis-vacunas', path: '/mis-vacunas', servicios: [], citas: [] });

beforeEach(() => {
  vi.resetAllMocks();
  mascotaService.listarMascotas.mockResolvedValue(MASCOTAS);
  mascotaService.obtenerFicha.mockImplementation(async (id) => FICHAS[id]);
});

describe('Página MisVacunas', () => {
  it('muestra una sección por mascota con sus vacunas', async () => {
    abrir();
    expect(await screen.findByRole('heading', { name: /Rocky/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Misu/ })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Séxtuple canina' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Triple felina' })).toBeInTheDocument();
    expect(mascotaService.obtenerFicha).toHaveBeenCalledTimes(2);
  });

  it('avisa qué vacunas están vencidas, por vencer o al día', async () => {
    abrir();
    expect(await screen.findByText('Atención, Rocky: 1 vencida y 1 próxima a vencer.')).toBeInTheDocument();
    expect(screen.getByText('Misu tiene todas sus vacunas al día.')).toBeInTheDocument();
  });

  it('invita a registrar una mascota cuando no tiene ninguna', async () => {
    mascotaService.listarMascotas.mockResolvedValue([]);
    abrir();
    expect(await screen.findByText('Aún no tienes mascotas registradas.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Registrar una mascota' }));
    expect(screen.getByTestId('ruta')).toHaveTextContent('/mis-mascotas');
  });

  it('muestra una alerta si falla la carga', async () => {
    mascotaService.listarMascotas.mockRejectedValue({
      response: { status: 500, data: { mensaje: 'Error interno del servidor.', detalles: [] } },
    });
    abrir();
    expect(await screen.findByText('Error interno del servidor.')).toBeInTheDocument();
  });
});