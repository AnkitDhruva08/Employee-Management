// components/kanban/TaskConfig.js
import { List, Layout, Users, FileText, BarChart3, Calendar1Icon, ListTree, Notebook, FormInput, Plus } from "lucide-react";

export const navItems = [
  { name: "Board", icon: Layout },
  { name: "List", icon: List },
  { name: "Calendar", icon: Calendar1Icon },
  { name: "Timeline", icon: ListTree },
  { name: "Pages", icon: Notebook },
  { name: "Forms", icon: FormInput },
];

export const priorityColors = {
  high: 'bg-red-100 text-red-800',
  medium: 'bg-orange-100 text-orange-800',
  low: 'bg-green-100 text-green-800',
};

export const  priorityOptions = [
  {
    value: "high",
    label: "High",
    color: "bg-red-50 text-red-700",
    icon: "🔴",
  },
  {
    value: "medium",
    label: "Medium",
    color: "bg-orange-50 text-orange-700",
    icon: "🟡",
  },
  {
    value: "low",
    label: "Low",
    color: "bg-green-50 text-green-700",
    icon: "🟢",
  },
];


export  const assigneeOptions = [
  {
    id: "1",
    name: "John Doe",
    avatar: "JD",
    email: "john@example.com",
    color: "bg-blue-500",
  },
  {
    id: "2",
    name: "Jane Smith",
    avatar: "JS",
    email: "jane@example.com",
    color: "bg-purple-500",
  },
  {
    id: "3",
    name: "Mike Johnson",
    avatar: "MJ",
    email: "mike@example.com",
    color: "bg-green-500",
  },
  {
    id: "4",
    name: "Sarah Wilson",
    avatar: "SW",
    email: "sarah@example.com",
    color: "bg-pink-500",
  },
];



export const getPriorityClasses = (priority) => {
  switch (priority) {
    case "high": return "bg-red-100 text-red-700";
    case "medium": return "bg-yellow-100 text-yellow-700";
    case "low": return "bg-green-100 text-green-700";
    default: return "bg-gray-100 text-gray-700";
  }
};