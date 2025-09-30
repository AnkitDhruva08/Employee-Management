import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useContext,
} from "react";
import Swal from "sweetalert2";
import { useParams } from "react-router-dom";
import { MessageSquare, AlertCircle } from "lucide-react";
import ModalHeader from "./BoardModal/ModalHeader";
import TitleEditor from "./BoardModal/TitleEditor";
import DescriptionEditor from "./BoardModal/DescriptionEditor";
import StatusDropdown from "./BoardModal/StatusDropdown";
import AssigneeDropdown from "./BoardModal/AssigneeDropdown";
import PriorityDropdown from "./BoardModal/PriorityDropdown";
import DueDatePicker from "./BoardModal/DueDatePicker";
import TagsManager from "./BoardModal/TagsManager";
import Timestamps from "./BoardModal/Timestamps";
import ActivityFeed from "./BoardModal/ActivityFeed";
import ActivityTabs from "./BoardModal/ActivityTabs";
import CommentInput from "./BoardModal/CommentInput";
import {
  fetchKanbanColumn,
  fetchKanbanTaskById,
  fetchEmployees,
} from "../../utils/api";
import { priorityOptions } from "./TaskConfig";

// context store cetral management
import { BoardContext } from "../../utils/context/BoardContext";

// ==================== Main Component ====================

