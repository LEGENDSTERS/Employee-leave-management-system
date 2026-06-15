import { useEffect } from 'react';

export default function Modal({ title, children, footer, onClose }) {
  useEffect(() => {
    const handler = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="modal">
        <div className="modal-title">
          {title}
          <button
            onClick={onClose}
            className="btn btn-ghost btn-sm btn-icon"
            style={{ marginLeft: 'auto', fontSize: 16 }}
          >
            ✕
          </button>
        </div>
        {children}
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
