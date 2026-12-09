import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Contacto from './Contacto';
import { renderEnRuta } from '../testUtils/renderEnRuta';

const abrir = () => renderEnRuta(<Contacto />, { ruta: '/contacto', path: '/contacto' });

describe('Página Contacto', () => {
  it('muestra errores si se envía vacío', async () => {
    abrir();
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
    expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('El correo es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('El asunto es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('El mensaje es obligatorio')).toBeInTheDocument();
  });

  it('valida el formato del correo', async () => {
    abrir();
    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana');
    await userEvent.type(screen.getByLabelText('Correo'), 'no-es-un-correo');
    await userEvent.type(screen.getByLabelText('Asunto'), 'Consulta');
    await userEvent.type(screen.getByLabelText('Mensaje'), 'Hola');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));
    expect(screen.getByText('Ingresa un correo válido')).toBeInTheDocument();
    expect(screen.queryByText(/enviado correctamente/)).not.toBeInTheDocument();
  });

  it('con datos válidos muestra el mensaje de confirmación y limpia el formulario', async () => {
    abrir();
    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana');
    await userEvent.type(screen.getByLabelText('Correo'), 'ana@correo.cl');
    await userEvent.type(screen.getByLabelText('Asunto'), 'Horarios');
    await userEvent.type(screen.getByLabelText('Mensaje'), '¿Atienden los feriados?');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }));

    expect(await screen.findByText(/Gracias, Ana/)).toBeInTheDocument();
    expect(screen.getByLabelText('Nombre')).toHaveValue('');
    expect(screen.getByLabelText('Mensaje')).toHaveValue('');
  });
});
