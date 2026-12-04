"use client";
import React, { useEffect } from "react";
import { Edit3, AlignLeft, CornerDownLeft } from "lucide-react";

const DescriptionEditor = ({ 
  description, 
  setDescription, 
  isEditing, 
  setIsEditing, 
  textareaRef, 
  onSave, 
  originalDescription 
}: any) => {

  // Auto-grow height calculation based on text volume
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.max(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [description, isEditing, textareaRef]);

  const handleKeyDown = (e) => {
    // Cmd + Enter or Ctrl + Enter shortcut matrix to submit instantly
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      if (description.trim()) onSave();
    }
    if (e.key === "Escape") {
      setDescription(originalDescription);
      setIsEditing(false);
    }
  };

  if (isEditing) {
    return (
      <div className="w-full space-y-2.5 animate-in fade-in duration-100 select-none">
        <div className="relative bg-slate-50 border border-slate-300 rounded-xl focus-within:border-blue-500/60 focus-within:ring-2 focus-within:ring-blue-500/5 focus-within:bg-white transition-all overflow-hidden p-1.5">
          <textarea
            ref={textareaRef}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Introduce scope parameters, functional conditions, or reference links..."
            className="w-full px-3 py-2 bg-transparent text-xs font-medium text-slate-800 placeholder-slate-400 outline-none resize-none leading-relaxed min-h-[120px]"
          />
          
          <div className="flex items-center justify-between border-t border-slate-200/60 px-3 py-2 bg-slate-50/50">
            <span className="text-[10px] font-semibold text-slate-400 flex items-center gap-1">
              <CornerDownLeft size={10} className="text-slate-300" />
              Press <span className="font-bold bg-slate-200/60 px-1 py-0.5 rounded text-slate-500">⌘ + Enter</span> to commit changes
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setDescription(originalDescription);
                  setIsEditing(false);
                }}
                className="h-7 px-3 text-[11px] font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 rounded-lg transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onSave}
                disabled={!description.trim()}
                className={`h-7 px-3.5 text-[11px] font-bold rounded-lg border shadow-sm transition-all ${
                  description.trim()
                    ? "bg-blue-600 border-blue-700 text-white hover:bg-blue-700"
                    : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                }`}
              >
                Save Scope
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => setIsEditing(true)}
      className="group relative w-full min-h-[96px] px-4.5 py-3.5 bg-slate-50/50 border border-slate-200 hover:border-slate-300 rounded-xl cursor-pointer transition-all flex gap-3 select-none hover:shadow-xs"
    >
      <AlignLeft size={14} className="text-slate-400 mt-0.5 shrink-0 transition-colors group-hover:text-slate-500" />
      
      <div className="flex-1 min-w-0 pr-6">
        {description?.trim() ? (
          <p className="text-xs font-medium text-slate-700 whitespace-pre-wrap leading-relaxed break-words">
            {description}
          </p>
        ) : (
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400/80 italic pt-0.5">
            No descriptive criteria registered. Click to expand context...
          </p>
        )}
      </div>

      {/* Floating Action Trigger indicator */}
      <div className="absolute right-3.5 top-3.5 p-1 rounded-md bg-white border border-slate-200/40 text-slate-400 opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all shadow-sm shrink-0 pointer-events-none">
        <Edit3 size={11} strokeWidth={2.5} />
      </div>
    </div>
  );
};

export default DescriptionEditor;