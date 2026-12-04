import React from "react";
import { MoreHorizontal, ChevronDown, Grid3X3, Eye } from "lucide-react";
import { BoardContext } from "@/features/board/context/BoardContext";
import { useContext } from "react";

const BoardControls = () => {
  const { groupBy, setGroupBy } = useContext(BoardContext);

  return (
    <div className="flex items-center gap-2">
      {/* Group By */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Group</span>
        <button className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:border-blue-400 hover:text-blue-600 transition">
          {groupBy}
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* View Options */}
      <div className="flex items-center gap-1 bg-slate-50 border border-slate-200/80 rounded-xl p-1">
        <button className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-blue-600 hover:border hover:border-slate-200 transition">
          <Grid3X3 className="w-3.5 h-3.5" />
        </button>
        <button className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-blue-600 hover:border hover:border-slate-200 transition">
          <Eye className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* More Options */}
      <button className="w-7 h-7 flex items-center justify-center bg-slate-50 border border-slate-200 rounded-xl text-slate-400 hover:border-blue-400 hover:text-blue-600 transition">
        <MoreHorizontal className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default BoardControls;