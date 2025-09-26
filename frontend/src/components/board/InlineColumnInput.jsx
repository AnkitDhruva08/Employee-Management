import React, { useState, useEffect, useRef, useContext, useCallback } from "react";
import { Check, X } from "lucide-react";
import { BoardContext } from "../../utils/context/BoardContext";

const InlineColumnInput = () => {
  const { addColumn, setIsOpen } = useContext(BoardContext);
  const [value, setValue] = useState("");
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const handleSubmit = useCallback(() => {
    if (value.trim() === "") return;
    addColumn(value.trim());
    setValue("");
    setIsOpen(false);
  }, [value, addColumn, setIsOpen]);

  const handleCancel = useCallback(() => {
    setValue("");
    setIsOpen(false);
  }, [setIsOpen]);

  // Auto focus on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Detect click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        handleCancel();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleCancel]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && value.trim() !== "") {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === "Escape") {
      handleCancel();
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
          onMouseDown={(e) => {
            e.preventDefault(); // Prevent focus loss
            if (value.trim()) {
              handleSubmit();
            }
          }}
          className="p-2 rounded shadow bg-white hover:bg-gray-100 border text-gray-700"
        >
          <Check size={16} className="text-gray-700" />
        </button>
        <button
          onMouseDown={(e) => {
            e.preventDefault(); // Prevent focus loss
            handleCancel();
          }}
          className="p-2 rounded shadow bg-white hover:bg-gray-100 border text-gray-700"
        >
          <X size={16} className="text-gray-700" />
        </button>
      </div>
    </div>
  );
};

export default InlineColumnInput;