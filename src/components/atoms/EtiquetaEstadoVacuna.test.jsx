import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import EtiquetaEstadoVacuna from './EtiquetaEstadoVacuna';

describe('EtiquetaEstadoVacuna', () => {
  it('usa un color por estado y Reemplazada es gris', () => {
    const clase = (estado) => {
      const { unmount } = render(<EtiquetaEstadoVacuna estado={estado} />);
      const c = screen.getByText(estado).className;
      unmount();
      return c;
    };
    expect(clase('Al día')).toContain('bg-success');
    expect(clase('Próxima a vencer')).toContain('bg-warning');
    expect(clase('Vencida')).toContain('bg-danger');
    expect(clase('Reemplazada')).toContain('bg-secondary');
  });
});