
import React, { useState, useRef, useEffect, useContext } from "react";
import { MoreHorizontal, ChevronDown, Grid3X3, Eye,} from "lucide-react";
import { BoardContext } from "../../utils/context/BoardContext";

const BoardControls = () => {
  const {groupBy, setGroupBy} = useState("Status");
    return (
      <div className="flex items-center gap-4">
        {/* Group By */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Group</span>
          <button className="flex items-center gap-1 px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 text-gray-700">
            {groupBy}
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
  
        {/* View Options */}
        <div className="flex items-center gap-1 border border-gray-300 rounded-lg p-1">
          <button className="p-1.5 rounded text-gray-600 hover:bg-gray-100">
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button className="p-1.5 rounded text-gray-600 hover:bg-gray-100">
            <Eye className="w-4 h-4" />
          </button>
        </div>
  
        {/* More Options */}
        <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>
    );
  };

export default BoardControls;