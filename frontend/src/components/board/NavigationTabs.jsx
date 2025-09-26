import React from "react";
import { Layout, List, Calendar, Clock, FileText, FormInput } from "lucide-react";

const NavigationTabs = ({ activeView, setActiveView }) => {
  const tabs = [
    { id: "Board", icon: Layout, color: "blue" },
    { id: "List", icon: List, color: "green" },
    { id: "Calendar", icon: Calendar, color: "purple" },
    { id: "Timeline", icon: Clock, color: "orange" },
    { id: "Pages", icon: FileText, color: "red" },
    { id: "Forms", icon: FormInput, color: "indigo" },
  ];

  const getColorClasses = (color, isActive) => {
    const colors = {
      blue: isActive
        ? "bg-blue-50 text-blue-600 border-blue-200"
        : "text-gray-600 hover:text-blue-600",
      green: isActive
        ? "bg-green-50 text-green-600 border-green-200"
        : "text-gray-600 hover:text-green-600",
      purple: isActive
        ? "bg-purple-50 text-purple-600 border-purple-200"
        : "text-gray-600 hover:text-purple-600",
      orange: isActive
        ? "bg-orange-50 text-orange-600 border-orange-200"
        : "text-gray-600 hover:text-orange-600",
      red: isActive
        ? "bg-red-50 text-red-600 border-red-200"
        : "text-gray-600 hover:text-red-600",
      indigo: isActive
        ? "bg-indigo-50 text-indigo-600 border-indigo-200"
        : "text-gray-600 hover:text-indigo-600",
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="bg-white overflow-x-auto">
      <nav className="flex space-x-4 px-4 sm:px-6 py-2">
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeView === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id)}
              className={`flex items-center space-x-1 sm:space-x-2 py-2 px-3 sm:px-4 border-b-2 font-medium text-sm sm:text-base transition-all duration-200 whitespace-nowrap ${
                isActive
                  ? getColorClasses(tab.color, true)
                  : `border-transparent ${getColorClasses(tab.color, false)}`
              }`}
            >
              <IconComponent className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>{tab.id}</span>
              {isActive && (
                <span className={`hidden sm:block h-1 w-1 rounded-full bg-${tab.color}-600`}></span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default NavigationTabs;
