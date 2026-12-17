import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

const currentYear = new Date().getFullYear();

export default function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="public-footer__inner">
        <Link className="brand brand--footer" to="/">
          <span className="brand__mark"><Search size={17} /></span>
          <span className="brand__name">Lost &amp; Found<span>Portal</span></span>
        </Link>
        <p>Made for a campus that looks out for one another.</p>
        <span className="public-footer__copyright">© {currentYear} Lost &amp; Found Portal</span>
      </div>
    </footer>
  );
}
