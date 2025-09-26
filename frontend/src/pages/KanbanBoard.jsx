import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "../components/header/Header";
import NavigationTabs from "../components/board/NavigationTabs";
import KanbanSidebar from "../components/board/KanbanSidebar";
import TaskList from "../components/board/TaskList";
import BoardControls from "../components/board/BoardControls";
import FilterSection from "../components/board/FilterSection";
import KanbanBoardView from "../components/board/KanbanBoardView";

import { BoardProvider } from "../utils/context/BoardContext";
import { fetchProjectById } from "../utils/api";

const KanbanBoardContent = () => {
  const { id } = useParams();
  const [activeView, setActiveView] = useState("Board");
  const [headerTitle, setHeaderTitle] = useState("")
  const HeaderTitle = "Kanban Board";
  const token = localStorage.getItem('token');
 
  const loadProject = async () => {
    try {
      const projectData = await fetchProjectById(token, id);
      console.log('projectData ==<<>>', projectData);
      setHeaderTitle(projectData.project_name);
    } catch (e) {
      console.log('error fetching project', e);
    }
  };

  useEffect(() => {
    loadProject()
  }, [token])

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
          {/* Pass state and setter to NavigationTabs */}
          <NavigationTabs
            activeView={activeView}
            setActiveView={setActiveView}
          />

          {/* Conditional rendering */}
          {activeView === "List" && <TaskList />}
          {activeView === "Board" && (
            <main className="">
              <div className="bg-gray-50">
                {/* Header */}
                <div className="bg-white border-b border-gray-200">
                  <div>
                    {/* Controls */}
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <FilterSection />
                        <BoardControls />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Kanban Board */}
              <KanbanBoardView />
            </main>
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
