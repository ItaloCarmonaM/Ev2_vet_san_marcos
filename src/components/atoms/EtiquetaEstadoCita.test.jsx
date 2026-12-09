import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import EtiquetaEstadoCita from './EtiquetaEstadoCita';

describe('EtiquetaEstadoCita', () => {
  it('Propuesta tiene un color propio, distinto al resto de los estados', () => {
    const clases = {};
    for (const estado of ['Pendiente', 'Confirmada', 'Propuesta', 'Completada', 'Cancelada']) {
      const { unmount } = render(<EtiquetaEstadoCita estado={estado} />);
      clases[estado] = screen.getByText(estado).className;
      unmount();
    }
    expect(clases.Propuesta).toContain('bg-primary');
    const distintas = new Set(Object.values(clases));
    expect(distintas.size).toBe(5);
  });
});
