import React, { useState, useEffect, useContext } from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Header from "../components/header/Header";
import Sidebar from "../components/sidebar/Sidebar";
import InlineColumnInput from "../components/board/InlineColumnInput";
import { fetchDashboardLink, fetchDashboard } from "../utils/api";
import { BoardContext, BoardProvider } from "../utils/context/BoardContext";
const KanbanBoardContent = () => {
  const [quickLinks, setQuickLinks] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [isAddColumnOpen, setIsAddColumnOpen] = useState(false);
  const token = localStorage.getItem("token");
  const { columns } = useContext(BoardContext);

  const Navigate = useNavigate();
  const HeaderTitle = "Kanban Board";

  useEffect(() => {
    const fetchLinks = async () => {
      if (token) {
        const links = await fetchDashboardLink(token);
        setQuickLinks(links);
      }
    };

    const fetchDashboardData = async () => {
      if (token) {
        const data = await fetchDashboard(token);
        setDashboardData(data);
      }
    };

    fetchLinks();
    fetchDashboardData();
  }, [token]);

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <aside className="bg-gray-800 text-white w-64 p-6 h-screen overflow-y-auto">
        <Sidebar quickLinks={quickLinks} />
      </aside>

      <div className="flex flex-col flex-1">
        <Header title={HeaderTitle} />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex gap-6 overflow-x-auto">
            {/* Kanban Columns */}
            <div className="flex space-x-4 overflow-x-auto pb-4">
              {columns.map((col) => (
                <div
                  key={col.id}
                  className="w-64 p-4 bg-white rounded-lg shadow flex-shrink-0"
                >
                  <h3 className="text-md font-semibold mb-2 text-gray-800">
                    {col.name}
                  </h3>
                </div>
              ))}
            </div>

            {/* Add Column */}
            <div className="flex-shrink-0 w-80">
              {isAddColumnOpen ? (
                <InlineColumnInput />
              ) : (
                <button
                  onClick={() => setIsAddColumnOpen(true)}
                  className="border border-gray-700 p-2 rounded text-gray-700 hover:bg-gray-100 flex items-center justify-center w-10 h-10"
                >
                  <Plus className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

// Wrap the board with BoardProvider
const KanbanBoard = () => {
  return (
    <BoardProvider>
      <KanbanBoardContent />
    </BoardProvider>
  );
};

export default KanbanBoard;
