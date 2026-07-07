"use client";
import React from "react";
import { Edit3, Plus, User } from "lucide-react";
import { formatSmartTime } from "../../../utils/api";

const ActivityFeed = ({ createdBy, updatedBy, createdAt, updatedAt }) => {
  return (
    <div className="relative pl-4 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200/80">
      
      {/* Creation Node Event */}
      <div className="relative flex gap-3.5 items-start group">
        {/* Timeline Bullet Anchor */}
        <div className="relative z-10 w-6 h-6 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
        </div>
        
        <div className="flex-1 pt-0.5">
          <p className="text-xs text-slate-600 leading-normal">
            <span className="font-bold text-slate-800 inline-flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/40 mr-1 text-[11px]">
              <User size={10} />
              {createdBy || "System Record"}
            </span> 
            initialized and committed this task context node to the board.
          </p>
          <time className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
            {formatSmartTime(createdAt)}
          </time>
        </div>
      </div>
  
      {/* Modification Delta Event */}
      {updatedAt && (
        <div className="relative flex gap-3.5 items-start group">
          {/* Timeline Bullet Anchor */}
          <div className="relative z-10 w-6 h-6 bg-blue-50 border border-blue-200 text-blue-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
            <Edit3 className="w-3 h-3" strokeWidth={2.5} />
          </div>
          
          <div className="flex-1 pt-0.5">
            <p className="text-xs text-slate-600 leading-normal">
              <span className="font-bold text-slate-800 inline-flex items-center gap-1 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200/40 mr-1 text-[11px]">
                <User size={10} />
                {updatedBy || createdBy || "System Operator"}
              </span> 
              pushed parameters updates to this workspace node.
            </p>
            <time className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
              {formatSmartTime(updatedAt)}
            </time>
          </div>
        </div>
      )}
      
    </div>
  );
};

export default ActivityFeed;