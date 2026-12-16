import { useState } from 'react';
import { useShop } from '../../store/ShopContext';
import { api } from '../../services/api';
import Modal from '../../components/ui/Modal';

export default function ProductEditor({ product, onClose }) {
  const { refresh, notify } = useShop();
  const [snapshot, setSnapshot] = useState(product);
  const [conflict, setConflict] = useState(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const save = async event => {
    event.preventDefault();
    if (busy || conflict) return;
    setError('');
    setBusy(true);
    const values = Object.fromEntries(new FormData(event.currentTarget));
    values.price = Number(values.price);
    values.stock = Number(values.stock);
    if (snapshot) values.version = snapshot.version;
    try {
      await api(product ? `/products/${product.id}` : '/products', {
        method: product ? 'PUT' : 'POST',
        body: values
      });
      await refresh();
      notify('Producto guardado.');
      onClose();
    } catch (err) {
      setError(err.message);
      if (err.code === 'PRODUCT_VERSION_CONFLICT') setConflict(err.currentProduct);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      title={product ? 'Editar producto' : 'Nuevo producto'}
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <form className="stack-form" onSubmit={save} key={snapshot?.version || 'new'}>
        <label>
          Nombre
          <input name="name" required maxLength={100} defaultValue={snapshot?.name} />
        </label>
        <div className="form-columns">
          <label>
            Precio (MXN)
            <input
              name="price"
              type="number"
              min="0.01"
              max="1000000"
              step="0.01"
              required
              defaultValue={snapshot?.price}
            />
          </label>
          <label>
            Existencias
            <input
              name="stock"
              type="number"
              min="0"
              max="1000000"
              step="1"
              required
              defaultValue={snapshot?.stock ?? 0}
            />
          </label>
        </div>
        <label>
          Categoría
          <input
            name="category"
            required
            maxLength={40}
            list="product-categories"
            defaultValue={snapshot?.category || 'Escritura'}
          />
          <datalist id="product-categories">
            {['Escritura', 'Cuadernos', 'Arte', 'Papel', 'Adhesivos', 'Oficina', 'Temporada'].map(
              cat => (
                <option key={cat} value={cat} />
              )
            )}
          </datalist>
        </label>
        <label>
          Descripción
          <textarea
            name="description"
            required
            rows="3"
            maxLength={500}
            defaultValue={snapshot?.description}
          />
        </label>
        <label>
          Imagen: URL HTTPS o ruta local <span className="muted">(opcional)</span>
          <input
            name="image"
            type="text"
            placeholder="/products/colores.webp o https://…"
            maxLength={2000}
            defaultValue={snapshot?.image}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {conflict && (
          <button
            className="button secondary full"
            type="button"
            onClick={() => {
              setSnapshot(conflict);
              setConflict(null);
              setError('');
            }}
          >
            Cargar datos actuales
          </button>
        )}
        <button className="button primary full" disabled={busy || Boolean(conflict)}>
          {busy ? 'Guardando…' : 'Guardar producto'}
        </button>
      </form>
    </Modal>
  );
}
