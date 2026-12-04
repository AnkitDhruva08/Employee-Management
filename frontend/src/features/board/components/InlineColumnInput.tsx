import React, { useState, useEffect, useRef, useContext, useCallback } from "react";
import { Check, X } from "lucide-react";
import { BoardContext } from "@/features/board/context/BoardContext";
import { toast } from "@/shared/components/feedback/Toast";

const InlineColumnInput = () => {
  const { addColumn, setIsOpen } = useContext(BoardContext);
  const [value, setValue] = useState("");
  const inputRef = useRef<any>(null);
  const containerRef = useRef<any>(null);

  const handleSubmit = useCallback(() => {
    if (value.trim() === "") return;
    addColumn(value.trim());
    toast.success("Column Added", `"${value.trim()}" has been created.`);
    setValue("");
    setIsOpen(false);
  }, [value, addColumn, setIsOpen]);

  const handleCancel = useCallback(() => {
    setValue("");
    setIsOpen(false);
  }, [setIsOpen]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        handleCancel();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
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
        placeholder="Enter column name..."
        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all mb-3"
      />

      {/* Floating Buttons */}
      <div className="absolute -bottom-9 right-0 flex gap-1">
        <button
          onMouseDown={(e) => {
            e.preventDefault();
            if (value.trim()) handleSubmit();
          }}
          className="w-7 h-7 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-slate-400 hover:border-green-400 hover:text-green-600 shadow-sm transition"
        >
          <Check size={12} />
        </button>
        <button
          onMouseDown={(e) => {
            e.preventDefault();
            handleCancel();
          }}
          className="w-7 h-7 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-slate-400 hover:border-red-300 hover:text-red-500 shadow-sm transition"
        >
          <X size={12} />
        </button>
      </div>
    </div>
  );
};

export default InlineColumnInput;