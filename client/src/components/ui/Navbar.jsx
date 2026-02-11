import './Navbar.css';

export default function Navbar({ title = 'App', links = [], sticky = false }) {
  return (
    <nav className={`ui-navbar${sticky ? ' sticky' : ''}`}>
      <span className="ui-navbar__title">{title}</span>
      {links.length > 0 && (
        <ul className="ui-navbar__links">
          {links.map((link, i) => (
            <li key={i}>
              <a className="ui-navbar__link" href={link.href || '#'}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
