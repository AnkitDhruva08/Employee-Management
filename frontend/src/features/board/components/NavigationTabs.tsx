import React from "react";
import { Layout, List, Calendar, Clock, FileText, FormInput } from "lucide-react";

const TABS = [
  { id: "Board",    icon: Layout    },
  { id: "List",     icon: List      },
  { id: "Calendar", icon: Calendar  },
  { id: "Timeline", icon: Clock     },
  { id: "Pages",    icon: FileText  },
  { id: "Forms",    icon: FormInput },
];

const NavigationTabs = ({ activeView, setActiveView }: any) => {
  return (
    <div className="bg-white border-b border-slate-100 overflow-x-auto">
      <nav className="flex items-center gap-1 px-4 sm:px-6 py-2">
        {TABS.map(({ id, icon: Icon }: any) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              onClick={() => setActiveView(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-sm shadow-blue-600/20"
                  : "text-slate-500 hover:bg-slate-50 hover:text-blue-600"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{id}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default NavigationTabs;