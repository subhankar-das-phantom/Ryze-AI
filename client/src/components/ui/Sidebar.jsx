import './Sidebar.css';

export default function Sidebar({ items = [], collapsed = false, activeItem = '' }) {
  return (
    <aside className={`ui-sidebar${collapsed ? ' collapsed' : ''}`}>
      {items.map((item, i) => (
        <div
          key={i}
          className={`ui-sidebar__item${item.id === activeItem || item.label === activeItem ? ' active' : ''}`}
        >
          {item.icon && <span className="ui-sidebar__icon">{item.icon}</span>}
          <span className="ui-sidebar__label">{item.label}</span>
        </div>
      ))}
    </aside>
  );
}
