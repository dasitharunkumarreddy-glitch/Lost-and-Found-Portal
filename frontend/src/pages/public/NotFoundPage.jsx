import { ArrowLeft, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="not-found-page">
      <Link className="brand" to="/"><span className="brand__mark"><SearchX size={19} /></span><span className="brand__name">Lost &amp; Found<span>Portal</span></span></Link>
      <div className="not-found-page__content"><p className="eyebrow">404 · PAGE NOT FOUND</p><h1>This page seems to be missing.</h1><p>The page may have moved, or the link might not be quite right.</p><Link className="button button--primary" to="/"><ArrowLeft size={16} /> Back to home</Link></div>
    </main>
  );
}
