import React, { useState, useEffect } from "react";
import {
  ChevronDownIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/20/solid";
import { useParams } from "react-router-dom";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import { fetchEmployees, fetchKanbanColumn } from "../../utils/api";

const FilterSection = ({
  searchTerm = "",
  setSearchTerm = () => {},
  selectedAssignee = "All",
  setSelectedAssignee = () => {},
  selectedPriority = "All",
  setSelectedPriority = () => {},
  selectedStatus = "All",
  setSelectedStatus = () => {},
  selectedWorkType = "All",
  setSelectedWorkType = () => {},
  selectedLabel = "All",
  setSelectedLabel = () => {},
  availableFilters = {},
}) => {
  const { id } = useParams();
  const token = localStorage.getItem("token");

  const [activeCategory, setActiveCategory] = useState("Assignee");
  const [searchAssignee, setSearchAssignee] = useState("");

  // Provide safe defaults for all filter arrays
  const safeFilters = {
    assignees: availableFilters.assignees || ["All"],
    statuses: availableFilters.statuses || ["All"],
    priorities: availableFilters.priorities || ["All", "High", "Medium", "Low"],
    // workTypes: availableFilters.workTypes || ["All", "Bug", "Feature", "Improvement"],
    // labels: availableFilters.labels || ["All", "Frontend", "Backend", "DevOps", "Research"],
  };

  // Handle selecting a filter
  const handleSelect = (category, value, setValue, close) => {
    setValue(value);
    close();
  };

  // Handle clearing all filters
  const handleClearAll = (close) => {
    setSelectedAssignee("All");
    setSelectedPriority("All");
    setSelectedStatus("All");
    setSelectedWorkType("All");
    setSelectedLabel("All");
    setSearchAssignee("");
    setSearchTerm("");
    close();
  };

  // Render the right panel items for each category
  const renderCategoryItems = (category, values, selected, setSelected, close) => {
    // Ensure values is always an array
    const safeValues = Array.isArray(values) ? values : ["All"];    
    if (category === "Assignee") {
      return (
        <>
          <input
            type="text"
            placeholder="Search assignee"
            value={searchAssignee}
            onChange={(e) => setSearchAssignee(e.target.value)}
            className="mb-2 w-full px-3 py-1.5 border border-gray-300 rounded text-sm"
          />
          <div className="space-y-2 max-h-40 overflow-y-auto">
            <label
              className={`block px-2 py-1 rounded cursor-pointer ${
                selected === "All"
                  ? "bg-blue-100 text-blue-700 font-medium"
                  : "hover:bg-gray-100"
              }`}
              onClick={() => handleSelect(category, "All", setSelected, close)}
            >
              All Assignees
            </label>
            
            {safeValues
              .filter((item) => {
                // Handle both string and object types
                if (typeof item === 'string') {
                  return item !== "All";
                } else if (typeof item === 'object' && item !== null) {
                  return item.id !== "all" && item.id !== "unassigned";
                }
                return false;
              })
              .filter((item) => {
                // Handle search filtering for both types
                const searchTerm = searchAssignee.toLowerCase();
                if (typeof item === 'string') {
                  return item.toLowerCase().includes(searchTerm);
                } else if (typeof item === 'object' && item !== null) {
                  return item.name.toLowerCase().includes(searchTerm);
                }
                return false;
              })
              .map((item) => {
                // Determine display text and value based on type
                const displayText = typeof item === 'string' ? item : item.name;
                const value = typeof item === 'string' ? item : item.id;
                
                return (
                  <label
                    key={value}
                    className={`block px-2 py-1 rounded cursor-pointer ${
                      selected === value
                        ? "bg-blue-100 text-blue-700 font-medium"
                        : "hover:bg-gray-100"
                    }`}
                    onClick={() => handleSelect(category, value, setSelected, close)}
                  >
                    {displayText}
                  </label>
                );
              })}
          </div>
        </>
      );
    }

    // For other categories
return (
  <div className="space-y-2 max-h-40 overflow-y-auto">
    <label
      className={`block px-2 py-1 rounded cursor-pointer ${
        selected === "All"
          ? "bg-blue-100 text-blue-700 font-medium"
          : "hover:bg-gray-100"
      }`}
      onClick={() => handleSelect(category, "All", setSelected, close)}
    >
      All {category}s
    </label>
    {safeValues
      .filter(item => {
        if (typeof item === 'string') {
          return item && item !== "All";
        } else if (typeof item === 'object' && item !== null) {
          return item.id !== "all";
        }
        return false;
      })
      .map((item) => {
        const displayText = typeof item === 'string' ? item : item.name;
        const value = typeof item === 'string' ? item : item.id;
        
        return (
          <label
            key={value}
            className={`block px-2 py-1 rounded cursor-pointer ${
              selected === value
                ? "bg-blue-100 text-blue-700 font-medium"
                : "hover:bg-gray-100"
            }`}
            onClick={() => handleSelect(category, value, setSelected, close)}
          >
            {displayText}
          </label>
        );
      })}
  </div>
);
  };

  return (
    <div className="relative">
      <div className="flex items-center space-x-2">
        {/* Board Search */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search board"
            className="w-52 pl-10 pr-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-700"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
        </div>

        {/* Filter Dropdown */}
        <Popover className="relative">
          {({ open, close }) => (
            <>
              <PopoverButton className="inline-flex items-center gap-x-2 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50">
                <FunnelIcon className="h-4 w-4" />
                Filter
                <ChevronDownIcon className="-mr-1 h-5 w-5" aria-hidden="true" />
              </PopoverButton>

              <PopoverPanel className="absolute left-0 z-10 mt-2 w-[600px] flex rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5">
                {/* Left Sidebar Categories */}
                <div className="w-1/3 border-r border-gray-200 p-4 space-y-2">
                  {["Assignee", "Status", "Priority", "Work type", "Labels"].map(
                    (category) => (
                      <button
                        key={category}
                        onClick={() => setActiveCategory(category)}
                        className={`block w-full text-left text-sm py-2 px-3 rounded ${
                          activeCategory === category
                            ? "bg-gray-100 text-gray-800 font-medium"
                            : "hover:bg-gray-50 text-gray-700"
                        }`}
                      >
                        {category}
                      </button>
                    )
                  )}
                </div>

                {/* Right Panel Filter Items */}
                <div className="w-2/3 p-4 text-gray-700">
                  {activeCategory === "Assignee" &&
                    renderCategoryItems(
                      "Assignee",
                      safeFilters.assignees,
                      selectedAssignee,
                      setSelectedAssignee,
                      close
                    )}
                  {activeCategory === "Status" &&
                    renderCategoryItems(
                      "Status",
                      safeFilters.statuses,
                      selectedStatus,
                      setSelectedStatus,
                      close
                    )}
                  {activeCategory === "Priority" &&
                    renderCategoryItems(
                      "Priority",
                      safeFilters.priorities,
                      selectedPriority,
                      setSelectedPriority,
                      close
                    )}
                  {activeCategory === "Work type" &&
                    renderCategoryItems(
                      "Work type",
                      safeFilters.workTypes,
                      selectedWorkType,
                      setSelectedWorkType,
                      close
                    )}
                  {activeCategory === "Labels" &&
                    renderCategoryItems(
                      "Labels",
                      safeFilters.labels,
                      selectedLabel,
                      setSelectedLabel,
                      close
                    )}

                  {/* Clear Button */}
                  <div className="mt-6 border-t pt-4">
                    <button
                      onClick={() => handleClearAll(close)}
                      className="w-full text-sm font-medium text-blue-600 hover:text-blue-500 hover:bg-blue-50 py-2 rounded"
                    >
                      Clear All Filters
                    </button>
                  </div>
                </div>
              </PopoverPanel>
            </>
          )}
        </Popover>
      </div>
    </div>
  );
};

export default FilterSection;