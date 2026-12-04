import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useContext,
} from "react";
import { useParams } from "react-router-dom";
import { MessageSquare, AlertCircle, Trash2, Calendar, Tags, CheckCircle } from "lucide-react";
import ModalHeader from "@/features/board/components/BoardModal/ModalHeader";
import TitleEditor from "@/features/board/components/BoardModal/TitleEditor";
import DescriptionEditor from "@/features/board/components/BoardModal/DescriptionEditor";
import StatusDropdown from "@/features/board/components/BoardModal/StatusDropdown";
import AssigneeDropdown from "@/features/board/components/BoardModal/AssigneeDropdown";
import PriorityDropdown from "@/features/board/components/BoardModal/PriorityDropdown";
import DueDatePicker from "@/features/board/components/BoardModal/DueDatePicker";
import TagsManager from "@/features/board/components/BoardModal/TagsManager";
import Timestamps from "@/features/board/components/BoardModal/Timestamps";
import ActivityFeed from "@/features/board/components/BoardModal/ActivityFeed";
import ActivityTabs from "@/features/board/components/BoardModal/ActivityTabs";
import CommentInput from "@/features/board/components/BoardModal/CommentInput";
import { fetchKanbanColumn, fetchKanbanTaskById, fetchEmployees } from "@/shared/api";
import { priorityOptions } from "@/features/board/components/TaskConfig";
import { toast } from "@/shared/components/feedback/Toast";

// Context Central Workspace Management
import { BoardContext } from "@/features/board/context/BoardContext";

import { BACKEND_URL } from "@/config";

