import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminReportes from './AdminReportes';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as panelService from '../services/panelService';

vi.mock('../services/panelService', () => ({
  obtenerResumenPanel: vi.fn(),
  obtenerItemsCriticos: vi.fn(),
  obtenerReporteAtenciones: vi.fn(),
  obtenerReportePacientesNuevos: vi.fn(),
  obtenerReporteCitas: vi.fn(),
}));

const ATENCIONES_MOCK = {
  periodo: { desde: '2026-11-09', hasta: '2026-12-08', agrupar: 'dia' },
  total: 9,
  mascotas_atendidas: 7,
  por_registrador: [{ id: 2, nombre: 'Valentina Muñoz', total: 6 }],
};

const PACIENTES_MOCK = {
  periodo: { desde: '2026-11-09', hasta: '2026-12-08', agrupar: 'dia' },
  total: 3,
  por_especie: [{ especie: 'Perro', total: 2 }],
};

const CITAS_ADMIN_MOCK = {
  periodo: { desde: '2026-11-09', hasta: '2026-12-08', agrupar: 'dia' },
  total: 25,
  por_estado: { Pendiente: 5, Confirmada: 8, Propuesta: 1, Completada: 9, Cancelada: 2 },
  por_servicio: [{ codigo: 'SV001', nombre: 'Consulta general', total: 10, ingresos: 90000 }],
  ingresos_completadas: 135000,
};

function abrir() {
  return renderEnRuta(<AdminReportes />, {
    ruta: '/admin/reportes',
    path: '/admin/reportes',
    servicios: [],
    citas: [],
  });
}

describe('Página AdminReportes', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    panelService.obtenerReporteAtenciones.mockResolvedValue(ATENCIONES_MOCK);
    panelService.obtenerReportePacientesNuevos.mockResolvedValue(PACIENTES_MOCK);
    panelService.obtenerReporteCitas.mockResolvedValue(CITAS_ADMIN_MOCK);
  });

  it('muestra totales, ingresos de admin y tablas desglosadas', async () => {
    abrir();

    expect(await screen.findByText(/Período consultado:/)).toBeInTheDocument();
    expect(screen.getByText('$135.000')).toBeInTheDocument();
    expect(screen.getByText('Consulta general')).toBeInTheDocument();
    expect(screen.getByText('Valentina Muñoz')).toBeInTheDocument();
    expect(screen.getByText('Perro')).toBeInTheDocument();
  });

  it('oculta los montos de ingresos cuando el backend no los incluye (recepcionista)', async () => {
    panelService.obtenerReporteCitas.mockResolvedValue({
      ...CITAS_ADMIN_MOCK,
      ingresos_completadas: undefined,
      por_servicio: [{ codigo: 'SV001', nombre: 'Consulta general', total: 10 }],
    });
    abrir();

    await screen.findByText('Consulta general');
    expect(screen.queryByText('Ingresos (completadas)')).not.toBeInTheDocument();
  });

  it('vuelve a consultar la API al cambiar agrupación y aplicar filtros', async () => {
    abrir();
    await screen.findByText('Consulta general');

    await userEvent.selectOptions(screen.getByLabelText('Agrupar por'), 'mes');
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect(panelService.obtenerReporteCitas).toHaveBeenLastCalledWith({ agrupar: 'mes' });
  });
});