import React from 'react';

export default class ErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="empty-state large">
        <h1>No pudimos abrir la tienda</h1>
        <p>Vuelve a cargar la página para intentarlo de nuevo.</p>
        <button className="button primary" onClick={() => window.location.reload()}>
          Recargar
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
