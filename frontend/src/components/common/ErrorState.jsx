import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  return (
    <section className="error-state" role="alert">
      <AlertCircle size={22} />
      <div>
        <h2>We couldn&apos;t load this information</h2>
        <p>{message}</p>
      </div>
      {onRetry && (
        <button className="button button--secondary button--small" onClick={onRetry} type="button">
          <RefreshCw size={15} /> Try again
        </button>
      )}
    </section>
  );
}
