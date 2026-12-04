import React, { useState, useEffect, useRef } from 'react';
import { Check, X, CornerDownLeft } from 'lucide-react';

const TaskForm = ({ onAdd, onCancel }: any) => {
  const [title, setTitle] = useState('');
  const inputRef = useRef<any>(null);
  const containerRef = useRef<any>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Graceful handling of outside clicks to cancel inline creation
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        if (onCancel) onCancel();
        else onAdd(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onAdd, onCancel]);

  const handleSubmit = () => {
    if (title.trim()) {
      onAdd({
        title: title.trim(),
      });
      setTitle('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'Escape') {
      if (onCancel) onCancel();
      else onAdd(null);
    }
  };

  return (
    <div 
      ref={containerRef} 
      className="bg-white border border-slate-200 rounded-xl p-3.5 w-full shadow-sm space-y-3 animate-in fade-in zoom-in-95 duration-150"
    >
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          placeholder="What needs to be done?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full pl-3 pr-10 py-2 bg-slate-50/50 border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 text-xs font-medium focus:outline-none focus:border-blue-500/60 focus:bg-white transition-all"
        />
        {/* Modern micro-instruction indicator */}
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 text-[10px] text-slate-400 font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/60 pointer-events-none select-none opacity-60">
          <span>Enter</span>
          <CornerDownLeft size={8} strokeWidth={3} />
        </div>
      </div>

      {/* Embedded Action Tray */}
      <div className="flex items-center justify-end gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => {
            if (onCancel) onCancel();
            else onAdd(null);
          }}
          className="h-8 px-3 rounded-lg text-xs font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-all flex items-center gap-1.5"
        >
          <X size={13} strokeWidth={2.5} />
          Cancel
        </button>
        
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!title.trim()}
          className={`h-8 px-3.5 rounded-lg text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 ${
            title.trim()
              ? 'bg-blue-600 hover:bg-blue-700 text-white border border-blue-700'
              : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none'
          }`}
        >
          <Check size={13} strokeWidth={2.5} />
          Create Task
        </button>
      </div>
    </div>
  );
};

export default TaskForm;