export default function FormErrors({ errors }) {
  if (!errors?.length) return null;
  return (
    <div className="form-errors" role="alert">
      <strong>Please review the following:</strong>
      <ul>{errors.map((error) => <li key={error}>{error}</li>)}</ul>
    </div>
  );
}
