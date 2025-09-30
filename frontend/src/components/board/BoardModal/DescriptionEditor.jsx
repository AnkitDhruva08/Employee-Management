import React, { useState, useRef, useEffect, useCallback } from "react";
import {Edit3, } from "lucide-react";



const DescriptionEditor = ({ 
    description, 
    setDescription, 
    isEditing, 
    setIsEditing, 
    textareaRef, 
    onSave, 
    originalDescription 
  }) => {
    if (isEditing) {
      return (
        <div className="space-y-3">
          <textarea
            ref={textareaRef}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a detailed description..."
            className="w-full p-4 border-2 border-blue-500 rounded-lg h-32 resize-none focus:outline-none bg-blue-50 text-gray-800"
          />
          <div className="flex gap-2">
            <button
              onClick={onSave}
              className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save
            </button>
            <button
              onClick={() => {
                setDescription(originalDescription);
                setIsEditing(false);
              }}
              className="px-4 py-2 text-gray-600 text-sm hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      );
    }
  
    return (
      <div
        className="min-h-[80px] p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors group border border-gray-200 relative"
        onClick={() => setIsEditing(true)}
      >
        {description ? (
          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
            {description}
          </p>
        ) : (
          <p className="text-gray-500 italic">Click to add a description...</p>
        )}
        <Edit3 className="absolute bottom-3 right-3 w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    );
  };

export default DescriptionEditor;