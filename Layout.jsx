import React, { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import { Bell } from "lucide-react";
import { supabase } from "../supabaseClient"; // make sure this file exists

export default function Layout({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data?.user);
    };
    fetchUser();
  }, []);

  const userName =
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Guest User";

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold">
              Welcome back, {userName} 👋
            </h2>
            <p className="text-gray-600">Here’s your financial overview.</p>
          </div>

          <div className="relative">
            <input
              type="text"
              placeholder="Search..."
              className="border border-gray-300 rounded-lg pl-3 pr-8 py-2 focus:ring-2 focus:ring-indigo-400 outline-none"
            />
            <Bell
              className="absolute right-2 top-2.5 text-gray-500"
              size={18}
            />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5">
              3
            </span>
          </div>
        </div>

        {/* Page Content */}
        {children}
      </main>
    </div>
  );
}
