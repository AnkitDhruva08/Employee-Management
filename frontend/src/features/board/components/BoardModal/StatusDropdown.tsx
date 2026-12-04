"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  ChevronDown,
} from "lucide-react";


import TaskStatusDropdown from "@/features/board/components/BoardModal/TaskStatusDropdown";
const StatusDropdown = ({
    statusOptions,
    currentStatus,
    showStatusDropdown,
    setShowStatusDropdown,
    statusDropdownRef,
    task,
    columns,
    updateTaskStatus,
    onStatusChange
  }: any) => {

    return(
        <div className="relative" ref={statusDropdownRef}>
      <button
        onClick={() => setShowStatusDropdown((prev) => !prev)}
        className="w-full flex items-center gap-3 p-3 bg-white border border-gray-300 rounded-lg hover:border-gray-400 transition-all text-gray-700"
      >
        <div className="w-3 h-3 bg-blue-500 rounded-full flex-shrink-0" />
        <span className="font-medium text-gray-900 flex-1 text-left">
        {currentStatus?.label || "No status"}
        </span>
        <ChevronDown className="w-4 h-4 text-gray-600" />
      </button>
  
      <TaskStatusDropdown
        showStatusDropdown={showStatusDropdown}
        setShowStatusDropdown={setShowStatusDropdown}
        statusOptions={statusOptions}
        status={task.status}
        taskId={task.id}
        columns={columns}
        updateTaskStatus={updateTaskStatus}
        onStatusChange={onStatusChange}
      />
    </div>
    )
  }
    


export default StatusDropdown;