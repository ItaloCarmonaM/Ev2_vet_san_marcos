import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FichaPaciente from './FichaPaciente';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as mascotaService from '../services/mascotaService';
import * as fichaService from '../services/fichaService';
import * as authService from '../services/authService';

vi.mock('../services/mascotaService', () => ({
  listarMascotas: vi.fn(),
  obtenerMascota: vi.fn(),
  crearMascota: vi.fn(),
  actualizarMascota: vi.fn(),
  eliminarMascota: vi.fn(),
  obtenerFicha: vi.fn(),
}));

vi.mock('../services/fichaService', () => ({
  crearAtencion: vi.fn(),
  actualizarAtencion: vi.fn(),
  eliminarAtencion: vi.fn(),
  crearVacuna: vi.fn(),
  actualizarVacuna: vi.fn(),
  eliminarVacuna: vi.fn(),
  listarAlertasVacunas: vi.fn(),
}));

vi.mock('../services/authService', () => ({
  login: vi.fn(),
  registrar: vi.fn(),
  obtenerPerfil: vi.fn(),
  actualizarMiPerfil: vi.fn(),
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

// Inicia sesión con el rol indicado antes de abrir la página
function abrirComo(rol) {
  sessionStorage.setItem('vet_token', 'token-falso');
  authService.obtenerPerfil.mockResolvedValue({ id: 9, nombre: 'Personal', email: 'p@vet.cl', rol });
  return abrir();
}

const filaDe = (texto) => screen.getByRole('cell', { name: texto }).closest('tr');

beforeEach(() => {
  sessionStorage.clear();
  vi.resetAllMocks();
  mascotaService.obtenerFicha.mockResolvedValue(FICHA);
});

afterEach(() => vi.restoreAllMocks());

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
    const fila = within(filaDe('Otitis leve'));
    await screen.findByRole('cell', { name: 'Otitis leve' });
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

describe('FichaPaciente: atenciones', () => {
  it('registra una atención y recarga la ficha', async () => {
    fichaService.crearAtencion.mockResolvedValue({ id: 2 });
    abrir();
    await screen.findByRole('heading', { name: 'Ficha de Rocky' });

    await userEvent.type(screen.getByLabelText('Motivo de la consulta'), 'Cojera');
    await userEvent.type(screen.getByLabelText('Diagnóstico'), 'Esguince leve');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar atención' }));

    expect(await screen.findByText('Atención registrada.')).toBeInTheDocument();
    expect(fichaService.crearAtencion).toHaveBeenCalledWith(
      '2',
      expect.objectContaining({ motivo: 'Cojera', diagnostico: 'Esguince leve', proximo_control: null })
    );
    expect(mascotaService.obtenerFicha).toHaveBeenCalledTimes(2);
  });

  it('edita una atención existente con PUT', async () => {
    fichaService.actualizarAtencion.mockResolvedValue({ id: 1 });
    abrir();
    await screen.findByRole('cell', { name: 'Otitis leve' });
    await userEvent.click(within(filaDe('Otitis leve')).getByRole('button', { name: 'Editar' }));

    expect(screen.getByRole('heading', { name: 'Editar atención' })).toBeInTheDocument();
    expect(screen.getByLabelText('Motivo de la consulta')).toHaveValue('Rascado de orejas');

    const tratamiento = screen.getByLabelText('Tratamiento (opcional)');
    await userEvent.clear(tratamiento);
    await userEvent.type(tratamiento, 'Limpieza cada 2 días');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByText('Atención actualizada.')).toBeInTheDocument();
    expect(fichaService.actualizarAtencion).toHaveBeenCalledWith(
      '2', 1, expect.objectContaining({ tratamiento: 'Limpieza cada 2 días' })
    );
    expect(screen.getByRole('heading', { name: 'Registrar atención' })).toBeInTheDocument();
  });

  it('muestra el mensaje de la API si no se pudo guardar', async () => {
    fichaService.crearAtencion.mockRejectedValue({
      response: { status: 400, data: { mensaje: 'Los datos enviados no son válidos.', detalles: [] } },
    });
    abrir();
    await screen.findByRole('heading', { name: 'Ficha de Rocky' });
    await userEvent.type(screen.getByLabelText('Motivo de la consulta'), 'Cojera');
    await userEvent.type(screen.getByLabelText('Diagnóstico'), 'Esguince');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar atención' }));

    expect(await screen.findByText('Los datos enviados no son válidos.')).toBeInTheDocument();
    expect(screen.getByLabelText('Motivo de la consulta')).toHaveValue('Cojera');
  });

  it('el administrador puede eliminar una atención si confirma', async () => {
    fichaService.eliminarAtencion.mockResolvedValue();
    const confirmar = vi.spyOn(window, 'confirm');
    abrirComo('administrador');
    await screen.findByRole('cell', { name: 'Otitis leve' });
    await screen.findAllByRole('button', { name: 'Eliminar' });

    confirmar.mockReturnValueOnce(false);
    await userEvent.click(within(filaDe('Otitis leve')).getByRole('button', { name: 'Eliminar' }));
    expect(fichaService.eliminarAtencion).not.toHaveBeenCalled();

    confirmar.mockReturnValueOnce(true);
    await userEvent.click(within(filaDe('Otitis leve')).getByRole('button', { name: 'Eliminar' }));
    expect(fichaService.eliminarAtencion).toHaveBeenCalledWith('2', 1);
    expect(await screen.findByText('Atención eliminada.')).toBeInTheDocument();
  });

  it('la recepcionista puede editar pero no ve el botón Eliminar', async () => {
    abrirComo('recepcionista');
    await screen.findByRole('cell', { name: 'Otitis leve' });
    expect(authService.obtenerPerfil).toHaveBeenCalled();

    expect(within(filaDe('Otitis leve')).getByRole('button', { name: 'Editar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Eliminar' })).not.toBeInTheDocument();
  });
});

describe('FichaPaciente: vacunas', () => {
  it('registra una vacuna con la próxima dosis vacía como null', async () => {
    fichaService.crearVacuna.mockResolvedValue({ id: 3 });
    abrir();
    await screen.findByRole('heading', { name: 'Ficha de Rocky' });

    await userEvent.type(screen.getByLabelText('Vacuna'), 'Bordetella');
    fireEvent.change(screen.getByLabelText('Fecha de aplicación'), {
      target: { name: 'fecha_aplicacion', value: '2020-05-01' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Registrar vacuna' }));

    expect(await screen.findByText('Vacuna registrada.')).toBeInTheDocument();
    expect(fichaService.crearVacuna).toHaveBeenCalledWith('2', {
      nombre: 'Bordetella',
      fecha_aplicacion: '2020-05-01',
      proxima_dosis: null,
    });
  });

  it('edita una vacuna existente con PUT', async () => {
    fichaService.actualizarVacuna.mockResolvedValue({ id: 1 });
    abrir();
    await screen.findByRole('cell', { name: 'Séxtuple canina' });
    await userEvent.click(within(filaDe('Séxtuple canina')).getByRole('button', { name: 'Editar' }));

    expect(screen.getByRole('heading', { name: 'Editar vacuna' })).toBeInTheDocument();
    expect(screen.getByLabelText('Vacuna')).toHaveValue('Séxtuple canina');

    fireEvent.change(screen.getByLabelText('Próxima dosis (opcional)'), {
      target: { name: 'proxima_dosis', value: '2027-09-20' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByText('Vacuna actualizada.')).toBeInTheDocument();
    expect(fichaService.actualizarVacuna).toHaveBeenCalledWith('2', 1, {
      nombre: 'Séxtuple canina',
      fecha_aplicacion: '2025-09-20',
      proxima_dosis: '2027-09-20',
    });
  });

  it('el administrador puede eliminar una vacuna si confirma', async () => {
    fichaService.eliminarVacuna.mockResolvedValue();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    abrirComo('administrador');
    await screen.findByRole('cell', { name: 'Séxtuple canina' });
    await screen.findAllByRole('button', { name: 'Eliminar' });

    await userEvent.click(within(filaDe('Séxtuple canina')).getByRole('button', { name: 'Eliminar' }));

    expect(fichaService.eliminarVacuna).toHaveBeenCalledWith('2', 1);
    expect(await screen.findByText('Vacuna eliminada.')).toBeInTheDocument();
  });
});