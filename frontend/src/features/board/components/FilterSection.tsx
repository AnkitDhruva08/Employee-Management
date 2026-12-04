// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useState } from "react";
import { Search, SlidersHorizontal, ChevronDown } from "lucide-react";
import { useParams } from "react-router-dom";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";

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

  const safeFilters = {
    assignees:  availableFilters.assignees  || ["All"],
    statuses:   availableFilters.statuses   || ["All"],
    priorities: availableFilters.priorities || ["All", "High", "Medium", "Low"],
  };

  const handleSelect = (category, value, setValue, close) => {
    setValue(value);
    close();
  };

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

  // Active filter count badge
  const activeCount = [
    selectedAssignee, selectedPriority, selectedStatus, selectedWorkType, selectedLabel,
  ].filter((v) => v !== "All").length;

  const itemClass = (isActive) =>
    `block w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
      isActive
        ? "bg-blue-50 text-blue-700 border border-blue-200/60"
        : "text-slate-600 hover:bg-slate-50"
    }`;

  const renderCategoryItems = (category, values, selected, setSelected, close) => {
    const safeValues = Array.isArray(values) ? values : ["All"];

    if (category === "Assignee") {
      return (
        <>
          <input
            type="text"
            placeholder="Search assignee..."
            value={searchAssignee}
            onChange={(e) => setSearchAssignee(e.target.value)}
            className="mb-3 w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all"
          />
          <div className="space-y-1 max-h-44 overflow-y-auto">
            <button
              className={itemClass(selected === "All")}
              onClick={() => handleSelect(category, "All", setSelected, close)}
            >
              All Assignees
            </button>
            {safeValues
              .filter((item) =>
                typeof item === "string"
                  ? item !== "All"
                  : item?.id !== "all" && item?.id !== "unassigned"
              )
              .filter((item) => {
                const term = searchAssignee.toLowerCase();
                return typeof item === "string"
                  ? item.toLowerCase().includes(term)
                  : item?.name?.toLowerCase().includes(term);
              })
              .map((item) => {
                const displayText = typeof item === "string" ? item : item.name;
                const value = typeof item === "string" ? item : item.id;
                return (
                  <button
                    key={value}
                    className={itemClass(selected === value)}
                    onClick={() => handleSelect(category, value, setSelected, close)}
                  >
                    {displayText}
                  </button>
                );
              })}
          </div>
        </>
      );
    }

    return (
      <div className="space-y-1 max-h-44 overflow-y-auto">
        <button
          className={itemClass(selected === "All")}
          onClick={() => handleSelect(category, "All", setSelected, close)}
        >
          All {category}s
        </button>
        {safeValues
          .filter((item) =>
            typeof item === "string"
              ? item && item !== "All"
              : item?.id !== "all"
          )
          .map((item) => {
            const displayText = typeof item === "string" ? item : item.name;
            const value = typeof item === "string" ? item : item.id;
            return (
              <button
                key={value}
                className={itemClass(selected === value)}
                onClick={() => handleSelect(category, value, setSelected, close)}
              >
                {displayText}
              </button>
            );
          })}
      </div>
    );
  };

  return (
    <div className="flex items-center gap-2">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
        <input
          type="text"
          placeholder="Search board..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-52 pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 outline-none focus:border-blue-500/50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 transition-all"
        />
      </div>

      {/* Filter Popover */}
      <Popover className="relative">
        {({ open, close }: any) => (
          <>
            <PopoverButton className={`inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 border rounded-xl text-xs font-bold transition outline-none ${
              open ? "border-blue-400 text-blue-600 bg-white" : "border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-600"
            }`}>
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filter
              {activeCount > 0 && (
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-[9px] font-bold">
                  {activeCount}
                </span>
              )}
              <ChevronDown className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`} />
            </PopoverButton>

            <PopoverPanel className="absolute left-0 z-50 mt-2 w-[520px] flex bg-white border border-slate-200/80 rounded-2xl shadow-xl overflow-hidden">
              {/* Left — Categories */}
              <div className="w-2/5 border-r border-slate-100 p-3 space-y-1 bg-slate-50/50">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-2">
                  Filter by
                </p>
                {["Assignee", "Status", "Priority", "Work type", "Labels"].map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`w-full text-left text-xs font-semibold py-2 px-3 rounded-xl transition-colors ${
                      activeCategory === category
                        ? "bg-white text-blue-700 border border-blue-200/60 shadow-sm"
                        : "text-slate-500 hover:bg-white hover:text-slate-700"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* Right — Items */}
              <div className="w-3/5 p-4">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">
                  {activeCategory}
                </p>
                {activeCategory === "Assignee" &&
                  renderCategoryItems("Assignee", safeFilters.assignees, selectedAssignee, setSelectedAssignee, close)}
                {activeCategory === "Status" &&
                  renderCategoryItems("Status", safeFilters.statuses, selectedStatus, setSelectedStatus, close)}
                {activeCategory === "Priority" &&
                  renderCategoryItems("Priority", safeFilters.priorities, selectedPriority, setSelectedPriority, close)}
                {activeCategory === "Work type" &&
                  renderCategoryItems("Work type", safeFilters.workTypes, selectedWorkType, setSelectedWorkType, close)}
                {activeCategory === "Labels" &&
                  renderCategoryItems("Labels", safeFilters.labels, selectedLabel, setSelectedLabel, close)}

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => handleClearAll(close)}
                    className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-500 hover:border-red-300 hover:text-red-500 hover:bg-red-50 transition"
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
  );
};

export default FilterSection;