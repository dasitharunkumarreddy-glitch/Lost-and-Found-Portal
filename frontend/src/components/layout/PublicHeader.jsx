import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function PublicHeader() {
  const { user, loading } = useAuth();
  return (
    <header className="public-header">
      <div className="public-header__inner">
        <Link className="brand" to="/">
          <span className="brand__mark"><Search size={19} strokeWidth={2.5} /></span>
          <span className="brand__name">Lost &amp; Found<span>Portal</span></span>
        </Link>
        <nav className="public-header__nav" aria-label="Main">
          <a href="/#how-it-works">How it works</a>
          <a href="/#features">Features</a>
        </nav>
        <div className="public-header__actions">
          {!loading && user ? (
            <Link className="button button--primary button--small" to="/dashboard">Go to dashboard <ArrowRight size={15} /></Link>
          ) : (
            <>
              <Link className="button button--ghost button--small public-header__login" to="/login">Log in</Link>
              <Link className="button button--primary button--small" to="/register">Get started <ArrowRight size={15} /></Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
