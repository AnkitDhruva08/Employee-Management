import React, { useContext } from "react";
import { BoardContext } from "@/features/board/context/BoardContext";
import Sidebar from "@/shared/layouts/Sidebar";

// The shared Sidebar already handles its own mobile drawer.
const KanbanSidebar = () => {
  const { quickLinks } = useContext(BoardContext);
  return <Sidebar quickLinks={quickLinks} />;
};

export default KanbanSidebar;
