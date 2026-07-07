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
          className="text-white bg-slate-800 p-3 rounded-xl shadow-lg hover:bg-slate-700 transition"
        >
          ☰
        </button>
      </div>

      {/* Overlay for mobile */}
      <div
        className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 transition-opacity lg:hidden
        ${sidebarOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* Mobile Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white p-6 z-50 transform transition-transform lg:hidden shadow-2xl
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-sm font-black tracking-tight text-white">Menu</h2>
          <button
            onClick={() => setSidebarOpen(false)}
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-slate-700/50 border border-slate-600 text-slate-300 hover:border-red-400 hover:text-red-400 transition text-lg font-bold"
          >
            ×
          </button>
        </div>
        <Sidebar quickLinks={quickLinks} />
      </aside>

      {/* Desktop Sidebar */}
        <Sidebar quickLinks={quickLinks} />
    </>
  );
};

export default KanbanSidebar;