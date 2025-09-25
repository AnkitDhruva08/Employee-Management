import React, { createContext, useState } from "react";

export const BoardContext = createContext();

export const BoardProvider = ({ children }) => {
  const dummyColumns = [
    { id: 1, name: "To Do" },
    { id: 2, name: "In Progress" },
    { id: 3, name: "Review" },
    { id: 4, name: "Done" },
  ];

  const [columns, setColumns] = useState(
    dummyColumns.map((col) => ({ ...col, tasks: [] }))
  );

  const addColumn = (name) => {
    setColumns((prev) => [
      ...prev,
      {
        id: Date.now(),
        name,
        tasks: [],
      },
    ]);
  };

  return (
    <BoardContext.Provider value={{ columns, addColumn, setColumns }}>
      {children}
    </BoardContext.Provider>
  );
};
