import React from "react";

const AssigneeAvatarStack = ({ task, employees }: any) => {
  const assignedEmployeeDetails = task.assignee
    ? task.assignee.map((id) => employees.find((e) => e.id === id)).filter(Boolean)
    : [];

  const visibleAssignees = assignedEmployeeDetails.slice(0, 3);
  const hiddenCount = assignedEmployeeDetails.length - visibleAssignees.length;

  return (
    <div className="flex items-center -space-x-2">
      {visibleAssignees.map((user, index) => (
        <div
          key={user.id}
          className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white transition-transform hover:scale-110"
          style={{ zIndex: 10 - index }}
          title={user.username}
        >
          {user.username[0].toUpperCase()}
        </div>
      ))}
      {hiddenCount > 0 && (
        <div
          className="w-6 h-6 rounded-full bg-slate-100 text-slate-500 border border-slate-200 flex items-center justify-center text-[10px] font-bold ring-2 ring-white"
          title={`+${hiddenCount} more assignees`}
        >
          +{hiddenCount}
        </div>
      )}
      {assignedEmployeeDetails.length === 0 && (
        <span className="text-[10px] font-semibold text-slate-400 italic">Unassigned</span>
      )}
    </div>
  );
};

export default AssigneeAvatarStack;