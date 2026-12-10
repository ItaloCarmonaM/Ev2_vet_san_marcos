import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FormularioVacuna from './FormularioVacuna';

const cambiarFecha = (etiqueta, name, value) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { name, value } });

describe('FormularioVacuna', () => {
  it('exige el nombre y la fecha de aplicación', async () => {
    const onGuardar = vi.fn();
    render(<FormularioVacuna onGuardar={onGuardar} />);

    await userEvent.click(screen.getByRole('button', { name: 'Registrar vacuna' }));

    expect(screen.getByText('El nombre de la vacuna es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('La fecha de aplicación es obligatorio')).toBeInTheDocument();
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it('rechaza una próxima dosis que no es posterior a la aplicación', async () => {
    const onGuardar = vi.fn();
    render(<FormularioVacuna onGuardar={onGuardar} />);

    await userEvent.type(screen.getByLabelText('Vacuna'), 'Antirrábica');
    cambiarFecha('Fecha de aplicación', 'fecha_aplicacion', '2020-05-01');
    cambiarFecha('Próxima dosis (opcional)', 'proxima_dosis', '2020-05-01');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar vacuna' }));

    expect(
      screen.getByText('La próxima dosis debe ser posterior a la fecha de aplicación')
    ).toBeInTheDocument();
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it('rechaza una fecha de aplicación futura', async () => {
    render(<FormularioVacuna onGuardar={vi.fn()} />);

    await userEvent.type(screen.getByLabelText('Vacuna'), 'Antirrábica');
    cambiarFecha('Fecha de aplicación', 'fecha_aplicacion', '2999-01-01');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar vacuna' }));

    expect(screen.getByText('La fecha de aplicación no puede ser futura')).toBeInTheDocument();
  });

  it('con datos válidos llama a onGuardar y limpia el formulario', async () => {
    const onGuardar = vi.fn().mockResolvedValue(true);
    render(<FormularioVacuna onGuardar={onGuardar} />);

    await userEvent.type(screen.getByLabelText('Vacuna'), 'Triple felina');
    cambiarFecha('Fecha de aplicación', 'fecha_aplicacion', '2020-05-01');
    cambiarFecha('Próxima dosis (opcional)', 'proxima_dosis', '2021-05-01');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar vacuna' }));

    expect(onGuardar).toHaveBeenCalledWith({
      nombre: 'Triple felina',
      fecha_aplicacion: '2020-05-01',
      proxima_dosis: '2021-05-01',
    });
    expect(screen.getByLabelText('Vacuna')).toHaveValue('');
  });

  it('al editar parte con los datos de la vacuna', () => {
    const vacuna = { id: 1, nombre: 'Séxtuple canina', fecha_aplicacion: '2020-05-01', proxima_dosis: null };
    render(<FormularioVacuna vacuna={vacuna} onGuardar={vi.fn()} />);

    expect(screen.getByLabelText('Vacuna')).toHaveValue('Séxtuple canina');
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeInTheDocument();
  });
});