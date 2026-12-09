import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Blog from './Blog';
import DetalleBlog from './DetalleBlog';
import Nosotros from './Nosotros';
import { renderEnRuta } from '../testUtils/renderEnRuta';
import { ENTRADAS_BLOG } from '../data/blog';

describe('Blog', () => {
  it('lista las 2 entradas', () => {
    renderEnRuta(<Blog />, { ruta: '/blog', path: '/blog' });
    expect(ENTRADAS_BLOG).toHaveLength(2);
    for (const e of ENTRADAS_BLOG) {
      expect(screen.getByText(e.titulo)).toBeInTheDocument();
    }
    expect(screen.getAllByRole('button', { name: 'Leer más' })).toHaveLength(2);
  });

  it('Leer más abre el detalle de la entrada', async () => {
    renderEnRuta(<Blog />, { ruta: '/blog', path: '/blog' });
    await userEvent.click(screen.getAllByRole('button', { name: 'Leer más' })[0]);
    expect(await screen.findByTestId('ruta')).toHaveTextContent(`/blog/${ENTRADAS_BLOG[0].slug}`);
  });

  it('el detalle muestra el título y el contenido de la entrada', () => {
    const entrada = ENTRADAS_BLOG[1];
    renderEnRuta(<DetalleBlog />, { ruta: `/blog/${entrada.slug}`, path: '/blog/:slug' });
    expect(screen.getByRole('heading', { name: entrada.titulo })).toBeInTheDocument();
    expect(screen.getByText(entrada.contenido[0])).toBeInTheDocument();
  });

  it('una entrada que no existe muestra un aviso y vuelve al blog', async () => {
    renderEnRuta(<DetalleBlog />, { ruta: '/blog/no-existe', path: '/blog/:slug' });
    expect(screen.getByText('Entrada no encontrada')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Volver al blog' }));
    expect(await screen.findByTestId('ruta')).toHaveTextContent('/blog');
  });
});

describe('Nosotros', () => {
  it('muestra la historia y los datos de la clínica', () => {
    renderEnRuta(<Nosotros />, { ruta: '/nosotros', path: '/nosotros' });
    expect(screen.getByRole('heading', { name: 'Nuestra historia' })).toBeInTheDocument();
    expect(screen.getAllByText(/Av\. San Marcos 1234, Rancagua/).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Agendar una cita' })).toBeInTheDocument();
  });
});
