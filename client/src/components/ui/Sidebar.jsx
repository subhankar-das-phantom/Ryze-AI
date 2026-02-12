import { useState } from 'react';
import './Sidebar.css';

export default function Sidebar({ items = [], collapsed = false, activeItem = '' }) {
  const [selected, setSelected] = useState(activeItem);

  return (
    <aside className={`ui-sidebar${collapsed ? ' collapsed' : ''}`}>
      {items.map((item, i) => (
        <div
          key={i}
          className={`ui-sidebar__item${
            item.id === selected || item.label === selected ? ' active' : ''
          }`}
          onClick={(e) => { e.preventDefault(); setSelected(item.id || item.label); }}
          role="button"
          tabIndex={0}
        >
          {item.icon && <span className="ui-sidebar__icon">{item.icon}</span>}
          <span className="ui-sidebar__label">{item.label}</span>
        </div>
      ))}
    </aside>
  );
}
