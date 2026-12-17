import { useState } from 'react';
import { Menu, Plus, Search, UserRound } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuth } from '../../hooks/useAuth';

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();
  return (
    <div className="app-shell">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="app-shell__main">
        <header className="topbar">
          <button className="icon-button topbar__menu" type="button" aria-label="Open navigation menu" aria-expanded={menuOpen} aria-controls="main-navigation" onClick={() => setMenuOpen(true)}>
            <Menu size={21} />
          </button>
          <div className="topbar__context">
            <span className="topbar__dot" />
            <span>{user?.role === 'staff' ? 'Staff workspace' : 'Campus community'}</span>
          </div>
          <div className="topbar__actions">
            <Link className="topbar__profile" to="/profile" aria-label="View profile">
              <span className="topbar__profile-name">{user?.name}</span>
              <span className="avatar avatar--small"><UserRound size={15} /></span>
            </Link>
            <Link className="button button--primary button--small topbar__report" to="/items/new?type=lost">
              <Plus size={16} /> Report an item
            </Link>
            <Link className="topbar__search-link" to="/items" aria-label="Browse items"><Search size={19} /></Link>
          </div>
        </header>
        <main className="app-content"><Outlet /></main>
        <footer className="app-footer">
          <span>Lost &amp; Found Portal</span>
          <span>Helping campus belongings find their way home.</span>
        </footer>
      </div>
    </div>
  );
}
