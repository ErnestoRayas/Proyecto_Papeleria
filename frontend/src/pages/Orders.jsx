import { useState } from 'react';
import { useShop } from '../store/ShopContext';
import { money } from '../utils/format';
import { useRemote } from '../hooks/useRemote';
import RemoteState from '../components/ui/RemoteState';
import Pagination from '../components/ui/Pagination';
import Icon from '../components/ui/Icon';

export default function Orders() {
  const { user, setAuthView } = useShop();
  if (!user)
    return (
      <section className="empty-state large">
        <Icon name="user" size={48} />
        <h1>Tus pedidos, en un solo lugar</h1>
        <p>Inicia sesión para consultar tus pedidos.</p>
        <button className="button primary" onClick={() => setAuthView('login')}>
          Iniciar sesión
        </button>
      </section>
    );
  return <OrderList admin={user.tipo === 'admin'} />;
}

const PAGE_SIZE = 10;

function OrderList({ admin }) {
  const [page, setPage] = useState(1);
  const { data, error, loading, load } = useRemote(
    `/orders?page=${page}&pageSize=${PAGE_SIZE}`,
    null
  );
  const orders = data?.data ?? [];
  return (
    <section>
      <div className="section-heading">
        <div>
          <span className="eyebrow">{admin ? 'Administración' : 'Tu historial'}</span>
          <h1>{admin ? 'Pedidos y ventas' : 'Mis pedidos'}</h1>
        </div>
        <button className="button secondary" onClick={load} disabled={loading}>
          Actualizar
        </button>
      </div>
      <RemoteState error={error} loading={loading} retry={load} />
      {!error &&
        !loading &&
        (!orders.length ? (
          <div className="empty-state panel">
            <Icon name="bag" size={40} />
            <h2>Aún no hay pedidos</h2>
            <p>Los pedidos confirmados aparecerán aquí.</p>
          </div>
        ) : (
          <div className="order-list">
            {orders.map(order => (
              <article className="panel order-card" key={order.id}>
                <div className="order-heading">
                  <div>
                    <h2>Pedido #{order.id.slice(0, 8).toUpperCase()}</h2>
                    <p className="muted">{new Date(order.createdAt).toLocaleString('es-MX')}</p>
                  </div>
                  <span className="status-pill">Registrado · pago en tienda</span>
                </div>
                {admin && (
                  <p>
                    <strong>{order.customerName}</strong> · {order.customerEmail}
                  </p>
                )}
                <div className="order-items">
                  {order.items.map(item => (
                    <div key={item.id}>
                      <span>
                        {item.name} <small>× {item.quantity}</small>
                      </span>
                      <span>{money(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <div className="summary-row summary-total">
                  <span>Total del pedido</span>
                  <strong>{money(order.total)}</strong>
                </div>
              </article>
            ))}
          </div>
        ))}
      {!error && data && (
        <Pagination
          label="Páginas de pedidos"
          page={data.meta.page}
          pages={data.meta.pages}
          total={data.meta.total}
          disabled={loading}
          onChange={next => {
            setPage(next);
            window.scrollTo({ top: 0, behavior: 'instant' });
          }}
        />
      )}
    </section>
  );
}
