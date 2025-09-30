import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  X,
  Trash2,
  Flag,
  Link2,
  Copy,
  Share2,

  
} from "lucide-react";


const ModalHeader = ({ task, onDelete, onClose }) => (
    <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white z-10">
      <div className="flex items-center gap-4">
        <div className="p-2 rounded-lg bg-blue-50">
          <Flag className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Task Details</h2>
          <p className="text-sm text-gray-500">
            {task.code || `TASK-${String(task.id).substring(0, 6).toUpperCase()}`}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
          title="Copy link"
        >
          <Link2 size={18} />
        </button>
        <button
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
          title="Duplicate task"
        >
          <Copy size={18} />
        </button>
        <button
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
          title="Share task"
        >
          <Share2 size={18} />
        </button>
        <div className="w-px h-6 bg-gray-200 mx-2"></div>
        <button
          onClick={() => onDelete(task.id)}
          className="p-2 text-red-500 hover:bg-red-50 hover:text-red-700 rounded-lg transition-all"
          title="Delete task"
        >
          <Trash2 size={18} />
        </button>
        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
          title="Close modal"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );


export default ModalHeader;