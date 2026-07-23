import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div className="text-sm text-gray-500">Welcome back{user ? `, ${user.name}` : ""}</div>
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-brand-50 text-brand-700">
          {user?.role}
        </span>
        <button
          onClick={handleLogout}
          className="text-sm text-gray-600 hover:text-red-600 font-medium"
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;
