import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FormularioAtencion from './FormularioAtencion';

const ATENCION = {
  id: 1,
  fecha: '2020-03-10',
  motivo: 'Rascado de orejas',
  diagnostico: 'Otitis leve',
  tratamiento: 'Limpieza ótica diaria',
  medicamentos: 'Gotas cada 12 hrs',
  proximo_control: '2020-03-24',
};

describe('FormularioAtencion', () => {
  it('exige motivo y diagnóstico y no llama a onGuardar', async () => {
    const onGuardar = vi.fn();
    render(<FormularioAtencion onGuardar={onGuardar} />);

    await userEvent.click(screen.getByRole('button', { name: 'Registrar atención' }));

    expect(screen.getByText('El motivo es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('El diagnóstico es obligatorio')).toBeInTheDocument();
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it('rechaza un próximo control anterior a la atención', async () => {
    const onGuardar = vi.fn();
    render(<FormularioAtencion onGuardar={onGuardar} />);

    await userEvent.type(screen.getByLabelText('Motivo de la consulta'), 'Chequeo');
    await userEvent.type(screen.getByLabelText('Diagnóstico'), 'Sano');
    fireEvent.change(screen.getByLabelText('Fecha de la atención (opcional)'), {
      target: { name: 'fecha', value: '2020-01-10' },
    });
    fireEvent.change(screen.getByLabelText('Próximo control (opcional)'), {
      target: { name: 'proximo_control', value: '2020-01-01' },
    });
    await userEvent.click(screen.getByRole('button', { name: 'Registrar atención' }));

    expect(screen.getByText('El próximo control no puede ser anterior a la atención')).toBeInTheDocument();
    expect(onGuardar).not.toHaveBeenCalled();
  });

  it('al crear envía los datos y limpia el formulario si se guardó', async () => {
    const onGuardar = vi.fn().mockResolvedValue(true);
    render(<FormularioAtencion onGuardar={onGuardar} />);

    await userEvent.type(screen.getByLabelText('Motivo de la consulta'), 'Vómitos');
    await userEvent.type(screen.getByLabelText('Diagnóstico'), 'Gastritis');
    await userEvent.type(screen.getByLabelText('Tratamiento (opcional)'), 'Dieta blanda');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar atención' }));

    expect(onGuardar).toHaveBeenCalledWith(
      expect.objectContaining({ motivo: 'Vómitos', diagnostico: 'Gastritis', tratamiento: 'Dieta blanda' })
    );
    expect(screen.getByLabelText('Motivo de la consulta')).toHaveValue('');
  });

  it('al editar parte con los datos de la atención y ofrece Guardar cambios', async () => {
    const onGuardar = vi.fn().mockResolvedValue(true);
    render(<FormularioAtencion atencion={ATENCION} onGuardar={onGuardar} onCancelar={() => {}} />);

    expect(screen.getByLabelText('Motivo de la consulta')).toHaveValue('Rascado de orejas');
    expect(screen.getByLabelText('Tratamiento (opcional)')).toHaveValue('Limpieza ótica diaria');
    expect(screen.getByLabelText('Próximo control (opcional)')).toHaveValue('2020-03-24');
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(onGuardar).toHaveBeenCalledWith(expect.objectContaining({ motivo: 'Rascado de orejas' }));
  });
});