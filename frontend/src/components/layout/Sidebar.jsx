import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Archive, ClipboardList, Compass, LayoutDashboard, LogOut, PlusCircle,
  Search, ShieldCheck, UserRound, X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const studentLinks = [
  { to: '/student', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/items', label: 'Browse items', icon: Search },
  { to: '/items/new?type=lost', label: 'Report lost item', icon: PlusCircle },
  { to: '/items/new?type=found', label: 'Report found item', icon: PlusCircle },
  { to: '/my-reports', label: 'My reports', icon: ClipboardList },
  { to: '/claims', label: 'My claims', icon: ClipboardList },
];

const staffLinks = [
  { to: '/staff', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/staff/items', label: 'Manage reports', icon: Compass },
  { to: '/staff/claims', label: 'Verify claims', icon: ShieldCheck },
  { to: '/staff/archived', label: 'Archived items', icon: Archive },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const links = user?.role === 'staff' ? staffLinks : studentLinks;
  const initial = user?.name?.trim()?.[0]?.toUpperCase() || 'U';

  const signOut = () => {
    logout(true);
    onClose();
    navigate('/');
  };

  return (
    <>
      {open && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={onClose} />}
      <aside id="main-navigation" className={`sidebar${open ? ' sidebar--open' : ''}`} aria-label="Main navigation">
        <div className="sidebar__brand-row">
          <NavLink className="brand" to="/" onClick={onClose}>
            <span className="brand__mark"><Search size={19} strokeWidth={2.5} /></span>
            <span className="brand__name">Lost &amp; Found<span>Portal</span></span>
          </NavLink>
          <button className="icon-button sidebar__close" type="button" aria-label="Close menu" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        <p className="sidebar__section-label">WORKSPACE</p>
        <nav className="sidebar__nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) => {
                const isReportLink = to.startsWith('/items/new?');
                const active = isActive && (!isReportLink || location.search === to.slice('/items/new'.length));
                return `nav-link${active ? ' nav-link--active' : ''}`;
              }}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
          {user?.role === 'staff' && (
            <NavLink to="/profile" onClick={onClose} className={({ isActive }) => `nav-link${isActive ? ' nav-link--active' : ''}`}>
              <UserRound size={18} strokeWidth={1.8} /><span>My profile</span>
            </NavLink>
          )}
        </nav>
        <div className="sidebar__bottom">
          <div className="sidebar__user">
            <span className="avatar">{initial}</span>
            <span className="sidebar__user-copy">
              <strong>{user?.name}</strong>
              <small>{user?.role === 'staff' ? 'Campus staff' : 'Student account'}</small>
            </span>
            <button className="icon-button sidebar__logout" type="button" onClick={signOut} aria-label="Sign out" title="Sign out">
              <LogOut size={17} />
            </button>
          </div>
          <NavLink to="/profile" onClick={onClose} className={({ isActive }) => `nav-link sidebar__profile-link${isActive ? ' nav-link--active' : ''}`}>
            <UserRound size={18} /><span>Profile</span>
          </NavLink>
        </div>
      </aside>
    </>
  );
}
