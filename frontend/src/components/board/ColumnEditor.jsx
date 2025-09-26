import React, { useState } from 'react';
import { Save, X } from 'lucide-react';

const ColumnEditor = ({ column, onSave, onCancel }) => {
  const [name, setName] = useState(column.name);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(column.id, name.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-700"
        autoFocus
      />

      <button type="submit" className="text-green-600 hover:bg-green-100 p-1 rounded">
        <Save size={14} />
      </button>

      <button type="button" onClick={onCancel} className="text-gray-500 hover:bg-gray-100 p-1 rounded">
        <X size={14} />
      </button>
    </form>
  );
};

export default ColumnEditor;
