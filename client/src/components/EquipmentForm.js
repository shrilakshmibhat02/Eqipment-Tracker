import React, { useState } from 'react';

const TYPES = ['Machine', 'Vessel', 'Tank', 'Mixer'];
const STATUS = ['Active', 'Inactive', 'Under Maintenance'];

function validate(values) {
  const errors = {};
  if (!values.name || !values.name.trim()) errors.name = 'Name is required.';
  if (!TYPES.includes(values.type)) errors.type = 'Please select a valid type.';
  if (!STATUS.includes(values.status)) errors.status = 'Please select a valid status.';
  if (!values.lastCleanedDate) errors.lastCleanedDate = 'Last cleaned date is required.';
  return errors;
}

export default function EquipmentForm({ initial, onSubmit, busy, mode }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const update = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const cleaned = {
      ...values,
      name: values.name.trim(),
    };

    const nextErrors = validate(cleaned);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    try {
      await onSubmit(cleaned);
      setErrors({});
      if (mode === 'create') {
        setValues({ ...initial, name: '', lastCleanedDate: '' });
      }
    } catch (err) {
      if (err?.data?.errors) {
        setErrors(err.data.errors);
        return;
      }
      setFormError('Could not save. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form">
      {formError ? <div className="alert">{formError}</div> : null}

      <div className="field">
        <label htmlFor="name">Name</label>
        <input
          id="name"
          type="text"
          value={values.name}
          onChange={update('name')}
          placeholder="e.g., Pasteurizer 1"
          disabled={busy}
        />
        {errors.name ? <div className="error">{errors.name}</div> : null}
      </div>

      <div className="field">
        <label htmlFor="type">Type</label>
        <select id="type" value={values.type} onChange={update('type')} disabled={busy}>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        {errors.type ? <div className="error">{errors.type}</div> : null}
      </div>

      <div className="field">
        <label htmlFor="status">Status</label>
        <select id="status" value={values.status} onChange={update('status')} disabled={busy}>
          {STATUS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {errors.status ? <div className="error">{errors.status}</div> : null}
      </div>

      <div className="field">
        <label htmlFor="lastCleanedDate">Last Cleaned Date</label>
        <input
          id="lastCleanedDate"
          type="date"
          value={values.lastCleanedDate}
          onChange={update('lastCleanedDate')}
          disabled={busy}
        />
        {errors.lastCleanedDate ? <div className="error">{errors.lastCleanedDate}</div> : null}
      </div>

      <div className="actions">
        <button className="btn primary" type="submit" disabled={busy}>
          {busy ? 'Saving…' : mode === 'edit' ? 'Save Changes' : 'Add Equipment'}
        </button>
      </div>
    </form>
  );
}
