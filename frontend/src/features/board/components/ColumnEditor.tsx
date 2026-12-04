import React, { useState } from 'react';
import { Save, X } from 'lucide-react';

const ColumnEditor = ({ column, onSave, onCancel }: any) => {
  const [name, setName] = useState(column.name);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(column.id, name.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-36 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all"
        autoFocus
      />
      <button
        type="submit"
        className="w-6 h-6 flex items-center justify-center bg-slate-50 border border-slate-200 rounded-lg text-slate-400 hover:border-green-400 hover:text-green-600 transition"
      >
        <Save size={12} />
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="w-6 h-6 flex items-center justify-center bg-slate-50 border border-slate-200 rounded-lg text-slate-400 hover:border-red-300 hover:text-red-500 transition"
      >
        <X size={12} />
      </button>
    </form>
  );
};

export default ColumnEditor;