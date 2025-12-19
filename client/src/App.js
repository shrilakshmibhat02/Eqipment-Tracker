import React, { useEffect, useMemo, useState } from 'react';
import EquipmentForm from './components/EquipmentForm';
import EquipmentTable from './components/EquipmentTable';

const empty = {
  name: '',
  type: 'Machine',
  status: 'Active',
  lastCleanedDate: '',
};

async function apiRequest(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const err = new Error('Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const initialForm = useMemo(() => (editing ? {
    name: editing.name,
    type: editing.type,
    status: editing.status,
    lastCleanedDate: editing.lastCleanedDate,
  } : empty), [editing]);

  const load = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/api/equipment');
      setItems(data);
    } catch (e) {
      setError('Could not load equipment. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (values) => {
    setError('');
    setBusy(true);
    try {
      if (editing) {
        const updated = await apiRequest(`/api/equipment/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(values),
        });
        setItems((prev) => prev.map((it) => (it.id === updated.id ? updated : it)));
        setEditing(null);
      } else {
        const created = await apiRequest('/api/equipment', {
          method: 'POST',
          body: JSON.stringify(values),
        });
        setItems((prev) => [created, ...prev]);
      }
    } catch (e) {
      // Backend validation returns: { errors: { field: message } }
      if (e?.data?.errors) {
        throw e; // Let the form show field errors
      }
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    setError('');
    setBusy(true);
    try {
      await apiRequest(`/api/equipment/${item.id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((it) => it.id !== item.id));
      if (editing?.id === item.id) setEditing(null);
    } catch (e) {
      setError('Could not delete item.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <header className="header">
        <h1>Equipment Tracker</h1>
        <p className="sub">View, add, edit, and delete equipment.</p>
      </header>

      <main className="grid">
        <section className="card">
          <div className="cardHeader">
            <h2>Equipment List</h2>
            <button className="btn" onClick={load} disabled={loading || busy}>
              Refresh
            </button>
          </div>

          {error ? <div className="alert">{error}</div> : null}

          {loading ? (
            <div className="muted">Loading…</div>
          ) : (
            <EquipmentTable
              items={items}
              onEdit={setEditing}
              onDelete={handleDelete}
              editingId={editing?.id || null}
            />
          )}
        </section>

        <section className="card">
          <div className="cardHeader">
            <h2>{editing ? 'Edit Equipment' : 'Add Equipment'}</h2>
            {editing ? (
              <button className="btn secondary" onClick={() => setEditing(null)} disabled={busy}>
                Cancel
              </button>
            ) : null}
          </div>

          <EquipmentForm
            key={editing ? editing.id : 'new'}
            initial={initialForm}
            onSubmit={handleSubmit}
            busy={busy}
            mode={editing ? 'edit' : 'create'}
          />
        </section>
      </main>

      <footer className="footer">
        <span className="muted">API: GET/POST/PUT/DELETE /api/equipment</span>
      </footer>
    </div>
  );
}
