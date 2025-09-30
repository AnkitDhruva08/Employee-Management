import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Header from "../components/header/Header";
import NavigationTabs from "../components/board/NavigationTabs";
import KanbanSidebar from "../components/board/KanbanSidebar";
import TaskList from "../components/board/TaskList";
import BoardControls from "../components/board/BoardControls";
import FilterSection from "../components/board/FilterSection";
import KanbanBoardView from "../components/board/KanbanBoardView";
import TaskModal from "../components/board/TaskModal";

import { BoardProvider } from "../utils/context/BoardContext";
import { fetchProjectById } from "../utils/api";

const KanbanBoardContent = () => {
  const { id } = useParams();
  const token = localStorage.getItem("token");

  const [activeView, setActiveView] = useState("Board");
  const [headerTitle, setHeaderTitle] = useState("");
  const [taskModal, setTaskModal] = useState(null);

  // Load project data
  const loadProject = async () => {
    try {
      const projectData = await fetchProjectById(token, id);
      setHeaderTitle(projectData.project_name);
    } catch (e) {
      console.error("Error fetching project:", e);
    }
  };

  useEffect(() => {
    loadProject();
  }, [token, id]);

  return (
    <div className="w-full min-h-screen flex flex-col lg:flex-row bg-gray-50">
      <KanbanSidebar />

      <div className="flex-1 flex flex-col">
        {/* Header */}
        <Header
          title={
            <div className="text-center sm:text-left">
              <span className="block text-2xl font-bold bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-transparent bg-clip-text">
                Project: {headerTitle}
              </span>
              <span className="text-sm text-blue-400 tracking-wide">
                ✦ Kanban Board ✦
              </span>
            </div>
          }
        />

        {/* Main Content */}
        <main className="flex-1 overflow-x-auto mt-2 p-4">
          <NavigationTabs activeView={activeView} setActiveView={setActiveView} />

          {activeView === "List" && <TaskList />}

          {activeView === "Board" && (
            <div>
              {/* Board Controls */}
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                <FilterSection />
                <BoardControls />
              </div>

              {/* Kanban Board */}
              <KanbanBoardView setTaskModal={setTaskModal} />

              {/* Task Modal */}
              {taskModal && (
                <TaskModal
                  task={taskModal}
                  onClose={() => setTaskModal(null)}
                />
              )}
            </div>
          )}

          {activeView === "Calendar" && <div>Calendar View</div>}
          {activeView === "Timeline" && <div>Timeline View</div>}
          {activeView === "Pages" && <div>Pages View</div>}
          {activeView === "Forms" && <div>Forms View</div>}
        </main>
      </div>
    </div>
  );
};

const KanbanBoard = () => (
  <BoardProvider>
    <KanbanBoardContent />
  </BoardProvider>
);

export default KanbanBoard;
