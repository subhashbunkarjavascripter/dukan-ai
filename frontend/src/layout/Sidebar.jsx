
import React from "react";
import {
  Home,
  FileText,
  Users,
  Box,
  BarChart3,
  Trash2,
  Settings,
  LogOut,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Sidebar = ({ open }) => {
  const { user, logout } = useAuth();

  const menu = [
    { name: "Dashboard", icon: <Home size={18} />, path: "/" },
    { name: "Billing", icon: <FileText size={18} />, path: "/billing" },
    { name: "Customers", icon: <Users size={18} />, path: "/customers" },
    { name: "Products", icon: <Box size={18} />, path: "/products" },
  ];

  const adminMenu = [
    { name: "Reports", icon: <BarChart3 size={18} />, path: "/reports" },
    { name: "Recycle Bin", icon: <Trash2 size={18} />, path: "/recyclebin" },
    { name: "Settings", icon: <Settings size={18} />, path: "/settings" },
    { name: "Users", icon: <Users size={18} />, path: "/settings/users" },
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-4 p-3 mx-2 rounded-lg transition-all duration-200
     ${
       isActive
         ? "bg-blue-600 text-white font-medium border-l-4 border-blue-800"
         : "text-gray-700 hover:bg-gray-100"
     }`;

  return (
    <div
      className={`bg-white shadow-md h-full transition-all duration-300 ${
        open ? "w-64" : "w-16"
      } overflow-hidden relative`}
    >
      {/* LOGO */}
      <div className="text-lg font-semibold p-4">
        {open ? "Billing App" : "💼"}
      </div>

      {/* MENU */}
      <nav className="mt-4 space-y-1">
        {menu.map((item) => (
          <NavLink key={item.name} to={item.path} className={linkClass}>
            {item.icon}
            {open && <span className="text-sm">{item.name}</span>}
          </NavLink>
        ))}

        {/* ADMIN ONLY */}
        {user?.role === "admin" &&
          adminMenu.map((item) => (
            <NavLink key={item.name} to={item.path} className={linkClass}>
              {item.icon}
              {open && <span className="text-sm">{item.name}</span>}
            </NavLink>
          ))}
      </nav>

      {/* LOGOUT */}
      <div className="absolute bottom-4 w-full px-2">
        <button
          onClick={logout}
          className="flex items-center gap-4 p-3 w-full text-red-500 hover:bg-red-50 rounded-lg"
        >
          <LogOut size={18} />
          {open && <span className="text-sm">Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
