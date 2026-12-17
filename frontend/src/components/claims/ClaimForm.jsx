import { useState } from 'react';
import FormErrors from '../common/FormErrors';

export default function ClaimForm({ initialDescription = '', submitLabel = 'Submit ownership claim', onSubmit, submitting, errors }) {
  const [description, setDescription] = useState(initialDescription);
  return (
    <form className="form-card" onSubmit={(event) => { event.preventDefault(); onSubmit(description); }}>
      <FormErrors errors={errors} />
      <label className="form-field">
        <span>Tell us why this item belongs to you <b aria-hidden="true">*</b></span>
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={1000} rows={6} required placeholder="Describe identifying details or proof of ownership. This will be reviewed by campus staff." />
        <small>{description.length}/1000 characters</small>
      </label>
      <p className="form-hint">Only campus staff can review claims. Please don&apos;t include sensitive personal information.</p>
      <div className="form-actions"><button className="button button--primary" type="submit" disabled={submitting}>{submitting ? 'Submitting...' : submitLabel}</button></div>
    </form>
  );
}
