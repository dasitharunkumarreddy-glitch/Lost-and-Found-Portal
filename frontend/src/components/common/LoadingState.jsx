export default function LoadingState({ label = 'Loading...', fullPage = false }) {
  return (
    <div className={`loading-state${fullPage ? ' loading-state--page' : ''}`} role="status" aria-live="polite" aria-busy="true">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
      <span className="loading-skeleton" aria-hidden="true"><i /><i /><i /></span>
    </div>
  );
}
