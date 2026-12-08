import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminCategorias from './AdminCategorias';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as categoriaService from '../services/categoriaService';

vi.mock('../services/categoriaService', () => ({
  listarCategorias: vi.fn(),
  crearCategoria: vi.fn(),
  actualizarCategoria: vi.fn(),
  eliminarCategoria: vi.fn(),
}));

const CATEGORIAS_INICIALES = [
  { id: 1, nombre: 'Consultas', descripcion: 'Atención general', cantidad_servicios: 3 },
  { id: 2, nombre: 'Imágenes', descripcion: 'Radiografías', cantidad_servicios: 0 },
];

const abrir = () =>
  renderEnRuta(<AdminCategorias />, { ruta: '/admin/categorias', path: '/admin/categorias' });

beforeEach(() => {
  vi.resetAllMocks();
  categoriaService.listarCategorias.mockResolvedValue(CATEGORIAS_INICIALES);
});

afterEach(() => vi.restoreAllMocks());

describe('Página AdminCategorias', () => {
  it('lista las categorías iniciales desde la API', async () => {
    abrir();
    expect(await screen.findByRole('cell', { name: 'Consultas' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Imágenes' })).toBeInTheDocument();
  });

  it('crea una categoría nueva', async () => {
    categoriaService.crearCategoria.mockResolvedValue({
      id: 3,
      nombre: 'Laboratorio',
      descripcion: 'Exámenes de sangre',
      cantidad_servicios: 0,
    });

    abrir();
    await screen.findByRole('cell', { name: 'Consultas' });
    await userEvent.type(screen.getByLabelText('Nombre'), 'Laboratorio');
    await userEvent.type(screen.getByLabelText('Descripción'), 'Exámenes de sangre');
    await userEvent.click(screen.getByRole('button', { name: /agregar categoría/i }));

    expect(await screen.findByRole('cell', { name: 'Laboratorio' })).toBeInTheDocument();
    expect(categoriaService.crearCategoria).toHaveBeenCalledWith({
      nombre: 'Laboratorio',
      descripcion: 'Exámenes de sangre',
    });
  });

  it('muestra error 409 cuando se intenta eliminar una categoría con servicios asociados', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    categoriaService.eliminarCategoria.mockRejectedValue({
      response: { status: 409, data: { mensaje: 'No se puede eliminar porque tiene servicios asociados.' } },
    });

    abrir();
    const celda = await screen.findByRole('cell', { name: 'Consultas' });
    const fila = celda.closest('tr');
    await userEvent.click(within(fila).getByRole('button', { name: 'Eliminar' }));

    expect(
      await screen.findByText('No se puede eliminar porque tiene servicios asociados.')
    ).toBeInTheDocument();
  });
});