import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../src/App';
import products from '../../shared/data/products.json';

const order = number => ({
  id: `${String(number).padStart(8, '0')}-aaaa-bbbb-cccc-000000000000`,
  customerName: 'Cliente',
  customerEmail: 'cliente@example.com',
  total: 95,
  createdAt: '2026-12-01T10:00:00.000Z',
  items: [{ id: 'colores', name: 'Colores', quantity: 1, price: 95 }]
});

function mockApi(user, routes) {
  const fetch = vi.fn(async url => {
    const path = url.replace(/^\/api/, '');
    const data = path === '/products' ? products : path === '/auth/me' ? { user } : routes(path);
    return { ok: true, status: 200, json: async () => data };
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

const customer = { id: 'u1', username: 'Ernesto', email: 'e@example.com', tipo: 'comprador' };
const admin = { ...customer, tipo: 'admin' };

test('el historial pide una página a la vez y permite avanzar', async () => {
  window.location.hash = '#orders';
  const fetch = mockApi(customer, path => {
    const page = Number(new URL(path, 'http://x').searchParams.get('page'));
    return {
      data: page === 1 ? Array.from({ length: 10 }, (_, i) => order(i + 1)) : [order(11)],
      meta: { page, pageSize: 10, total: 11, pages: 2 }
    };
  });
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Pedido #00000001' })).toBeInTheDocument();
  expect(screen.getAllByRole('article')).toHaveLength(10);
  expect(screen.getByText('Página 1 de 2 · 11 en total')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Anteriores' })).toBeDisabled();

  fireEvent.click(screen.getByRole('button', { name: 'Siguientes' }));
  expect(await screen.findByRole('heading', { name: 'Pedido #00000011' })).toBeInTheDocument();
  expect(screen.getAllByRole('article')).toHaveLength(1);
  expect(screen.getByRole('button', { name: 'Siguientes' })).toBeDisabled();
  expect(fetch.mock.calls.map(([url]) => url)).toContain('/api/orders?page=2&pageSize=10');
});

test('un historial de una sola página no muestra controles de paginación', async () => {
  window.location.hash = '#orders';
  mockApi(customer, () => ({
    data: [order(1)],
    meta: { page: 1, pageSize: 10, total: 1, pages: 1 }
  }));
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Pedido #00000001' })).toBeInTheDocument();
  expect(screen.queryByRole('navigation', { name: 'Páginas de pedidos' })).not.toBeInTheDocument();
});

test('el panel muestra los totales del servidor sin descargar el historial', async () => {
  window.location.hash = '#dashboard';
  const fetch = mockApi(admin, () => ({ orders: 104, total: 12345.5 }));
  render(<App />);
  expect(await screen.findByText('104')).toBeInTheDocument();
  expect(screen.getByText('$12,345.50')).toBeInTheDocument();
  await waitFor(() =>
    expect(fetch.mock.calls.map(([url]) => url)).toContain('/api/orders/summary')
  );
  expect(fetch.mock.calls.some(([url]) => /\/orders(\?|$)/.test(url))).toBe(false);
});
