import { useShop } from '../../store/ShopContext';
import { money } from '../../utils/format';
import { useRemote } from '../../hooks/useRemote';
import RemoteState from '../../components/ui/RemoteState';
import Icon from '../../components/ui/Icon';

export default function Dashboard({ navigate }) {
  const { products } = useShop();
  // Totals come aggregated from the server; the panel never downloads the order history.
  const { data: summary, error, loading, load } = useRemote('/orders/summary', null);
  const lowStock = products.filter(p => p.stock <= 5);
  return (
    <section>
      <div className="section-heading">
        <div>
          <span className="eyebrow">Una vista de tu negocio</span>
          <h1>Panel de administración</h1>
        </div>
        <button className="button secondary" onClick={load} disabled={loading}>
          Actualizar pedidos
        </button>
      </div>
      <RemoteState error={error} loading={loading} retry={load} />
      {!error && !loading && summary && (
        <div className="metrics">
          <div className="metric panel">
            <span>Importe de pedidos registrados</span>
            <strong>{money(summary.total)}</strong>
            <small>Pago pendiente en tienda</small>
          </div>
          <div className="metric panel">
            <span>Pedidos registrados</span>
            <strong>{summary.orders}</strong>
            <small>Historial completo</small>
          </div>
          <div className="metric panel">
            <span>Productos con pocas existencias</span>
            <strong>{lowStock.length}</strong>
            <small>5 unidades o menos</small>
          </div>
        </div>
      )}
      <div className="admin-grid">
        <div className="panel">
          <h2>Atención al inventario</h2>
          {lowStock.length ? (
            lowStock.map(p => (
              <div className="summary-row" key={p.id}>
                <span>{p.name}</span>
                <span className="status-pill warning">{p.stock} disponibles</span>
              </div>
            ))
          ) : (
            <p className="muted">Todos los productos tienen existencias suficientes.</p>
          )}
          <button className="button secondary" onClick={() => navigate('inventory')}>
            Gestionar inventario <Icon name="arrow" size={18} />
          </button>
        </div>
        <div className="panel">
          <h2>Operación de la tienda</h2>
          <p className="muted">
            Los pedidos se registran para recoger y pagar en tienda. El importe registrado
            representa pedidos, no cobros realizados.
          </p>
          <button className="button primary" onClick={() => navigate('orders')}>
            Consultar pedidos <Icon name="arrow" size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
