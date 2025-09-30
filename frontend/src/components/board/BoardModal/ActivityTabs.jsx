"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Tag,
  MessageSquare,
  Activity,
  History,
} from "lucide-react";
import Swal from "sweetalert2";


const ActivityTabs = ({ activeTab, setActiveTab }) => {
    const tabs = [
      { id: "comments", label: "Comments", icon: MessageSquare },
      { id: "activity", label: "Activity", icon: Activity },
      { id: "history", label: "History", icon: History },
    ];
  
    return (
      <div className="flex items-center gap-1 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-blue-600 text-white shadow-md"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>
    );
  };


export default ActivityTabs;