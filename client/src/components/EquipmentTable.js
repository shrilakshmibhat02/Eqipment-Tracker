import React from 'react';

export default function EquipmentTable({ items, onEdit, onDelete, editingId }) {
  if (!items.length) {
    return <div className="muted">No equipment yet. Add one using the form.</div>;
  }

  return (
    <div className="tableWrap">
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Status</th>
            <th>Last Cleaned</th>
            <th className="right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className={item.id === editingId ? 'activeRow' : ''}>
              <td className="mono">{item.name}</td>
              <td>{item.type}</td>
              <td>
                <span className={`pill ${pillClass(item.status)}`}>{item.status}</span>
              </td>
              <td className="mono">{item.lastCleanedDate}</td>
              <td className="right">
                <button className="btn small" onClick={() => onEdit(item)}>
                  Edit
                </button>
                <button className="btn small danger" onClick={() => onDelete(item)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function pillClass(status) {
  switch (status) {
    case 'Active':
      return 'ok';
    case 'Inactive':
      return 'muted';
    case 'Under Maintenance':
      return 'warn';
    default:
      return 'muted';
  }
}
