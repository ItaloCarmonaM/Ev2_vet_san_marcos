import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import SolicitarCita from './SolicitarCita';
import { ServiciosProvider } from '../context/ServiciosContext';
import { CitasProvider } from '../context/CitasContext';
import { AuthProvider } from '../context/AuthContext';
import * as servicioService from '../services/servicioService';
import * as citaService from '../services/citaService';

vi.mock('../services/servicioService', () => ({
  listarServicios: vi.fn(),
  crearServicio: vi.fn(),
  actualizarServicio: vi.fn(),
  eliminarServicio: vi.fn(),
}));

vi.mock('../services/citaService', () => ({
  listarCitas: vi.fn(),
  crearCita: vi.fn(),
  cambiarEstadoCita: vi.fn(),
  listarOcupadas: vi.fn(),
}));

const SERVICIOS_MOCK = [
  { id: 1, codigo: 'SV001', nombre: 'Consulta general', categoria: 'Consultas', especie: 'Perro / Gato', duracion: '30 min', precio: 15000 },
  { id: 2, codigo: 'VA001', nombre: 'Vacunación', categoria: 'Vacunas', especie: 'Perro / Gato', duracion: '15 min', precio: 12000 },
  { id: 3, codigo: 'SV002', nombre: 'Consulta de urgencia', categoria: 'Consultas', especie: 'Perro / Gato', duracion: '30 min', precio: 25000 },
];

function Destino() {
  const { pathname } = useLocation();
  return <div data-testid="ruta">{pathname}</div>;
}

function abrir(ruta = '/solicitar-cita') {
  return render(
    <AuthProvider>
      <ServiciosProvider iniciales={SERVICIOS_MOCK}>
        <CitasProvider iniciales={[]}>
          <MemoryRouter initialEntries={[ruta]}>
            <Routes>
              <Route path="/solicitar-cita" element={<SolicitarCita />} />
              <Route path="/solicitar-cita/:codigo" element={<SolicitarCita />} />
              <Route path="/cita/:id" element={<Destino />} />
            </Routes>
          </MemoryRouter>
        </CitasProvider>
      </ServiciosProvider>
    </AuthProvider>
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  servicioService.listarServicios.mockResolvedValue(SERVICIOS_MOCK);
  citaService.listarOcupadas.mockResolvedValue([]);
  citaService.listarCitas.mockResolvedValue([]);
});

describe('Página SolicitarCita', () => {
  it('muestra errores si se envía vacío', async () => {
    abrir();
    await userEvent.click(await screen.findByRole('button', { name: 'Solicitar cita' }));
    expect(screen.getByText('El nombre de la mascota es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('La especie es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('El servicio es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('Selecciona una fecha')).toBeInTheDocument();
  });

  it('preselecciona el servicio cuando viene el código en la URL', async () => {
    abrir('/solicitar-cita/VA001');
    expect(await screen.findByLabelText('Servicio')).toHaveValue('VA001');
  });

  it('ignora un código de servicio que no existe', async () => {
    abrir('/solicitar-cita/NOEXISTE');
    expect(await screen.findByLabelText('Servicio')).toHaveValue('');
  });

  it('rechaza domingos', async () => {
    abrir();
    fireEvent.change(await screen.findByLabelText('Fecha'), { target: { name: 'fecha', value: '2030-03-10' } });
    expect(screen.getByText('No atendemos los domingos.')).toBeInTheDocument();
  });

  it('rechaza fechas pasadas', async () => {
    abrir();
    fireEvent.change(await screen.findByLabelText('Fecha'), { target: { name: 'fecha', value: '2020-01-06' } });
    expect(screen.getByText('La fecha no puede ser anterior a hoy.')).toBeInTheDocument();
  });

  it('flujo completo: envía la cita (con motivo) y navega al comprobante /cita/:id', async () => {
    citaService.crearCita.mockResolvedValue({
      id: 99,
      mascota: 'Rocky',
      especie: 'Perro',
      servicio: 'Consulta general',
      fecha: '2030-03-05',
      hora: '10:00',
      estado: 'Pendiente',
    });

    abrir('/solicitar-cita/SV001');
    await userEvent.type(await screen.findByLabelText('Nombre de la mascota'), 'Rocky');
    await userEvent.selectOptions(screen.getByLabelText('Especie'), 'Perro');
    fireEvent.change(screen.getByLabelText('Fecha'), { target: { name: 'fecha', value: '2030-03-05' } });
    await userEvent.selectOptions(screen.getByLabelText('Hora'), '10:00');
    await userEvent.type(screen.getByLabelText('Motivo de la consulta (opcional)'), 'Control anual');
    await userEvent.click(screen.getByRole('button', { name: 'Solicitar cita' }));

    expect(await screen.findByTestId('ruta')).toHaveTextContent('/cita/99');
    expect(citaService.crearCita).toHaveBeenCalledWith(
      expect.objectContaining({
        mascota_nombre: 'Rocky',
        servicio_codigo: 'SV001',
        fecha: '2030-03-05',
        hora: '10:00',
        motivo: 'Control anual',
      })
    );
  });

  it('el motivo no puede superar los 300 caracteres', async () => {
    abrir('/solicitar-cita/SV001');
    await userEvent.type(await screen.findByLabelText('Nombre de la mascota'), 'Rocky');
    await userEvent.selectOptions(screen.getByLabelText('Especie'), 'Perro');
    fireEvent.change(screen.getByLabelText('Fecha'), { target: { name: 'fecha', value: '2030-03-05' } });
    await userEvent.selectOptions(screen.getByLabelText('Hora'), '10:00');
    fireEvent.change(screen.getByLabelText('Motivo de la consulta (opcional)'), {
      target: { name: 'motivo', value: 'a'.repeat(301) },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Solicitar cita' }));

    expect(screen.getByText('El motivo no puede superar los 300 caracteres')).toBeInTheDocument();
    expect(citaService.crearCita).not.toHaveBeenCalled();
  });

  describe('consulta de urgencia (SV002)', () => {
    it('permite domingo y horas de madrugada, y avisa del recargo', async () => {
      abrir('/solicitar-cita/SV002');
      // 2030-03-10 es domingo
      fireEvent.change(await screen.findByLabelText('Fecha'), { target: { name: 'fecha', value: '2030-03-10' } });

      expect(screen.queryByText('No atendemos los domingos.')).not.toBeInTheDocument();
      await userEvent.selectOptions(screen.getByLabelText('Hora'), '03:00');
      expect(await screen.findByText(/recargo/)).toBeInTheDocument();
    });

    it('un servicio normal sigue rechazando el domingo', async () => {
      abrir('/solicitar-cita/SV001');
      fireEvent.change(await screen.findByLabelText('Fecha'), { target: { name: 'fecha', value: '2030-03-10' } });
      expect(screen.getByText('No atendemos los domingos.')).toBeInTheDocument();
    });

    it('al cambiar a un servicio normal se limpia la hora que ya no es válida', async () => {
      abrir('/solicitar-cita/SV002');
      fireEvent.change(await screen.findByLabelText('Fecha'), { target: { name: 'fecha', value: '2030-03-05' } });
      await userEvent.selectOptions(screen.getByLabelText('Hora'), '03:00');
      expect(screen.getByLabelText('Hora')).toHaveValue('03:00');

      await userEvent.selectOptions(screen.getByLabelText('Servicio'), 'SV001');
      expect(screen.getByLabelText('Hora')).toHaveValue('');
    });
  });
});