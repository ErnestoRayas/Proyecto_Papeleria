import { useRemote } from '../../hooks/useRemote';
import RemoteState from '../../components/ui/RemoteState';

export default function Users() {
  const { data: users, error, loading, load } = useRemote('/users');
  return (
    <section>
      <div className="section-heading">
        <div>
          <span className="eyebrow">Administración</span>
          <h1>Usuarios</h1>
        </div>
      </div>
      <RemoteState error={error} loading={loading} retry={load} />
      {!error && !loading && (
        <div className="panel table-scroll">
          <table>
            <caption className="sr-only">Cuentas registradas</caption>
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Correo</th>
                <th>Rol</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id}>
                  <td>
                    <strong>{user.username}</strong>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className="status-pill">
                      {user.tipo === 'admin' ? 'Administrador' : 'Cliente'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted small">
            Las cuentas de administración se crean desde la herramienta del servidor.
          </p>
        </div>
      )}
    </section>
  );
}
