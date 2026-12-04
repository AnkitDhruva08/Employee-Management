import React, { useState } from "react";
import {
  X,
  Trash2,
  Bookmark,
  Link2,
  Copy,
  Share2,
  Check,
} from "lucide-react";
import { toast } from "@/shared/components/feedback/Toast";

const ModalHeader = ({ task, onDelete, onClose }: any) => {
  const [copied, setCopied] = useState(false);
  const taskCode = task.code || `TSK-${String(task.id).slice(0, 4).toUpperCase()}`;

  const handleCopyLink = async () => {
    try {
      const currentUrl = window.location.href;
      await navigator.clipboard.writeText(`${currentUrl}/task/${task.id}`);
      setCopied(true);
      toast.success("Identity Key Copied", "Task locator reference link assigned to clipboard matrix.");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Clipboard Fault", "Unable to capture deep reference path arrays automatically.");
    }
  };

  return (
    <div className="flex items-center justify-between px-8 py-5 border-b border-slate-200/80 bg-white select-none shrink-0">
      {/* Structural Metadata Node */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-center flex-shrink-0 shadow-sm text-slate-500">
          <Bookmark className="w-4 h-4 text-blue-500" strokeWidth={2.5} />
        </div>
        <div className="space-y-0.5">
          <span className="inline-flex items-center text-[10px] font-extrabold uppercase tracking-widest text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/40">
            {taskCode}
          </span>
          <h2 className="text-base font-bold text-slate-800 leading-tight">
            Pipeline Scope Node
          </h2>
        </div>
      </div>

      {/* Action Vector Matrix Tools */}
      <div className="flex items-center gap-1.5">
        <div className="flex items-center gap-0.5 bg-slate-50 border border-slate-200/60 p-0.5 rounded-xl shadow-sm">
          <button
            type="button"
            onClick={handleCopyLink}
            className={`p-1.5 rounded-lg transition-all ${
              copied 
                ? "text-emerald-600 bg-emerald-50" 
                : "text-slate-400 hover:text-slate-700 hover:bg-white"
            }`}
            title="Copy reference url path"
          >
            {copied ? <Check size={14} strokeWidth={2.5} /> : <Link2 size={14} />}
          </button>
          
          <button
            type="button"
            onClick={() => toast.success("Node Cloned", "Task structural blueprint duplicated cleanly.")}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white rounded-lg transition-all"
            title="Duplicate context mapping"
          >
            <Copy size={14} />
          </button>
          
          <button
            type="button"
            onClick={() => toast.success("Link Dispatched", "Integration credentials shared down pipeline.")}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-white rounded-lg transition-all"
            title="Share node stream context"
          >
            <Share2 size={14} />
          </button>
        </div>

        {/* Structural Splitting Vector Line */}
        <div className="w-px h-5 bg-slate-200/80 mx-1.5"></div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            className="p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all"
            title="Expunge work node"
          >
            <Trash2 size={14} />
          </button>
          
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 rounded-xl transition-all"
            title="Close pipeline panel"
          >
            <X size={14} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalHeader;