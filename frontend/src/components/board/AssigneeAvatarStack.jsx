import React, { useState, useEffect, useRef, useContext, useCallback } from "react";
import { useParams } from "react-router-dom";
import { MoreHorizontal, Pencil, User, Tag, Calendar, UserPlus, ListChecks } from "lucide-react";
import Swal from "sweetalert2";

const AssigneeAvatarStack = ({ task, employees }) => {
    const assignedEmployeeDetails = task.assignee
        ? task.assignee
              .map(id => employees.find(e => e.id === id))
              .filter(Boolean)
        : [];
    
    // Display up to 3 avatars, plus a count if more exist
    const visibleAssignees = assignedEmployeeDetails.slice(0, 3);
    const hiddenCount = assignedEmployeeDetails.length - visibleAssignees.length;

    return (
        <div className="flex items-center -space-x-2">
            {visibleAssignees.map((user, index) => (
                <div 
                    key={user.id}
                    className="w-7 h-7 rounded-full bg-indigo-500 text-white flex items-center justify-center text-xs font-bold ring-2 ring-white z-[100 - ${index}] transition-transform hover:scale-110"
                    title={user.username}
                >
                    {user.username[0].toUpperCase()}
                </div>
            ))}
            {hiddenCount > 0 && (
                <div 
                    className="w-7 h-7 rounded-full bg-gray-300 text-gray-700 flex items-center justify-center text-xs font-medium ring-2 ring-white"
                    title={`+${hiddenCount} more assignees`}
                >
                    +{hiddenCount}
                </div>
            )}
            {assignedEmployeeDetails.length === 0 && (
                 <span className="text-sm text-gray-500 italic">Unassigned</span>
            )}
        </div>
    );
};


export default AssigneeAvatarStack;