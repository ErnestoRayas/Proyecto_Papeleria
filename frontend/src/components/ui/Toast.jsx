import { useNotice, useNotify } from '../../store/NoticeContext';
import Icon from './Icon';

/** Draws the current notice; it is the only component that re-renders when a notice changes. */
export default function Toast({ navigate }) {
  const notice = useNotice();
  const { dismiss, setPaused } = useNotify();
  if (!notice) return null;
  return (
    <div
      className={`toast ${notice.type}`}
      role={notice.type === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={event => {
        if (!event.currentTarget.contains(document.activeElement)) setPaused(false);
      }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      <Icon name={notice.type === 'error' ? 'close' : 'check'} />
      <span>{notice.message}</span>
      {notice.action && (
        <button
          className="toast-action"
          onClick={() => {
            navigate(notice.action.section);
            dismiss();
          }}
        >
          {notice.action.label}
          <Icon name="arrow" size={16} />
        </button>
      )}
      <button className="icon-button" onClick={() => dismiss()} aria-label="Cerrar notificación">
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
