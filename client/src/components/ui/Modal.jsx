import './Modal.css';

export default function Modal({ title = '', isOpen = false, onClose, children }) {
  if (!isOpen) return null;

  return (
    <div className="ui-modal-overlay" onClick={onClose}>
      <div className="ui-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ui-modal__header">
          <span className="ui-modal__title">{title}</span>
          <button className="ui-modal__close" onClick={onClose}>×</button>
        </div>
        <div className="ui-modal__body">{children}</div>
      </div>
    </div>
  );
}