const TaskModal = ({ task, modalRef }: any) => {
  const { id } = useParams();
  const { setTaskModal } = useContext(BoardContext);
  const taskId = task.id;

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState("");
  const [assignee, setAssignee] = useState<any[]>([]);
  const [tags, setTags] = useState(task.tags || []);
  const [status, setStatus] = useState(task.status);
  
  // Structured Infrastructure State
  const [columns, setColumns] = useState<any[]>([]);
  const [statusOptions, setStatusOptions] = useState<any[]>([]);
  const [createdBy, setCreatedBy] = useState("");
  const [updatedBy, setUpdatedBy] = useState("");
  const [createdAt, setCreatedAt] = useState(task.created_at || "");
  const [updatedAt, setUpdatedAt] = useState(task.updated_at || "");

  // Clean Core UI Toggles
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [newTag, setNewTag] = useState<any[]>([]);
  const [comment, setComment] = useState("");
  const [commentsData, setCommentsData] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("comments");
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [employeeList, setEmployeeList] = useState<any[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);

  // Focus & Click-Containment Interaction Anchors
  const titleInputRef = useRef<any>(null);
  const descriptionTextareaRef = useRef<any>(null);
  const priorityDropdownRef = useRef<any>(null);
  const assigneeDropdownRef = useRef<any>(null);
  const statusDropdownRef = useRef<any>(null);

  const token = localStorage.getItem("token");

  // Load contextual task and workspace data maps
  const loadData = async (activeToken, boardId) => {
    try {
      const columnsData = await fetchKanbanColumn(activeToken, boardId);
      setColumns(columnsData || []);
      const employees = await fetchEmployees(activeToken);
      setEmployeeList(employees || []);

      const taskData = await fetchKanbanTaskById(activeToken, taskId);
      setDescription(taskData.description || "");
      setTitle(taskData.title || "");
      setPriority(taskData.priority || "medium");
      setDueDate(taskData.due_date?.slice(0, 10) || "");
      setAssignee(taskData.assignee || []);
      setTags(taskData.tags || []);
      setCreatedBy(taskData.created_by_name || "");
      setCreatedAt(taskData.created_at || "");
      setUpdatedAt(taskData.updated_at || "");
      setCommentsData(taskData.comments || []);
      setUpdatedBy(taskData.updated_by_name || "");

      const options = columnsData.map((col) => ({
        id: col.id,
        value: col.column_name,
        label: col.column_name,
      }));
      setStatusOptions(options);
    } catch (error) {
      console.error("Failed to fetch data map:", error);
      toast.error("Data Synch Failure", "Unable to correctly map pipeline tasks to the structural board matrix.");
    }
  };

  useEffect(() => {
    if (!id || !token) return;
    loadData(token, id);
  }, [id, token]);

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    if (isEditingDescription && descriptionTextareaRef.current) {
      descriptionTextareaRef.current.focus();
    }
  }, [isEditingDescription]);

  // Handle Description Submissions safely via standard Toast alerts
  const handleDescriptionSave = async () => {
    if (!description.trim()) {
      toast.error("Validation Guard", "Scope definition logs and descriptions cannot be empty blocks.");
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/api/kanban-tasks/task/${task.id}/`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ description: description.trim() }),
      });

      if (!response.ok) {
        toast.error("Save Interrupted", "Server verification rejected description parameter updates.");
        return;
      }

      toast.success("Description Synchronized", "Task execution guidelines updated successfully.");
      setIsEditingDescription(false);
    } catch (error) {
      console.error("Error saving description:", error);
      toast.error("Pipeline Sync Error", "An infrastructure connection timeout occurred during storage operations.");
    }
  };

  // Modern Comment Matrix Dispatch
  const handleCommentSubmit = async () => {
    if (!comment.trim()) {
      toast.error("Validation Guard", "Audit log annotations and comment lines cannot be blank string logs.");
      return;
    }

    try {
      const response = await fetch(`${BACKEND_URL}/api/kanban-tasks/task/${taskId}/`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ comments: [{ text: comment.trim() }] }),
      });

      if (!response.ok) throw new Error("Failed to append communication comment.");

      const data = await response.json();
      toast.success("Comment Dispatched", "Feedback appended cleanly to runtime activity logs.");

      const newComment = data.comments[data.comments.length - 1];
      setCommentsData((prev) => [...prev, newComment]);
      setComment("");
    } catch (error) {
      console.error("Error writing comment:", error);
      toast.error("Feedback Dispatch Error", error.message || "Could not append comment logs.");
    }
  };

  const handleReplySubmit = async (commentId, replyText) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/tasks/${taskId}/comments/${commentId}/reply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reply_text: replyText }),
      });

      if (!res.ok) {
        const data = await res.json();
        console.error("Reply transaction rejected:", data.detail);
      }
    } catch (error) {
      console.error("Request failed downstream:", error);
    }
  };

  const getPriorityOption = useCallback((priorityValue) => {
    return priorityOptions.find((p) => p.value === priorityValue) || priorityOptions[1];
  }, []);

  const getCurrentStatusOption = useCallback(
    (statusValue) => {
      return (
        statusOptions.find((s) => s.value === statusValue) ||
        (statusOptions.length > 0 ? statusOptions[0] : { value: statusValue, label: statusValue })
      );
    },
    [statusOptions]
  );

  const updateTaskStatus = async (targetTaskId, newStatus, columnId) => {
    const activeToken = localStorage.getItem("token");
    try {
      const response = await fetch(`${BACKEND_URL}/api/kanban-tasks/task/${targetTaskId}/`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${activeToken}`,
        },
        body: JSON.stringify({ status: newStatus, column_id: columnId }),
      });

      if (!response.ok) throw new Error("Matrix re-allocation sequence failed.");

      toast.success("Board Coordinates Updated", `Task successfully reassigned to ${newStatus}.`);
      return true;
    } catch (error) {
      toast.error("Status Mutation Interrupted", error.message || "Failed to update target column parameters.");
      return false;
    }
  };

  // Prompt-free inline inline configuration instead of raw windows
  const deleteTask = async (targetTaskId) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/delete/task/${targetTaskId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const error = await response.json();
        toast.error("Destruction Interrupted", error.detail || "Server rejected task destruction flags.");
        return;
      }

      setColumns((prev) =>
        prev.map((col) => ({
          ...col,
          tasks: col.tasks.filter((t) => t.id !== targetTaskId),
        }))
      );
      setTaskModal(null);
      toast.success("Workspace Record Expunged", "Task record successfully wiped clean from the cluster database.");
    } catch (error) {
      console.error("Delete structural failure:", error);
      toast.error("Destruction Critical Fault", "A cluster execution error occurred during deep data sweeps.");
    }
  };

  const handleStatusChange = async (newStatusValue) => {
    const column = columns.find((c) => c.column_name === newStatusValue);
    if (!column) return;

    const success = await updateTaskStatus(task.id, newStatusValue, column.id);
    if (success) {
      setStatus(newStatusValue);
      setShowStatusDropdown(false);
    }
  };

  // Dropdown containment listener
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (priorityDropdownRef.current && !priorityDropdownRef.current.contains(event.target)) {
        setShowPriorityDropdown(false);
      }
      if (assigneeDropdownRef.current && !assigneeDropdownRef.current.contains(event.target)) {
        setShowAssigneeDropdown(false);
      }
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target)) {
        setShowStatusDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentStatus = getCurrentStatusOption(status);
  const handleClose = () => window.location.reload();

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
      <div
        ref={modalRef}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden border border-slate-100"
      >
        {/* Dynamic Context Header */}
        <div className="shrink-0">
          <ModalHeader task={task} onDelete={deleteTask} onClose={handleClose} />
        </div>

        {/* Multi-Column Workspace Core */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* Main Structural Input Canvas (Left Column) */}
          <div className="flex-1 p-8 overflow-y-auto space-y-8 bg-white">
            {/* Title Block */}
            <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl transition-all hover:bg-slate-50/80">
              <TitleEditor
                title={title}
                setTitle={setTitle}
                isEditing={isEditingTitle}
                setIsEditing={setIsEditingTitle}
                inputRef={titleInputRef}
                originalTitle={task.title}
                task={task}
              />
            </div>

            {/* Scope Guidelines/Description */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-blue-500" />
                Execution Guidelines & Context Scope
              </h3>
              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm bg-white hover:border-slate-300 transition-all">
                <DescriptionEditor
                  description={description}
                  setDescription={setDescription}
                  isEditing={isEditingDescription}
                  setIsEditing={setIsEditingDescription}
                  textareaRef={descriptionTextareaRef}
                  onSave={handleDescriptionSave}
                  originalDescription={task.description || ""}
                />
              </div>
            </div>

            {/* Activity Stream Infrastructure Section */}
            <div className="border-t border-slate-100 pt-6 space-y-4">
              <ActivityTabs activeTab={activeTab} setActiveTab={setActiveTab} />
              
              <div className="bg-slate-50/50 p-5 border border-slate-200/60 rounded-xl space-y-4">
                <CommentInput
                  comment={comment}
                  setComment={setComment}
                  handleCommentSubmit={handleCommentSubmit}
                  commentsData={commentsData || []}
                  handleReplySubmit={handleReplySubmit}
                />
                <div className="pt-2 border-t border-slate-200/40">
                  <ActivityFeed
                    createdBy={createdBy}
                    updatedBy={updatedBy}
                    createdAt={createdAt}
                    updatedAt={updatedAt}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Context Control Panel (Right Sidebar) */}
          <div className="w-80 border-l border-slate-200/80 bg-slate-50/80 p-6 overflow-y-auto flex-shrink-0 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200/60">
                <AlertCircle className="w-4 h-4 text-slate-400" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                  Parameter Controls
                </h3>
              </div>

              {/* Status Section */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Pipeline Status
                </label>
                <StatusDropdown
                  statusOptions={statusOptions}
                  currentStatus={currentStatus}
                  showStatusDropdown={showStatusDropdown}
                  setShowStatusDropdown={setShowStatusDropdown}
                  statusDropdownRef={statusDropdownRef}
                  task={task}
                  columns={columns}
                  updateTaskStatus={updateTaskStatus}
                  onStatusChange={handleStatusChange}
                />
              </div>

              {/* Assignee Control */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Assigned Workspace Resource
                </label>
                <AssigneeDropdown
                  taskId={task.id}
                  assignee={assignee}
                  setAssignee={setAssignee}
                  showAssigneeDropdown={showAssigneeDropdown}
                  setShowAssigneeDropdown={setShowAssigneeDropdown}
                  assigneeDropdownRef={assigneeDropdownRef}
                  employeeList={employeeList}
                />
              </div>

              {/* Priority Control Matrix */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Execution Severity Flag
                </label>
                <PriorityDropdown
                  priority={priority}
                  setPriority={setPriority}
                  showPriorityDropdown={showPriorityDropdown}
                  setShowPriorityDropdown={setShowPriorityDropdown}
                  priorityDropdownRef={priorityDropdownRef}
                  getPriorityOption={getPriorityOption}
                  taskId={task.id}
                />
              </div>

              {/* Target Complete Timelines */}
              <div className="space-y-1.5 p-3 bg-white border border-slate-200/60 rounded-xl shadow-sm">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-blue-500" />
                  Target Timeline Window
                </div>
                <DueDatePicker dueDate={dueDate} setDueDate={setDueDate} taskId={task.id} />
              </div>

              {/* Tags Infrastructure */}
              <div className="space-y-1.5 p-3 bg-white border border-slate-200/60 rounded-xl shadow-sm">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  <Tags className="w-3.5 h-3.5 text-indigo-500" />
                  Functional Label Flags
                </div>
                <TagsManager tags={tags} setTags={setTags} newTag={newTag} setNewTag={setNewTag} />
              </div>
            </div>

            {/* Micro Metadata Timestamps Footnote */}
            <div className="mt-8 pt-4 border-t border-slate-200/60">
              <Timestamps createdAt={createdAt} updatedAt={updatedAt} />
              
              {/* Prompt-Free Inline Danger Workspace Anchor */}
              {!isDeleting ? (
                <button
                  type="button"
                  onClick={() => setIsDeleting(true)}
                  className="w-full mt-4 h-9 flex items-center justify-center gap-2 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-100 rounded-lg hover:bg-rose-100 transition-all duration-200"
                >
                  <Trash2 size={13} /> Expung Task Context
                </button>
              ) : (
                <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-2 animate-fade-in">
                  <p className="text-[11px] font-bold text-rose-800 text-center leading-normal">
                    Confirm deletion? Data cannot be restored.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setIsDeleting(false)}
                      className="h-7 text-[10px] font-bold bg-white border border-slate-200 text-slate-600 rounded-md hover:bg-slate-50 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="h-7 text-[10px] font-bold bg-rose-600 text-white rounded-md hover:bg-rose-700 shadow-sm transition-all"
                    >
                      Expunge
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default TaskModal;