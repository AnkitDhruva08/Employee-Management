import { useState, useEffect, useRef } from "react";
import { Check, Loader2 } from "lucide-react";
import Swal from "sweetalert2";

const TaskStatusDropdown = ({
  showStatusDropdown,
  setShowStatusDropdown,
  statusOptions,
  status,
  taskId,
  columns,
  updateTaskStatus,
  onStatusChange
}) => {
  const dropdownRef = useRef(null);
  const [loadingStatus, setLoadingStatus] = useState(null);
  const token = localStorage.getItem("token")
  console.log('taskId ==<<>>', taskId)


  console.log('columns for task status :::', columns)


  

  // Auto-close on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowStatusDropdown(false);
      }
    };

    if (showStatusDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showStatusDropdown, setShowStatusDropdown]);

  // Handle status change
  const handleStatusClick = async (newStatus) => {
    console.log('newStatus ==<<<>>', newStatus)
    try {
      setLoadingStatus(newStatus);
      await onStatusChange(newStatus); 
      setShowStatusDropdown(false);
    } catch (error) {
      console.error("Status update failed:", error);
      Swal.fire("Error", "Failed to update task status", "error");
    } finally {
      setLoadingStatus(null);
    }
  };
  

  return (
    showStatusDropdown && (
      <div
        ref={dropdownRef}
        className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 animate-in fade-in slide-in-from-top-2"
      >
        <div className="p-2">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => handleStatusClick(option.value)}
              disabled={loadingStatus === option.value}
              className={`w-full flex items-center gap-3 p-3 rounded-lg text-sm transition-colors ${
                status === option.value
                  ? "bg-blue-50 text-blue-700 font-semibold"
                  : "hover:bg-gray-100 text-gray-700"
              } ${loadingStatus === option.value ? "opacity-50 cursor-wait" : ""}`}
            >
              <div className="w-3 h-3 bg-blue-500 rounded-full flex-shrink-0" />
              {option.label}
              {loadingStatus === option.value ? (
                <Loader2 className="ml-auto w-4 h-4 animate-spin text-blue-500" />
              ) : (
                status === option.value && (
                  <Check className="w-4 h-4 text-blue-600 ml-auto" />
                )
              )}
            </button>
          ))}
        </div>
      </div>
    )
  );
};

export default TaskStatusDropdown;
