import { useState } from 'react';
import './Navbar.css';

export default function Navbar({ title = 'App', links = [], sticky = false }) {
  const [activeLink, setActiveLink] = useState(null);

  return (
    <nav className={`ui-navbar${sticky ? ' sticky' : ''}`}>
      <span className="ui-navbar__title">{title}</span>
      {links.length > 0 && (
        <ul className="ui-navbar__links">
          {links.map((link, i) => (
            <li key={i}>
              <a
                className={`ui-navbar__link${activeLink === i ? ' active' : ''}`}
                href="#"
                onClick={e => { e.preventDefault(); setActiveLink(i); }}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
