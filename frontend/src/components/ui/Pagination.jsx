/** Previous/next controls for a paginated list; hidden when everything fits in one page. */
export default function Pagination({ page, pages, total, onChange, disabled, label }) {
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label={label}>
      <button
        className="button secondary"
        onClick={() => onChange(page - 1)}
        disabled={disabled || page <= 1}
      >
        Anteriores
      </button>
      <span aria-live="polite">
        Página {page} de {pages} · {total} en total
      </span>
      <button
        className="button secondary"
        onClick={() => onChange(page + 1)}
        disabled={disabled || page >= pages}
      >
        Siguientes
      </button>
    </nav>
  );
}
