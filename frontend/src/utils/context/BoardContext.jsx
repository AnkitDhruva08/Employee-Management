import React, { createContext, useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { fetchDashboard, fetchDashboardLink, fetchKanbanColumn } from "../api";
import Swal from "sweetalert2";

export const BoardContext = createContext();

export const BoardProvider = ({ children }) => {
  // ================== Dashboard States ==================
  const { id } = useParams();
  console.log('project id ==<<<>>', id)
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

  // ================== Dummy Data (fallback) ==================
  const dummyColumns = [
    { id: "dummy-1", name: "To Do" },
    { id: "dummy-2", name: "In Progress" },
    { id: "dummy-3", name: "Review" },
    { id: "dummy-4", name: "Done" },
  ];

  const dummyTasks = [
    {
      id: "task-101",
      title: "Set up Kanban board",
      description: "Initialize board with dummy data",
      status: "To Do",
      assignee: "Ankit Mishra",
      priority: "high",
    },
    {
      id: "task-102",
      title: "Add drag & drop",
      description: "Enable moving tasks between columns",
      status: "In Progress",
      assignee: "Priya Sharma",
      priority: "medium",
    },
    {
      id: "task-103",
      title: "Write unit tests",
      description: "Cover BoardContext logic",
      status: "Review",
      assignee: "Ravi Verma",
      priority: "low",
    },
    {
      id: "task-104",
      title: "Deploy project",
      description: "Push to production",
      status: "Done",
      assignee: "Unassigned",
      priority: "high",
    },
  ];

  const loadData = async () => {
    try {
      if (token) {
        const links = await fetchDashboardLink(token);
        setQuickLinks(links);
  
        const data = await fetchDashboard(token);
        setDashboardData(data);
  
        if (id) {
          const columnsData = await fetchKanbanColumn(token, id);
          console.log('columnsData ::::', columnsData);
          
          // Process API columns data
          if (columnsData && Array.isArray(columnsData)) {
            const processedColumns = columnsData.map((col, index) => ({
              id: col.id || `api-col-${index}`, // Ensure unique ID
              name: col.column_name || col.name || `Column ${index + 1}`,
              tasks: col.tasks || []
            }));
            setColumns(processedColumns);
          } else {
            // Fallback to dummy data if API fails
            console.warn('No valid columns data from API, using dummy data');
            setColumns(
              dummyColumns.map((col) => ({
                ...col,
                tasks: dummyTasks.filter((task) => task.status === col.name),
              }))
            );
          }
        }
      }
    } catch (e) {
      console.error('Error loading dashboard data:', e);
      // Fallback to dummy data on error
      setColumns(
        dummyColumns.map((col) => ({
          ...col,
          tasks: dummyTasks.filter((task) => task.status === col.name),
        }))
      );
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
 // Function to delete a column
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
  setColumns(prevColumns => {
    const currentIndex = prevColumns.findIndex(col => col.id === columnId);
    const newIndex = currentIndex + direction;
    if (newIndex < 0 || newIndex >= prevColumns.length) return prevColumns;

    const updatedColumns = [...prevColumns];
    [updatedColumns[currentIndex], updatedColumns[newIndex]] = [updatedColumns[newIndex], updatedColumns[currentIndex]];
    return updatedColumns;
  });

  try {
    const reorderedPayload = columns.map((col, index) => ({
      id: col.id,
      position: index,
    }));

    console.log('reorderedPayload ==<<<>>', reorderedPayload)
    const response = await fetch("http://localhost:8000/api/kanban-columns/move/", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ columns: reorderedPayload }),
    });

    if (!response.ok) throw new Error("Failed to update column positions");

    Swal.fire({
      toast: true,
      icon: "success",
      title: "Column position updated successfully",
      timer: 1500,
      position: "top-end",
      showConfirmButton: false,
    });

    await loadData();
  } catch (err) {
    console.error("Error updating column positions:", err);
    Swal.fire("Error", "Failed to update column order", "error");
  }
};


  const addTask = (columnId, taskData) => {
    const newTask = {
      id: `task-${Date.now()}`, // Ensure unique task ID
      title: taskData.title || "Untitled Task",
      description: taskData.description || "",
      status: columns.find((c) => c.id === columnId)?.name || "To Do",
      assignee: taskData.assignee || "Unassigned",
      priority: taskData.priority || "medium",
    };

    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId ? { ...col, tasks: [...col.tasks, newTask] } : col
      )
    );
  };

  const deleteTask = (taskId) => {
    setColumns((prev) =>
      prev.map((col) => ({
        ...col,
        tasks: col.tasks.filter((task) => task.id !== taskId),
      }))
    );
  };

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
      }}
    >
      {children}
    </BoardContext.Provider>
  );
};