const { randomUUID } = require('node:crypto');
const { ApiError, fail } = require('../utils/errors.cjs');
const { text, validEmail, pageNumber } = require('../utils/validation.cjs');

function createOrderService({ orders, products, transact }) {
  const line = i => ({ id: i.id, name: i.name, quantity: i.quantity, price: i.price_cents / 100 });
  const view = (row, items = orders.items(row.id)) => ({
    id: row.id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    total: row.total_cents / 100,
    createdAt: row.created_at,
    items: items.map(line)
  });
  // A reused requestKey must describe the same purchase; otherwise the client gets a clear conflict.
  const samePurchase = (row, items, customer) => {
    const stored = orders.items(row.id);
    if (
      row.customer_name !== customer.customerName ||
      row.customer_email !== customer.customerEmail ||
      row.phone !== customer.phone ||
      stored.length !== items.length
    )
      return false;
    const byId = new Map(stored.map(i => [i.id, i]));
    return items.every(item => {
      const match = byId.get(item.id);
      return match && match.quantity === item.quantity && match.price_cents / 100 === item.price;
    });
  };
  return {
    list(user, query = {}) {
      const page = pageNumber(query.page, 1, 100000),
        pageSize = pageNumber(query.pageSize, 10, 50);
      fail(!page || !pageSize, 'Página o tamaño de página inválidos (pageSize de 1 a 50).');
      const rows = orders.list(user, pageSize, (page - 1) * pageSize),
        grouped = new Map(rows.map(row => [row.id, []]));
      for (const item of orders.itemsFor(rows.map(row => row.id)))
        grouped.get(item.order_id).push(item);
      const total = orders.summary(user).orders;
      return {
        data: rows.map(row => view(row, grouped.get(row.id))),
        meta: { page, pageSize, total, pages: Math.max(1, Math.ceil(total / pageSize)) }
      };
    },
    summary(user) {
      const totals = orders.summary(user);
      return { orders: totals.orders, total: totals.total_cents / 100 };
    },
    create(user, body) {
      const { items, requestKey } = body;
      const customerName = text(body.customerName),
        customerEmail = text(body.customerEmail, 254),
        phone = text(body.phone, 30);
      fail(!customerName || !validEmail(customerEmail), 'Completa tu nombre y un correo válido.');
      fail(
        typeof requestKey !== 'string' || !/^[a-zA-Z0-9-]{16,80}$/.test(requestKey),
        'Identificador de pedido inválido.'
      );
      fail(
        !Array.isArray(items) || !items.length || items.length > 100,
        'El carrito debe contener de 1 a 100 productos.'
      );
      const ids = new Set();
      for (const item of items) {
        fail(
          !item ||
            typeof item.id !== 'string' ||
            !Number.isInteger(item.quantity) ||
            item.quantity < 1 ||
            item.quantity > 999 ||
            ids.has(item.id),
          'El carrito contiene productos o cantidades inválidos.'
        );
        ids.add(item.id);
      }
      return transact(() => {
        const existing = orders.findByRequest(user.id, requestKey);
        if (existing) {
          if (!samePurchase(existing, items, { customerName, customerEmail, phone })) {
            throw new ApiError(
              409,
              'Este identificador ya se usó para un pedido diferente. Revisa el carrito y confirma de nuevo.',
              { code: 'IDEMPOTENCY_KEY_REUSED' }
            );
          }
          return { order: view(existing), created: false };
        }
        const lines = items.map(item => {
          const product = products.find(item.id);
          fail(!product, 'Un producto ya no está disponible.', 409);
          fail(
            product.stock < item.quantity,
            `Solo quedan ${product.stock} unidades de ${product.name}.`,
            409
          );
          fail(
            item.price !== product.price_cents / 100,
            `El precio de ${product.name} cambió. Revisa el carrito y confirma de nuevo.`,
            409
          );
          return { ...product, quantity: item.quantity };
        });
        const id = randomUUID(),
          total = lines.reduce((sum, p) => sum + p.price_cents * p.quantity, 0);
        orders.insert([
          id,
          user.id,
          requestKey,
          customerName,
          customerEmail,
          phone,
          total,
          new Date().toISOString()
        ]);
        for (const p of lines) {
          products.deductStock(p.id, p.quantity);
          orders.insertItem(id, p);
        }
        return { order: view(orders.find(id)), created: true };
      });
    }
  };
}
module.exports = { createOrderService };
