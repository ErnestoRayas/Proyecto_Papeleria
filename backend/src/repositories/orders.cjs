function createOrderRepository(db) {
  // Customers only ever see their own orders; administrators see every order.
  const scope = user =>
    user.role === 'admin'
      ? { where: '', params: [] }
      : { where: 'WHERE user_id = ?', params: [user.id] };
  return {
    list(user, limit, offset) {
      const { where, params } = scope(user);
      return db
        .prepare(`SELECT * FROM orders ${where} ORDER BY created_at DESC, id LIMIT ? OFFSET ?`)
        .all(...params, limit, offset);
    },
    // Totals are aggregated in SQL so the panel never downloads the whole history.
    summary(user) {
      const { where, params } = scope(user);
      return db
        .prepare(
          `SELECT COUNT(*) AS orders, COALESCE(SUM(total_cents), 0) AS total_cents FROM orders ${where}`
        )
        .get(...params);
    },
    find: id => db.prepare('SELECT * FROM orders WHERE id = ?').get(id),
    findByRequest: (userId, key) =>
      db.prepare('SELECT * FROM orders WHERE user_id = ? AND request_key = ?').get(userId, key),
    items: id =>
      db
        .prepare(
          'SELECT product_id AS id, name, quantity, price_cents FROM order_items WHERE order_id = ?'
        )
        .all(id),
    // One query for every listed order instead of one query per order.
    itemsFor: ids =>
      ids.length
        ? db
            .prepare(
              `SELECT order_id, product_id AS id, name, quantity, price_cents FROM order_items WHERE order_id IN (SELECT value FROM json_each(?))`
            )
            .all(JSON.stringify(ids))
        : [],
    insert: values =>
      db
        .prepare(
          'INSERT INTO orders (id, user_id, request_key, customer_name, customer_email, phone, total_cents, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        )
        .run(...values),
    insertItem: (orderId, product) =>
      db
        .prepare(
          'INSERT INTO order_items (order_id, product_id, name, quantity, price_cents) VALUES (?, ?, ?, ?, ?)'
        )
        .run(orderId, product.id, product.name, product.quantity, product.price_cents)
  };
}
module.exports = { createOrderRepository };
