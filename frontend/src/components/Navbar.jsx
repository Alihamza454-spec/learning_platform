import React from 'react';
import { NavLink } from 'react-router-dom';

const NAV_LINKS = [
  { to: '/', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/courses', label: 'Courses', icon: '📚' },
  { to: '/students', label: 'Students', icon: '👥' },
];

const Navbar = () => (
  <nav className="navbar">
    <div className="navbar-inner">
      <NavLink to="/" className="navbar-logo">
        <div className="logo-icon">🎓</div>
        <span className="logo-text">Learn<span>Sphere</span></span>
      </NavLink>
      <div className="navbar-links">
        {NAV_LINKS.map(({ to, label, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span>{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  </nav>
);

export default Navbar;
