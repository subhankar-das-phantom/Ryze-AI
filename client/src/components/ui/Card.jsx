import './Card.css';

export default function Card({ title = '', children, footer = '', variant = 'default' }) {
  const cls = `ui-card${variant !== 'default' ? ` ${variant}` : ''}`;
  return (
    <div className={cls}>
      {title && <div className="ui-card__header">{title}</div>}
      <div className="ui-card__body">{children}</div>
      {footer && <div className="ui-card__footer">{footer}</div>}
    </div>
  );
}
