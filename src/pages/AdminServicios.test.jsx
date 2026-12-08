import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminServicios from './AdminServicios';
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

const CATEGORIAS_MOCK = [
  { id: 1, nombre: 'Consultas', descripcion: '' },
  { id: 2, nombre: 'Otros', descripcion: '' },
];

const INICIALES = [
  { id: 1, codigo: 'SV001', nombre: 'Consulta general', categoria: 'Consultas', categoria_id: 1, especie: 'Perro / Gato', duracion: '30 min', precio: 15000, observaciones: '' },
  { id: 2, codigo: 'VA001', nombre: 'Vacunación', categoria: 'Otros', categoria_id: 2, especie: 'Perro / Gato', duracion: '10 min', precio: 12000, observaciones: '' },
];

const abrir = () =>
  renderEnRuta(<AdminServicios />, { ruta: '/admin/servicios', path: '/admin/servicios' });

beforeEach(() => {
  vi.resetAllMocks();
  servicioService.listarServicios.mockResolvedValue(INICIALES);
  categoriaService.listarCategorias.mockResolvedValue(CATEGORIAS_MOCK);
});

afterEach(() => vi.restoreAllMocks());

describe('Página AdminServicios', () => {
  it('muestra los servicios iniciales y el formulario de alta', async () => {
    abrir();
    expect(screen.getByRole('heading', { name: 'Administrar servicios' })).toBeInTheDocument();
    expect(screen.getByText('Nuevo servicio')).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'Consulta general' })).toBeInTheDocument();
    expect(screen.getByText('$12.000')).toBeInTheDocument();
  });

  it('valida campos obligatorios al agregar', async () => {
    abrir();
    await screen.findByRole('cell', { name: 'Consulta general' });
    await userEvent.click(screen.getByRole('button', { name: /agregar servicio/i }));
    expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('El precio es obligatorio')).toBeInTheDocument();
  });

  it('rechaza precio 0 o negativo', async () => {
    abrir();
    await screen.findByRole('cell', { name: 'Consulta general' });
    await userEvent.type(screen.getByLabelText('Precio (CLP)'), '-5');
    await userEvent.click(screen.getByRole('button', { name: /agregar servicio/i }));
    expect(screen.getByText('Ingresa un precio mayor a 0')).toBeInTheDocument();
  });

  it('agrega un servicio nuevo a la tabla enviando categoria_id', async () => {
    servicioService.crearServicio.mockResolvedValue({
      id: 3,
      codigo: 'OT099',
      nombre: 'Baño medicado',
      categoria: 'Otros',
      categoria_id: 2,
      especie: 'Perro',
      duracion: '30 min',
      precio: 20000,
      observaciones: '',
    });

    abrir();
    await screen.findByRole('cell', { name: 'Consulta general' });
    await userEvent.type(screen.getByLabelText('Nombre del servicio'), 'Baño medicado');
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), '2');
    await userEvent.type(screen.getByLabelText('Especie'), 'Perro');
    await userEvent.type(screen.getByLabelText('Duración'), '30 min');
    await userEvent.type(screen.getByLabelText('Precio (CLP)'), '20000');
    await userEvent.click(screen.getByRole('button', { name: /agregar servicio/i }));

    expect(await screen.findByRole('cell', { name: 'Baño medicado' })).toBeInTheDocument();
    expect(screen.getByText('$20.000')).toBeInTheDocument();
    expect(servicioService.crearServicio).toHaveBeenCalledWith(
      expect.objectContaining({ nombre: 'Baño medicado', categoria_id: 2, precio: 20000 })
    );
  });

  it('edita un servicio existente', async () => {
    servicioService.actualizarServicio.mockResolvedValue({
      ...INICIALES[1],
      nombre: 'Vacunación anual',
    });

    abrir();
    await screen.findByRole('cell', { name: 'Vacunación' });
    const fila = screen.getByRole('cell', { name: 'Vacunación' }).closest('tr');
    await userEvent.click(within(fila).getByRole('button', { name: 'Editar' }));
    expect(screen.getByText('Editar servicio')).toBeInTheDocument();
    const nombre = screen.getByLabelText('Nombre del servicio');
    expect(nombre).toHaveValue('Vacunación');
    await userEvent.clear(nombre);
    await userEvent.type(nombre, 'Vacunación anual');
    await userEvent.click(screen.getByRole('button', { name: /guardar cambios/i }));
    expect(await screen.findByRole('cell', { name: 'Vacunación anual' })).toBeInTheDocument();
    expect(screen.getByText('Nuevo servicio')).toBeInTheDocument();
  });

  it('elimina un servicio solo si se confirma', async () => {
    servicioService.eliminarServicio.mockResolvedValue();
    const confirmar = vi.spyOn(window, 'confirm');
    abrir();
    await screen.findByRole('cell', { name: 'Consulta general' });
    const fila = () => screen.getByRole('cell', { name: 'Consulta general' }).closest('tr');

    confirmar.mockReturnValueOnce(false);
    await userEvent.click(within(fila()).getByRole('button', { name: 'Eliminar' }));
    expect(screen.getByRole('cell', { name: 'Consulta general' })).toBeInTheDocument();

    confirmar.mockReturnValueOnce(true);
    await userEvent.click(within(fila()).getByRole('button', { name: 'Eliminar' }));
    expect(await screen.findByRole('cell', { name: 'Vacunación' })).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'Consulta general' })).not.toBeInTheDocument();
  });

  it('muestra mensaje cuando se eliminan todos', async () => {
    servicioService.eliminarServicio.mockResolvedValue();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    abrir();
    await screen.findByRole('cell', { name: 'Consulta general' });
    for (const nombre of ['Consulta general', 'Vacunación']) {
      const fila = screen.getByRole('cell', { name: nombre }).closest('tr');
      await userEvent.click(within(fila).getByRole('button', { name: 'Eliminar' }));
    }
    expect(await screen.findByText(/no hay servicios/i)).toBeInTheDocument();
  });
});