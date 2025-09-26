import React, { useContext } from "react";
import { BoardContext } from "../../utils/context/BoardContext";
import Sidebar from "../sidebar/Sidebar";

const KanbanSidebar = () => {
  const { sidebarOpen, setSidebarOpen, quickLinks } = useContext(BoardContext);

  return (
    <>
      {/* Mobile Sidebar Toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-white bg-gray-800 p-3 rounded-lg shadow-lg hover:bg-gray-700 transition"
        >
          ☰
        </button>
      </div>

      {/* Overlay for mobile */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity lg:hidden
        ${sidebarOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
        onClick={() => setSidebarOpen(false)}
      ></div>

      {/* Mobile Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-gray-800 text-white p-6 z-50 transform transition-transform lg:hidden shadow-xl
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Menu</h2>
          <button
            onClick={() => setSidebarOpen(false)}
            className="text-white p-2 rounded hover:bg-gray-700"
          >
            ✕
          </button>
        </div>
        <Sidebar quickLinks={quickLinks} />
      </aside>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-gray-800 text-white p-6 shadow-lg">
        <Sidebar quickLinks={quickLinks} />
      </aside>
    </>
  );
};

export default KanbanSidebar;
