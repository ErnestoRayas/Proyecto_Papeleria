import { useState } from 'react';
import { useShop } from '../../store/ShopContext';
import { money, normalize } from '../../utils/format';
import { api } from '../../services/api';
import Modal from '../../components/ui/Modal';
import Icon from '../../components/ui/Icon';
import ProductEditor from './ProductEditor';

export default function Inventory() {
  const { products, refresh, notify } = useShop();
  const [query, setQuery] = useState(''),
    [editor, setEditor] = useState(null),
    [remove, setRemove] = useState(null),
    [busy, setBusy] = useState(false),
    [deleteError, setDeleteError] = useState('');
  const filtered = products.filter(p =>
    normalize(`${p.name} ${p.category}`).includes(normalize(query))
  );
  const deleteProduct = async () => {
    setBusy(true);
    setDeleteError('');
    try {
      await api(`/products/${remove.id}`, { method: 'DELETE' });
      await refresh();
      setRemove(null);
      notify('Producto retirado del catálogo.');
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section>
      <div className="section-heading">
        <div>
          <span className="eyebrow">Administración</span>
          <h1>Inventario</h1>
        </div>
        <button className="button primary" onClick={() => setEditor({ product: null })}>
          <Icon name="plus" /> Nuevo producto
        </button>
      </div>
      <div className="metrics">
        <div className="metric panel">
          <span>Productos en catálogo</span>
          <strong>{products.length}</strong>
        </div>
        <div className="metric panel">
          <span>Unidades disponibles</span>
          <strong>{products.reduce((sum, p) => sum + p.stock, 0)}</strong>
        </div>
        <div className="metric panel">
          <span>Valor del inventario</span>
          <strong>{money(products.reduce((sum, p) => sum + p.price * p.stock, 0))}</strong>
        </div>
      </div>
      <div className="panel inventory-panel">
        <div className="search-field">
          <Icon name="search" />
          <input
            type="search"
            aria-label="Buscar en el inventario"
            placeholder="Buscar por nombre o categoría"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div className="table-scroll">
          <table>
            <caption className="sr-only">Productos y existencias</caption>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Existencias</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(product => (
                <tr key={product.id}>
                  <td>
                    <strong>{product.name}</strong>
                  </td>
                  <td>{product.category}</td>
                  <td>{money(product.price)}</td>
                  <td>
                    <span className={`status-pill ${product.stock <= 5 ? 'warning' : ''}`}>
                      {product.stock} unidades
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="text-button"
                        onClick={() => setEditor({ product })}
                        aria-label={`Editar ${product.name}`}
                      >
                        Editar
                      </button>
                      <button
                        className="icon-button danger-text"
                        onClick={() => {
                          setRemove(product);
                          setDeleteError('');
                        }}
                        aria-label={`Retirar ${product.name}`}
                      >
                        <Icon name="trash" size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan="5">No se encontraron productos.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {editor && <ProductEditor product={editor.product} onClose={() => setEditor(null)} />}
      {remove && (
        <Modal
          title="Retirar producto"
          onClose={() => {
            if (!busy) setRemove(null);
          }}
        >
          <p>
            ¿Retirar <strong>{remove.name}</strong> del catálogo? Los pedidos anteriores conservarán
            su información.
          </p>
          {deleteError && (
            <p role="alert" className="form-error">
              {deleteError}
            </p>
          )}
          <div className="modal-actions">
            <button className="button secondary" disabled={busy} onClick={() => setRemove(null)}>
              Cancelar
            </button>
            <button className="button danger" disabled={busy} onClick={deleteProduct}>
              {busy ? 'Retirando…' : 'Retirar producto'}
            </button>
          </div>
        </Modal>
      )}
    </section>
  );
}
