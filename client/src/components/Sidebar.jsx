import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/", label: "Dashboard", roles: ["Admin", "Sales", "Warehouse", "Accounts"] },
  { to: "/customers", label: "Customers", roles: ["Admin", "Sales", "Accounts"] },
  { to: "/products", label: "Products", roles: ["Admin", "Sales", "Warehouse", "Accounts"] },
  { to: "/inventory", label: "Inventory", roles: ["Admin", "Warehouse", "Accounts"] },
  { to: "/challans", label: "Sales Challans", roles: ["Admin", "Sales", "Warehouse", "Accounts"] },
];

const Sidebar = () => {
  const { user } = useAuth();

  return (
    <aside className="w-56 bg-white border-r border-gray-200 h-screen sticky top-0 flex flex-col">
      <div className="px-4 py-5 border-b border-gray-100">
        <h1 className="text-lg font-bold text-brand-700">Mini ERP/CRM</h1>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-1">
        {links
          .filter((l) => !user || l.roles.includes(user.role))
          .map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-md text-sm font-medium ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
