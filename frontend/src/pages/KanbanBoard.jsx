import React, {useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";

import {
    Plus,
  } from "lucide-react";
  
import Header from "../components/header/Header";
import Sidebar from "../components/sidebar/Sidebar";
import {
    fetchDashboard,
    fetchProjects,
    fetchProjectSidebar,
    fetchEmployees,
    fetchProjectById,
    fetchProjectDropdown,
    fetchDashboardLink,
  } from "../utils/api";

//   kanban board 
import InlineColumnInput from "../components/board/InlineColumnInput";

const KanbanBoard = () => { 
    const [quickLinks, setQuickLinks] = useState([]);
    const [dashboardData, setDashboardData] = useState(null);
    const [columns, setColumns] = useState([]);
    const [isAddColumnOpen, setIsAddColumnOpen] = useState(false);
    const token = localStorage.getItem("token");
    const roleId = parseInt(localStorage.getItem("role_id"));
    const isCompany = localStorage.getItem("is_company");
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


    const handleAddColumn = (name) => {
        // Directly update state (no API call)
        setColumns((prev) => [
          ...prev,
          {
            id: Date.now(), // unique ID for demo
            name: name,
            tasks: [], // empty task list for new column
          },
        ]);
        setIsAddColumnOpen(false);
      };
      


    return(
        <div className="flex h-screen bg-gray-100 overflow-hidden">
      <aside className="bg-gray-800 text-white w-64 p-6 h-screen overflow-y-auto">
     
        <Sidebar quickLinks={quickLinks} />
      </aside>

      <div className="flex flex-col flex-1">
        <Header title={HeaderTitle} />

        <main className="flex-1 overflow-y-auto p-6">
        <div className="p-6">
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
              <InlineColumnInput
                onSubmit={handleAddColumn}
                onCancel={() => setIsAddColumnOpen(false)}
              />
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
            </div>
          
          </main>
      </div>
    </div>
    )
}

export default KanbanBoard;