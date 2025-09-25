import React, { useState, useEffect, useRef } from 'react';
import { Check, X } from 'lucide-react';

const TaskForm = () => {
  const [title, setTitle] = useState('');
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        onAdd(null); // cancel
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onAdd]);

//   const handleSubmit = () => {
//     if (title.trim()) {
//       onAdd({
//         id: Date.now(), 
//         title: title.trim(),
//       });
//       setTitle('');
//     }
//   };

const handleSubmit = () => {
    if (title.trim()) {
      const newTask = { id: Date.now(), title: title.trim() };
      setTasks((prev) => [...prev, newTask]);
      setTitle("");
    }
  };
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Escape') {
      onAdd(null); // cancel
    }
  };

  return (
    <div ref={containerRef} className="relative bg-white border border-gray-200 rounded-lg p-4 w-full">
      <input
        ref={inputRef}
        type="text"
        placeholder="Enter task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
      />

      <div className="absolute -bottom-10 right-0 flex space-x-1">
        <button
          onMouseDown={handleSubmit}
          className="p-2 rounded shadow bg-white hover:bg-gray-100 border text-gray-700"
        >
          <Check size={16} />
        </button>
        <button
          onMouseDown={() => onAdd(null)}
          className="p-2 rounded shadow bg-white hover:bg-gray-100 border text-gray-700"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default TaskForm;