const TaskModal = ({ task, modalRef }) => {
  const { id } = useParams();

  const { setTaskModal } = useContext(BoardContext);
  const taskId = task.id;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState("");
  const [assignee, setAssignee] = useState([]);

  const [tags, setTags] = useState(task.tags || []);
  const [status, setStatus] = useState(task.status);
  const [columns, setColumns] = useState([]);
  const [statusOptions, setStatusOptions] = useState([]);
  const [createdBy, setCreatedBy] = useState("");
  const [updatedBy, setUpdatedBy] = useState("");
  const [createdAt, setCreatedAt] = useState(task.created_at || "");
  const [updatedAt, setUpdatedAt] = useState(task.updated_at || "");

  // UI state
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [newTag, setNewTag] = useState([]);
  const [comment, setComment] = useState("");
  const [commentsData, setCommentsData] = useState([]);
  const [activeTab, setActiveTab] = useState("comments");
  const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [employeeList, setEmployeeList] = useState([]);

  // Refs for input focus and dropdown closing
  const titleInputRef = useRef(null);
  const descriptionTextareaRef = useRef(null);
  const priorityDropdownRef = useRef(null);
  const assigneeDropdownRef = useRef(null);
  const statusDropdownRef = useRef(null);

  const token = localStorage.getItem("token");

  // Load data including columns and status options
  const loadData = async (token, id) => {
    try {
      const columnsData = await fetchKanbanColumn(token, id);
      setColumns(columnsData || []);
      const employees = await fetchEmployees(token);
      setEmployeeList(employees || []);

      const taskData = await fetchKanbanTaskById(token, taskId);
      setDescription(taskData[0].description || "");
      setTitle(taskData[0].title || "");
      setPriority(taskData[0].priority || "medium");
      setDueDate(taskData[0].due_date?.slice(0, 10) || "");

      setAssignee(taskData[0].assignee || []);
      setTags(taskData[0].tags || []);
      setCreatedBy(taskData[0].created_by_name || "");
      setCreatedAt(taskData[0].created_at || "");
      setUpdatedAt(taskData[0].updated_at || "");
      setCommentsData(taskData[0].comments || []);

      setUpdatedBy(taskData[0].updated_by_name || "");

      // Setup statusOptions from columns
      const options = columnsData.map((col) => ({
        id: col.id,
        value: col.column_name,
        label: col.column_name,
      }));
      setStatusOptions(options);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      Swal.fire("Error", "Failed to load board data", "error");
    }
  };

  useEffect(() => {
    if (!id || !token) return;
    loadData(token, id);
  }, [id, token]);

  // Effect for focusing inputs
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

  // Handle description update
  const handleDescriptionSave = async () => {
    if (!description.trim()) {
      Swal.fire("Warning", "Description cannot be empty", "warning");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8000/api/kanban-tasks/task/${task.id}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ description: description.trim() }),
        }
      );

      if (!response.ok) {
        Swal.fire("Error", "Failed to update description", "error");
        return;
      }

      console.log("Description saved successfully:", description);
      Swal.fire({
        toast: true,
        icon: "success",
        title: "Description updated",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false,
      });

      setIsEditingDescription(false);
    } catch (error) {
      console.error("Error saving description:", error);
      Swal.fire("Error", "Something went wrong", "error");
    }
  };

  // function for handle comment submission
  const handleCommentSubmit = async () => {
    if (!comment.trim()) {
      Swal.fire("Warning", "Comment cannot be empty", "warning");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8000/api/kanban-tasks/task/${taskId}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ comments: [{ text: comment.trim() }] }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to add comment");
      }

      const data = await response.json();
      console.log("Comment added successfully:", data);

      Swal.fire({
        toast: true,
        icon: "success",
        title: "Comment added",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false,
      });

      // Append last comment to local state
      const newComment = data.comments[data.comments.length - 1];
      setCommentsData((prev) => [...prev, newComment]);

      setComment("");
    } catch (error) {
      console.error("Error adding comment:", error);
      Swal.fire("Error", error.message || "Failed to add comment", "error");
    }
  };

  // function for submit reply
  const handleReplySubmit = async (commentId, replyText) => {
    console.log("replyText ==<<>>", replyText);
    try {
      const res = await fetch(
        `http://localhost:8000/api/tasks/${taskId}/comments/${commentId}/reply`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ reply_text: replyText }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        console.log("Reply added:", data.reply);
      } else {
        console.error("Reply error:", data.detail);
      }
    } catch (error) {
      console.error("Request failed:", error);
    }
  };

  // Utility functions for getting display options
  const getPriorityOption = useCallback((priorityValue) => {
    return (
      priorityOptions.find((p) => p.value === priorityValue) ||
      priorityOptions[1]
    );
  }, []);

  const getCurrentStatusOption = useCallback(
    (statusValue) => {
      return (
        statusOptions.find((s) => s.value === statusValue) ||
        (statusOptions.length > 0
          ? statusOptions[0]
          : { value: statusValue, label: statusValue })
      );
    },
    [statusOptions]
  );

  const updateTaskStatus = async (taskId, newStatus, columnId) => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `http://localhost:8000/api/kanban-tasks/task/${taskId}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: newStatus,
            column_id: columnId,
          }),
        }
      );

      if (!response.ok) throw new Error("Status update failed");

      Swal.fire({
        toast: true,
        icon: "success",
        title: "Status updated",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false,
      });

      return true;
    } catch (error) {
      Swal.fire("Error", error.message || "Failed to update status", "error");
      return false;
    }
  };

  const deleteTask = async (taskId) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "This task will be deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });

    if (confirm.isConfirmed) {
      try {
        const response = await fetch(
          `http://localhost:8000/api/delete/task/${taskId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          const error = await response.json();
          console.error("Error deleting task:", error);
          Swal.fire("Error", error.detail || "Failed to delete task", "error");
          return;
        }

        setColumns((prevColumns) =>
          prevColumns.map((col) => ({
            ...col,
            tasks: col.tasks.filter((task) => task.id !== taskId),
          }))
        );
        setTaskModal(null);
        Swal.fire("Deleted!", "Task has been deleted.", "success");
      } catch (error) {
        console.error("Delete failed:", error);
        Swal.fire("Error", "Something went wrong while deleting!", "error");
      }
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

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        priorityDropdownRef.current &&
        !priorityDropdownRef.current.contains(event.target)
      ) {
        setShowPriorityDropdown(false);
      }
      if (
        assigneeDropdownRef.current &&
        !assigneeDropdownRef.current.contains(event.target)
      ) {
        setShowAssigneeDropdown(false);
      }
      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(event.target)
      ) {
        setShowStatusDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentStatus = getCurrentStatusOption(status);

  const handleClose = () => {
    window.location.reload();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-in fade-in zoom-in-95">
      <div
        ref={modalRef}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        <ModalHeader task={task} onDelete={deleteTask} onClose={handleClose} />

        <div className="flex flex-1 overflow-hidden">
          {/* Main Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {/* Title */}
            <div className="mb-6">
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

            {/* Description */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-gray-600" />
                Description
              </h3>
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

            {/* Activity Section */}
            <div className="border-t border-gray-200 pt-6">
              <ActivityTabs activeTab={activeTab} setActiveTab={setActiveTab} />
              <CommentInput
                comment={comment}
                setComment={setComment}
                handleCommentSubmit={handleCommentSubmit}
                commentsData={commentsData || []}
                handleReplySubmit={handleReplySubmit}
              />
              <ActivityFeed
                createdBy={createdBy}
                updatedBy={updatedBy}
                createdAt={createdAt}
                updatedAt={updatedAt}
              />
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-80 border-l border-gray-200 bg-gray-50 p-6 overflow-y-auto flex-shrink-0">
            <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-gray-600" />
              Details
            </h3>

            <div className="space-y-6">
              {/* Status */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Status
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

              {/* Assignee */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Assignee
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

              {/* Priority */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Priority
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

              {/* Due Date */}
              <DueDatePicker
                dueDate={dueDate}
                setDueDate={setDueDate}
                taskId={task.id}
              />

              {/* Labels/Tags */}
              <TagsManager
                tags={tags}
                setTags={setTags}
                newTag={newTag}
                setNewTag={setNewTag}
              />

              {/* Timestamps */}
              <Timestamps createdAt={createdAt} updatedAt={updatedAt} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
