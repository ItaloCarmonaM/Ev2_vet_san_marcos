import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Servicios from './Servicios';
import servicios from '../data/servicios';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as servicioService from '../services/servicioService';
import * as categoriaService from '../services/categoriaService';

vi.mock('../services/servicioService', () => ({
  listarServicios: vi.fn(),
  crearServicio: vi.fn(),
  actualizarServicio: vi.fn(),
  eliminarServicio: vi.fn(),
}));

vi.mock('../services/categoriaService', () => ({
  listarCategorias: vi.fn(),
}));

const CATEGORIAS_MOCK = [...new Set(servicios.map((s) => s.categoria))].map((nombre, i) => ({
  id: i + 1,
  nombre,
}));

beforeEach(() => {
  vi.resetAllMocks();
  servicioService.listarServicios.mockResolvedValue(servicios);
  categoriaService.listarCategorias.mockResolvedValue(CATEGORIAS_MOCK);
});

describe('Página Servicios', () => {
  it('lista todo el catálogo al inicio', async () => {
    renderEnRuta(<Servicios />);
    const botones = await screen.findAllByRole('button', { name: /solicitar cita/i });
    expect(botones).toHaveLength(servicios.length);
  });

  it('filtra por texto ignorando mayúsculas y tildes', async () => {
    renderEnRuta(<Servicios />);
    await screen.findAllByRole('button', { name: /solicitar cita/i });
    await userEvent.type(screen.getByRole('searchbox'), 'RADIOGRAFIA');
    expect(screen.getByText('Radiografía (1 proyección)')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /solicitar cita/i })).toHaveLength(1);
  });

  it('también busca dentro de las observaciones', async () => {
    renderEnRuta(<Servicios />);
    await screen.findAllByRole('button', { name: /solicitar cita/i });
    await userEvent.type(screen.getByRole('searchbox'), 'obligatoria por ley');
    expect(screen.getByText('Vacuna antirrábica canina')).toBeInTheDocument();
  });

  it('filtra por categoría', async () => {
    renderEnRuta(<Servicios />);
    await screen.findAllByRole('button', { name: /solicitar cita/i });
    await userEvent.selectOptions(screen.getByRole('combobox'), 'Cirugía');
    const esperados = servicios.filter((s) => s.categoria === 'Cirugía').length;
    expect(screen.getAllByRole('button', { name: /solicitar cita/i })).toHaveLength(esperados);
  });

  it('muestra mensaje cuando no hay resultados', async () => {
    renderEnRuta(<Servicios />);
    await screen.findAllByRole('button', { name: /solicitar cita/i });
    await userEvent.type(screen.getByRole('searchbox'), 'zzzzzz');
    expect(screen.getByText(/no encontramos servicios/i)).toBeInTheDocument();
  });

  it('al solicitar cita desde un servicio navega a /solicitar-cita/:codigo', async () => {
    renderEnRuta(<Servicios />);
    const botones = await screen.findAllByRole('button', { name: /solicitar cita/i });
    await userEvent.click(botones[0]);
    expect(screen.getByTestId('ruta')).toHaveTextContent('/solicitar-cita/SV001');
  });
});