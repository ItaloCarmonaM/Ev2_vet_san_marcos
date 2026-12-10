import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AdminPanel from './AdminPanel';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import * as panelService from '../services/panelService';

vi.mock('../services/panelService', () => ({
  obtenerResumenPanel: vi.fn(),
  obtenerItemsCriticos: vi.fn(),
  obtenerReporteAtenciones: vi.fn(),
  obtenerReportePacientesNuevos: vi.fn(),
  obtenerReporteCitas: vi.fn(),
}));

const RESUMEN_MOCK = {
  generado_el: { fecha: '2026-12-08', hora: '10:15' },
  citas: { hoy: 4, proximos_7_dias: 18, pendientes_por_confirmar: 5, propuestas_sin_respuesta: 1 },
  disponibilidad: { dias_en_riesgo_proximos_7_dias: 2 },
  pacientes: { mascotas_activas: 12, nuevos_ultimos_30_dias: 3, atenciones_ultimos_30_dias: 9 },
  catalogo: { servicios: 31, categorias: 6 },
  usuarios: { activos_por_rol: { administrador: 1, recepcionista: 1, dueno_mascota: 8 }, inactivos: 0 },
};

const CRITICOS_MOCK = {
  criterios: { descripcion: 'Un día es Crítica con 20 % o menos de bloques libres.' },
  disponibilidad: [
    { fecha: '2026-12-09', dia: 'miércoles', total: 20, ocupados: 20, libres: 0, porcentaje_ocupacion: 100, nivel: 'Sin disponibilidad' },
  ],
  pendientes_por_confirmar: [
    { id: 12, fecha: '2026-12-09', hora: '10:00:00', estado: 'Pendiente', mascota: 'Rocky', servicio: 'Consulta general' },
  ],
  propuestas_sin_respuesta: [
    { id: 15, fecha: '2026-12-10', hora: '09:00:00', estado: 'Propuesta', mascota: 'Misu', servicio: 'Vacuna triple felina', propuesta: { fecha: '2026-12-12', hora: '11:30:00' } },
  ],
};

function abrir() {
  return renderEnRuta(<AdminPanel />, {
    ruta: '/admin/panel',
    path: '/admin/panel',
    servicios: [],
    citas: [],
  });
}

describe('Página AdminPanel', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('muestra KPIs del resumen e ítems críticos desde la API', async () => {
    panelService.obtenerResumenPanel.mockResolvedValue(RESUMEN_MOCK);
    panelService.obtenerItemsCriticos.mockResolvedValue(CRITICOS_MOCK);
    abrir();

    expect(await screen.findByText(/Actualizado el 2026-12-08 a las 10:15/)).toBeInTheDocument();
    expect(screen.getByText('Citas hoy')).toBeInTheDocument();
    expect(screen.getByText('Sin disponibilidad')).toBeInTheDocument();
    expect(screen.getByText('Rocky')).toBeInTheDocument();
    expect(screen.getByText('Misu')).toBeInTheDocument();
  });

  it('permite cambiar la ventana de días de ítems críticos', async () => {
    panelService.obtenerResumenPanel.mockResolvedValue(RESUMEN_MOCK);
    panelService.obtenerItemsCriticos.mockResolvedValue(CRITICOS_MOCK);
    abrir();

    await screen.findByText('Rocky');
    await userEvent.click(screen.getByRole('button', { name: '30 días' }));
    expect(panelService.obtenerItemsCriticos).toHaveBeenLastCalledWith(30);
  });

  it('muestra alerta si falla la carga del panel', async () => {
    panelService.obtenerResumenPanel.mockRejectedValue({
      response: { status: 500, data: { mensaje: 'Error al cargar indicadores.', detalles: [] } },
    });
    panelService.obtenerItemsCriticos.mockResolvedValue(CRITICOS_MOCK);
    abrir();

    expect(await screen.findByText('Error al cargar indicadores.')).toBeInTheDocument();
  });
});