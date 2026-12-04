"use client";
import React from "react";
import { MessageSquare, Activity, History } from "lucide-react";

const ActivityTabs = ({ activeTab, setActiveTab }: any) => {
  const tabs = [
    { id: "comments", label: "Comments", icon: MessageSquare },
    { id: "activity", label: "Activity Logs", icon: Activity },
    { id: "history", label: "Audit History", icon: History },
  ];

  return (
    <div className="w-full border-b border-slate-200/80 mb-6">
      <div className="flex items-center gap-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative pb-3 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all group outline-none ${
                isActive
                  ? "text-blue-600 font-extrabold"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Icon 
                size={14} 
                strokeWidth={isActive ? 2.5 : 2}
                className={`transition-colors ${
                  isActive ? "text-blue-500" : "text-slate-400 group-hover:text-slate-500"
                }`} 
              />
              <span>{tab.label}</span>
              
              {/* High-end sliding border indicator */}
              <div 
                className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-t-full transition-all duration-300 transform origin-left ${
                  isActive 
                    ? "bg-blue-600 scale-x-100 animate-in fade-in duration-200" 
                    : "bg-transparent scale-x-0 group-hover:bg-slate-200 group-hover:scale-x-50"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ActivityTabs;