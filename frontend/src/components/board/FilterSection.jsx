import React, { useState } from "react";
import {
  ChevronDownIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/20/solid";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import { BoardContext } from "../../utils/context/BoardContext";

const FilterSection = () => {
  
  const [activeCategory, setActiveCategory] = useState("Assignee");
  const [searchAssignee, setSearchAssignee] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState(null);
  const [selectedPriority, setSelectedPriority] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedWorkType, setSelectedWorkType] = useState(null);
  const [selectedLabel, setSelectedLabel] = useState(null);

  // New state to hold available filters (assignees, labels, etc.)
  const [availableFilters, setAvailableFilters] = useState({
    assignees: ["Ankit Mishra", "Priya Sharma", "Ravi Verma", "Unassigned"],
    priorities: ["high", "medium", "low"],
    statuses: [],
    workTypes: ["Bug", "Feature", "Improvement"],
    labels: ["Frontend", "Backend", "DevOps", "Research"],
  });


  const handleSelect = (category, value, setValue, close) => {
    setValue(value);
    close(); // Auto close filter panel
  };

  const handleClearAll = (close) => {
    setSelectedAssignee(null);
    setSelectedPriority(null);
    setSelectedStatus(null);
    setSelectedWorkType(null);
    setSelectedLabel(null);
    setSearchTerm("");
    close();
  };

  const renderCategoryItems = (category, values, selected, setSelected, close) => {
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
            {values
              .filter((name) =>
                name.toLowerCase().includes(searchAssignee.toLowerCase())
              )
              .map((item) => (
                <label
                  key={item}
                  className={`block px-2 py-1 rounded cursor-pointer ${
                    selected === item
                      ? "bg-blue-100 text-blue-700 font-medium"
                      : "hover:bg-gray-100"
                  }`}
                  onClick={() => handleSelect(category, item, setSelected, close)}
                >
                  {item}
                </label>
              ))}
          </div>
        </>
      );
    }

    return (
      <div className="space-y-2 max-h-40 overflow-y-auto">
        {values.map((item) => (
          <label
            key={item}
            className={`block px-2 py-1 rounded cursor-pointer ${
              selected === item
                ? "bg-blue-100 text-blue-700 font-medium"
                : "hover:bg-gray-100"
            }`}
            onClick={() => handleSelect(category, item, setSelected, close)}
          >
            {item}
          </label>
        ))}
      </div>
    );
  };

  return (
    <div className="relative">
      <div className="flex items-center space-x-2">
        {/* Search Input */}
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
                            ? "bg-gray-100 text-gray-800 font-semibold"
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
                      availableFilters.assignees,
                      selectedAssignee,
                      setSelectedAssignee,
                      close
                    )}
                  {activeCategory === "Status" &&
                    renderCategoryItems(
                      "Status",
                      availableFilters.statuses,
                      selectedStatus,
                      setSelectedStatus,
                      close
                    )}
                  {activeCategory === "Priority" &&
                    renderCategoryItems(
                      "Priority",
                      availableFilters.priorities,
                      selectedPriority,
                      setSelectedPriority,
                      close
                    )}
                  {activeCategory === "Work type" &&
                    renderCategoryItems(
                      "Work type",
                      availableFilters.workTypes,
                      selectedWorkType,
                      setSelectedWorkType,
                      close
                    )}
                  {activeCategory === "Labels" &&
                    renderCategoryItems(
                      "Labels",
                      availableFilters.labels,
                      selectedLabel,
                      setSelectedLabel,
                      close
                    )}

                  {/* Clear Button */}
                  <div className="mt-6 border-t pt-4">
                    <button
                      onClick={() => handleClearAll(close)}
                      className="w-full text-sm font-medium text-blue-600 hover:text-blue-500"
                    >
                      Clear Filters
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
