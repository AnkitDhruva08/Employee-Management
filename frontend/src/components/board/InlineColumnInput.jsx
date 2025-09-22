"use client";
import React, { useState, useEffect, useRef } from "react";
import { Check, X } from "lucide-react";

const InlineColumnInput = ({ onSubmit, onCancel }) => {
  const [value, setValue] = useState("");
  const inputRef = useRef(null);
  const containerRef = useRef(null); 

  // Auto focus on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Detect click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        onCancel();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onCancel]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && value.trim() !== "") {
      e.preventDefault();
      onSubmit(value.trim());
      setValue("");
    } else if (e.key === "Escape") {
      onCancel();
    }
  };

  return (
    <div ref={containerRef} className="relative inline-block w-full">
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Enter column name"
        className="w-full p-2 border border-blue-800 rounded mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
      />

      {/* Floating Buttons */}
      <div className="absolute -bottom-10 right-0 flex space-x-1">
        <button
          onMouseDown={() => {
            if (value.trim()) {
              onSubmit(value.trim());
              setValue("");
            }
          }}
          className="p-2 rounded shadow bg-white hover:bg-gray-100 border text-gray-700"
        >
          <Check size={16} className="text-gray-700" />
        </button>
        <button
          onMouseDown={onCancel}
          className="p-2 rounded shadow bg-white hover:bg-gray-100 border text-gray-700"
        >
          <X size={16} className="text-gray-700" />
        </button>
      </div>
    </div>
  );
};

export default InlineColumnInput;
