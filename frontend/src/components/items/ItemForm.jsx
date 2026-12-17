import { useState } from 'react';
import FormErrors from '../common/FormErrors';

const categories = ['Accessories', 'Bags', 'Books & stationery', 'Clothing', 'Electronics', 'Keys', 'ID cards', 'Other'];

export default function ItemForm({ initialValues, edit = false, onSubmit, submitting, errors }) {
  const [values, setValues] = useState({
    title: initialValues?.title || '',
    description: initialValues?.description || '',
    type: initialValues?.type || 'lost',
    category: initialValues?.category || '',
    location: initialValues?.location || '',
  });
  const change = (event) => setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    const editable = { ...values };
    delete editable.type;
    onSubmit(edit ? editable : values);
  };

  return (
    <form className="form-card item-form" onSubmit={submit}>
      <FormErrors errors={errors} />
      {!edit && (
        <fieldset className="form-fieldset">
          <legend>What are you reporting?</legend>
          <div className="choice-row">
            {['lost', 'found'].map((type) => (
              <label className={`choice-card${values.type === type ? ' choice-card--selected' : ''}`} key={type}>
                <input type="radio" name="type" value={type} checked={values.type === type} onChange={change} />
                <span className={`choice-card__dot choice-card__dot--${type}`} />
                <span><strong>{type === 'lost' ? 'I lost something' : 'I found something'}</strong><small>{type === 'lost' ? 'Help someone return it to you' : 'Help its owner find it'}</small></span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="form-grid">
        <label className="form-field form-field--full">
          <span>Item name <b aria-hidden="true">*</b></span>
          <input name="title" value={values.title} onChange={change} maxLength={100} required placeholder="e.g. Navy blue water bottle" />
          <small>{values.title.length}/100 characters</small>
        </label>
        <label className="form-field">
          <span>Category <b aria-hidden="true">*</b></span>
          <input name="category" value={values.category} onChange={change} maxLength={50} required list="item-categories" placeholder="Choose or enter a category" />
          <datalist id="item-categories">{categories.map((category) => <option key={category} value={category} />)}</datalist>
        </label>
        <label className="form-field">
          <span>Location <b aria-hidden="true">*</b></span>
          <input name="location" value={values.location} onChange={change} maxLength={200} required placeholder="Where was it last seen?" />
        </label>
        <label className="form-field form-field--full">
          <span>Description <b aria-hidden="true">*</b></span>
          <textarea name="description" value={values.description} onChange={change} maxLength={1000} rows={5} required placeholder="Share identifying details that could help someone recognize it." />
          <small>{values.description.length}/1000 characters</small>
        </label>
      </div>
      <div className="form-actions">
        <button className="button button--primary" type="submit" disabled={submitting}>{submitting ? 'Saving...' : edit ? 'Save changes' : 'Publish report'}</button>
      </div>
    </form>
  );
}
