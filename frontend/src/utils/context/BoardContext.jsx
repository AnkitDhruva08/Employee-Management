import React, { createContext, useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchDashboard, fetchDashboardLink, fetchKanbanColumn, fetchTasksWithFilters } from "../api";
import Swal from "sweetalert2";

export const BoardContext = createContext();

export const BoardProvider = ({ children }) => {
  // ================== Dashboard States ==================
  const { id } = useParams();
  const [quickLinks, setQuickLinks] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const HeaderTitle = "Kanban Board";

  const token = localStorage.getItem("token");

  // ================== Kanban States ==================
  const [columns, setColumns] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState("Board");
  const [filterOpen, setFilterOpen] = useState(false);
  const [groupBy, setGroupBy] = useState("Status");
  const [draggedTask, setDraggedTask] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const [hoveredColumn, setHoveredColumn] = useState(null);
  const [isAddingTask, setIsAddingTask] = useState(null);
  const [editingColumn, setEditingColumn] = useState(null);
  const [taskModal, setTaskModal] = useState(null);
  const [isAddColumnOpen, setIsAddColumnOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState(null);
  const [selectedPriority, setSelectedPriority] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [selectedWorkType, setSelectedWorkType] = useState(null);
  const [selectedLabel, setSelectedLabel] = useState(null);

  // ==================  Data (fallback) ==================

  const loadData = async () => {
    try {
      if (!token) return;
  
      // Fetch quick links and dashboard
      const links = await fetchDashboardLink(token);
      setQuickLinks(links);
  
      const dashboard = await fetchDashboard(token);
      setDashboardData(dashboard);
  
      if (!id) return;
  
      // Fetch columns and tasks for the project
      const columnsData = await fetchKanbanColumn(token, id);
      const tasksData = await fetchTasksWithFilters(token, id);
  
  
      // Sort columns by position
      const sortedColumns = columnsData.slice().sort((a, b) => a.position - b.position);
  
      // Map columns and assign tasks
      const columnsWithTasks = sortedColumns.map((col) => ({
        id: col.id,
        name: col.column_name,
        tasks: tasksData
          ? tasksData
              .filter((task) => task.column === col.id)
              .map((task) => ({
                id: task.id,
                title: task.title,
                description: task.description || "",
                priority: task.priority || "medium",
                due_date: task.due_date || null,
                assignee: task.assignee || "",
                tags: task.tags || [],
                status: task.status || col.column_name,
              }))
          : [],
      }));
  
      setColumns(columnsWithTasks);
    } catch (e) {
      console.error("Error loading dashboard data:", e);
  
      // Fallback: set empty columns
      setColumns([]);
    }
  };
  

  useEffect(() => {
    loadData();
  }, [token, id]);


  // ================== Kanban Functions ==================


    // Toast with countdown
    const showCountdownToast = (message, seconds = 3) => {
      let countdown = seconds;
      let timerInterval;
    
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: message,
        html: `Closing in <strong>${countdown}</strong> seconds`,
        showConfirmButton: false,
        timer: countdown * 1000,
        timerProgressBar: true,
        willOpen: () => {
          const content = Swal.getHtmlContainer();
          timerInterval = setInterval(() => {
            countdown -= 1;
            if (content) content.querySelector("strong").textContent = countdown;
          }, 1000);
        },
        willClose: () => {
          clearInterval(timerInterval);
        },
      });
    };


// function for add new column 
  const addColumn = async (name) => {
    try {
      const response = await fetch("http://localhost:8000/api/kanban-columns/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          column_name: name,
          project: id,
        }),
      });
  
      if (!response.ok) {
        const error = await response.json();
        console.error("Error creating column:", error);
        showToast("Error adding column", "error");
        return;
      }
  
      const data = await response.json();
      const newColumnId = data.id || `new-col-${Date.now()}`;
  
      // Add column to state
      setColumns((prev) => [
        ...prev,
        {
          id: newColumnId,
          name: data.column_name || name,
          tasks: [],
        },
      ]);
  
      setIsAddColumnOpen(false);
      showCountdownToast("Column added successfully!", 3);
    } catch (error) {
      console.error("Request failed:", error);
  
      // Fallback: add column locally
      setColumns((prev) => [
        ...prev,
        {
          id: `local-col-${Date.now()}`,
          name,
          tasks: [],
        },
      ]);
      setIsAddColumnOpen(false);
      showToast("Column added locally due to error", "warning");
    }
  };
  
  // Generic toast without countdown
  const showToast = (message, icon = "success") => {
    Swal.fire({
      toast: true,
      position: "top-end",
      icon,
      title: message,
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
    });
  };
  
