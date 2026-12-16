// Sections of the single-page shop, addressed by URL hash (#cart, #orders…).
export const labels = {
  catalog: 'Catálogo',
  favorites: 'Favoritos',
  cart: 'Carrito',
  orders: 'Pedidos',
  cards: 'Tarjetas',
  contact: 'Contacto',
  inventory: 'Inventario',
  dashboard: 'Panel',
  users: 'Usuarios'
};
export const adminSections = ['inventory', 'dashboard', 'users'];
export const initialSection = () =>
  Object.hasOwn(labels, window.location.hash.slice(1)) ? window.location.hash.slice(1) : 'catalog';
