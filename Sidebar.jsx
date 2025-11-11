import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Wallet,
  Users,
  HandCoins,
  Trophy,
  LineChart,
  Settings,
  Brain,
  BarChart,
} from "lucide-react";
import logo from "../assets/selah-logo.png";

export default function Sidebar() {
  const location = useLocation();
  const currentPath = location.pathname;

  const links = [
    { to: "/dashboard", label: "Dashboard", icon: <LineChart size={18} /> },
    { to: "/groups", label: "My Groups", icon: <Users size={18} /> },
    { to: "/savings", label: "Savings", icon: <Wallet size={18} /> },
    { to: "/loans", label: "Loans", icon: <HandCoins size={18} /> },
    { to: "/insights", label: "AI Insights", icon: <Brain size={18} /> },
    { to: "/analytics", label: "Analytics", icon: <BarChart size={18} /> },
    { to: "/settings", label: "Settings", icon: <Settings size={18} /> },
  ];

  return (
    <aside className="w-64 bg-[#0f172a] text-white flex flex-col p-6">
      <div className="flex items-center space-x-3 mb-10">
        <img src={logo} alt="Selah logo" className="w-8 h-8 rounded-lg" />
        <h1 className="font-semibold text-lg">Selah</h1>
      </div>

      <nav className="flex-1 space-y-2">
        {links.map(({ to, label, icon }) => (
          <Link
            key={to}
            to={to}
            className={`flex items-center space-x-3 px-3 py-2 rounded-lg cursor-pointer transition ${
              currentPath === to
                ? "bg-indigo-600"
                : "hover:bg-gray-800 text-gray-300"
            }`}
          >
            {icon}
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}