// function for rename column 
  const updateColumn = async (columnId, newName) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/kanban-columns/${columnId}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ column_name: newName }),
        }
      );
  
      if (!response.ok) {
        const error = await response.json();
        console.error("Error updating column:", error);
        showToast("Failed to update column", "error");
        return;
      }
  
      // Update column in state
      setColumns((prev) =>
        prev.map((col) =>
          col.id === columnId ? { ...col, name: newName } : col
        )
      );
  
      setEditingColumn(null);
      showCountdownToast("Column updated successfully!", 3);
    } catch (error) {
      console.error("Update failed:", error);
      showToast("Update failed due to error", "warning");
    }
  };

  // function for delete column
  const deleteColumn = async (columnId, columnName) => {
    const confirmDelete = await Swal.fire({
      icon: "warning",
      title: `Delete column "${columnName}"?`,
      text: "This action cannot be undone.",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#999",
    });

    if (!confirmDelete.isConfirmed) return;

    try {
      const response = await fetch(`http://localhost:8000/api/kanban-columns/${columnId}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        Swal.fire("Error", error.detail || "Failed to delete column", "error");
        return;
      }

      // Reload columns after deletion
      setActiveMenu(null);
      await loadData();

      Swal.fire({
        toast: true,
        icon: "success",
        title: `Column "${columnName}" deleted successfully.`,
        position: "top-end",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Delete failed:", error);
      Swal.fire("Error", "Something went wrong while deleting!", "error");
    }
  };


// function to move columns left or right
  const moveColumn = async (columnId, direction) => {
    // token: get your auth token however you store it
    const token = localStorage.getItem("token");

    // ensure current columns state is used
    const currentIndex = columns.findIndex(col => col.id === columnId);
    if (currentIndex === -1) return;

    const newIndex = currentIndex + direction;
    if (newIndex < 0 || newIndex >= columns.length) return;

    // Build updated columns array synchronously
    const updatedColumns = [...columns];
    [updatedColumns[currentIndex], updatedColumns[newIndex]] = [
      updatedColumns[newIndex],
      updatedColumns[currentIndex]
    ];

    // Immediately update UI
    setColumns(updatedColumns);

    // Build final payload (positions are zero-based index)
    const reorderedPayload = updatedColumns.map((col, idx) => ({
      id: col.id,
      position: idx
    }));

    // Build movement payload by comparing old positions (from previous `columns`) -> new positions
    const oldPositions = columns.reduce((acc, col, idx) => {
      acc[col.id] = idx;
      return acc;
    }, {});

    const movementPayload = reorderedPayload.reduce((acc, item) => {
      const old = oldPositions[item.id];
      if (old !== item.position) {
        acc.push({
          id: item.id,
          from_position: old,
          to_position: item.position
        });
      }
      return acc;
    }, []);

    try {
      console.log("Final Payload ==<<<>>", reorderedPayload);
      console.log("Movement Payload ==<<<>>", movementPayload);

      const response = await fetch("http://localhost:8000/api/kanban-columns/move/", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          columns: reorderedPayload,
          movements: movementPayload // optional, backend may ignore it if you don't need it
        })
      });

      if (!response.ok) throw new Error("Failed to update column positions");

      // optional: show success toast
      Swal.fire({
        toast: true,
        icon: "success",
        title: "Column position updated successfully",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false
      });

      // reload from server to ensure canonical order / data
      await loadData();
    } catch (err) {
      console.error("Error updating column positions:", err);
      Swal.fire("Error", "Failed to update column order", "error");
      // Optionally revert local UI if you want:
      // setColumns(columns);
    }
  };


  // function for add new task
  const addTask = async (columnId, taskData) => {
    if (!taskData.title || taskData.title.trim() === "") return;

    try {
      const response = await fetch(`http://localhost:8000/api/kanban-tasks/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: taskData.title.trim(),
          column: columnId,       
          project: id,             
          description: taskData.description || "",
          priority: taskData.priority || "low",
          due_date: taskData.due_date || null,
          assignee: taskData.assignee || [],
          tags: taskData.tags || [],
          status: taskData.status || "To Do",
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error("Error creating task:", error);
        Swal.fire("Error", error.detail || "Failed to create task", "error");
        return null;
      }

      const data = await response.json();

      const newTask = {
        id: data.id,
        title: data.title,
        description: data.description || "",
        priority: data.priority || "medium",
        due_date: data.due_date || "",
        assignee: data.assignee || "",
        tags: data.tags || [],
        status: data.status || "To Do",
      };

      setColumns((prevColumns) =>
        prevColumns.map((col) =>
          col.id === columnId ? { ...col, tasks: [...col.tasks, newTask] } : col
        )
      );

      setIsAddingTask(null);

      Swal.fire({
        toast: true,
        icon: "success",
        title: "Task added successfully",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false,
      });

      return newTask;
    } catch (error) {
      console.error("Request failed:", error);
      Swal.fire("Error", "Something went wrong while creating task", "error");
      return null;
    }
  };



  // function for delete task
  const deleteTask = async (taskId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/kanban-tasks/task/${taskId}/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        Swal.fire("Error", error.detail || "Failed to delete task", "error");
        return;
      }

      // Remove task from state
      setColumns((prev) =>
        prev.map((col) => ({
          ...col,
          tasks: col.tasks.filter((task) => task.id !== taskId),
        }))
      );

      Swal.fire({
        toast: true,
        icon: "success",
        title: "Task deleted successfully",
        timer: 1500,
        position: "top-end",
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Delete failed:", error);
      Swal.fire("Error", "Something went wrong while deleting task", "error");
    }
  }

  // function to move task between columns
  const moveTask = (taskId, fromColumnId, toColumnId) => {
    let movedTask = null;
    setColumns((prev) =>
      prev.map((col) => {
        if (col.id === fromColumnId) {
          const task = col.tasks.find((t) => t.id === taskId);
          if (task) movedTask = { ...task };
          return { ...col, tasks: col.tasks.filter((t) => t.id !== taskId) };
        }
        return col;
      })
    );

    if (movedTask) {
      setColumns((prev) =>
        prev.map((col) =>
          col.id === toColumnId
            ? {
                ...col,
                tasks: [...col.tasks, { ...movedTask, status: col.name }],
              }
            : col
        )
      );
    }
  };

    // function to update task status and column
    const updateTaskStatusAndColumn = async (task, fromColumnId, toColumnId) => {
      if (fromColumnId === toColumnId) return;
  
      const targetColumn = columns.find((col) => col.id === toColumnId);
      if (!targetColumn) {
        console.warn("No matching column found for column ID:", toColumnId);
        return;
      }
      console.log('targetColumn ==<<<>>', targetColumn)
  
      try {
        // ✅ Update backend with status + column_id
        const response = await fetch(
          `http://localhost:8000/api/kanban-tasks/task/${task.id}/`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              status: targetColumn.name,
              column_id: targetColumn.id,
            }),
          }
        );
  
        if (!response.ok) {
          const error = await response.json();
          console.error("Failed to update task:", error);
          Swal.fire("Error", "Failed to update task status.", "error");
          return;
        }
  
        const updatedTask = await response.json();
  
        // ✅ Update frontend
        setColumns((prevColumns) =>
          prevColumns.map((col) => {
            const tasks = col.tasks || [];
            if (col.id === fromColumnId) {
              return { ...col, tasks: tasks.filter((t) => t.id !== task.id) };
            }
            if (col.id === toColumnId) {
              return { ...col, tasks: [...tasks, { ...task, status: targetColumn.column_name }] };
            }
            return col;
          })
        );
        
        
  
        Swal.fire({
          toast: true,
          icon: "success",
          title: "Task  updated successfully",
          timer: 1500,
          position: "top-end",
          showConfirmButton: false,
        });
      } catch (error) {
        console.error("Error updating task:", error);
        Swal.fire("Error", "Something went wrong while updating task.", "error");
      }
    };



  // Drag and Drop
  const handleTaskDragStart = (e, task, fromColumnId) => {
    setDraggedTask({ task, fromColumnId });
    e.dataTransfer.effectAllowed = "move";
  };

  const handleTaskDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };


    // function to handle task drop
    const handleTaskDrop = (e, toColumnId) => {
      e.preventDefault();
      if (!draggedTask) return;
  
      const { task, fromColumnId } = draggedTask;
      updateTaskStatusAndColumn(task, fromColumnId, toColumnId);
      setDraggedTask(null);
    };

    
  


  // ================== Provider ==================
  return (
    <BoardContext.Provider
      value={{
        // Dashboard / Layout
        quickLinks,
        dashboardData,
        HeaderTitle,

        // Kanban State
        columns, setColumns,
        sidebarOpen, setSidebarOpen,
        activeView, setActiveView,
        filterOpen, setFilterOpen,
        groupBy, setGroupBy,
        draggedTask, setDraggedTask,
        activeMenu, setActiveMenu,
        hoveredColumn, setHoveredColumn,
        isAddingTask, setIsAddingTask,
        editingColumn, setEditingColumn,
        taskModal, setTaskModal,
        isAddColumnOpen, setIsAddColumnOpen,
        searchTerm, setSearchTerm,
        selectedAssignee, setSelectedAssignee,
        selectedPriority, setSelectedPriority,
        selectedStatus, setSelectedStatus,
        selectedWorkType, setSelectedWorkType,
        selectedLabel, setSelectedLabel,
        isOpen, setIsOpen,

        // Kanban Functions
        addColumn,
        updateColumn,
        deleteColumn,
        addTask,
        deleteTask,
        moveTask,
        moveColumn,
        handleTaskDragStart,
        handleTaskDragOver,
        handleTaskDrop,
        updateTaskStatusAndColumn
      }}
    >
      {children}
    </BoardContext.Provider>
  );
};