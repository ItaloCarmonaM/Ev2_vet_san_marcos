import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MisVacunas from './MisVacunas';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as mascotaService from '../services/mascotaService';
import * as fichaService from '../services/fichaService';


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

vi.mock('../services/fichaService', () => ({
  crearAtencion: vi.fn(),
  actualizarAtencion: vi.fn(),
  eliminarAtencion: vi.fn(),
  crearVacuna: vi.fn(),
  actualizarVacuna: vi.fn(),
  eliminarVacuna: vi.fn(),
  listarAlertasVacunas: vi.fn(),
}));

const ALERTAS = {
  generado_el: '2026-12-10',
  dias_de_aviso: 30,
  resumen: { vencidas: 1, por_vencer: 1 },
  alertas: [
    {
      mascota: { id: 1, nombre: 'Rocky', duenio: { id: 5, nombre: 'Ana' } },
      vacuna: { id: 1, nombre: 'Séxtuple canina', fecha_aplicacion: '2025-09-20', proxima_dosis: '2026-09-20' },
      estado: 'Vencida',
      dias_restantes: -81,
    },
    {
      mascota: { id: 1, nombre: 'Rocky', duenio: { id: 5, nombre: 'Ana' } },
      vacuna: { id: 2, nombre: 'Bordetella', fecha_aplicacion: '2026-11-20', proxima_dosis: '2026-12-25' },
      estado: 'Próxima a vencer',
      dias_restantes: 15,
    },
  ],
};

const abrir = () =>
  renderEnRuta(<MisVacunas />, { ruta: '/mis-vacunas', path: '/mis-vacunas', servicios: [], citas: [] });

beforeEach(() => {
  vi.resetAllMocks();
  mascotaService.listarMascotas.mockResolvedValue(MASCOTAS);
  mascotaService.obtenerFicha.mockImplementation(async (id) => FICHAS[id]);
    fichaService.listarAlertasVacunas.mockResolvedValue(ALERTAS);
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

    it('muestra el aviso con las vacunas vencidas y por vencer de la API', async () => {
    abrir();
    expect(await screen.findByText('Tienes 1 vencida y 1 próxima a vencer.')).toBeInTheDocument();
    expect(screen.getByText(/Séxtuple canina \(venció el 20-09-2026\)/)).toBeInTheDocument();
    expect(screen.getByText(/Bordetella \(vence el 25-12-2026\)/)).toBeInTheDocument();
  });

  it('no muestra el aviso si no hay alertas', async () => {
    fichaService.listarAlertasVacunas.mockResolvedValue({
      resumen: { vencidas: 0, por_vencer: 0 },
      alertas: [],
    });
    abrir();
    await screen.findByRole('heading', { name: /Rocky/ });
    expect(screen.queryByText(/Tienes/)).not.toBeInTheDocument();
  });

  it('si fallan las alertas, igual muestra las vacunas', async () => {
    fichaService.listarAlertasVacunas.mockRejectedValue({
      response: { status: 500, data: { mensaje: 'Error interno del servidor.', detalles: [] } },
    });
    abrir();
    expect(await screen.findByRole('cell', { name: 'Séxtuple canina' })).toBeInTheDocument();
    expect(screen.queryByText('Error interno del servidor.')).not.toBeInTheDocument();
    expect(screen.queryByText(/Tienes/)).not.toBeInTheDocument();
  });
});