import React, { useEffect, useState } from "react";
import {
  Wallet,
  Users,
  HandCoins,
  Trophy,
  Bell,
  LineChart,
  Settings,
  Brain,
  BarChart,
  ArrowRight,
  Home,
  GraduationCap,
  Car,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import logo from "../assets/selah-logo.png";

export default function Dashboard() {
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

  const savingsData = [
    { month: "Jun", savings: 18000 },
    { month: "Jul", savings: 20000 },
    { month: "Aug", savings: 22500 },
    { month: "Sep", savings: 25000 },
    { month: "Oct", savings: 27000 },
    { month: "Nov", savings: 29000 },
  ];

  const formatNaira = (amount) => `₦${Number(amount).toLocaleString("en-NG")}`;

  const activeGroups = [
    {
      name: "Dream Home Fund",
      members: 12,
      contribution: 850,
      total: 10200,
      status: "Next payout",
      icon: <Home className="text-green-600" />,
    },
    {
      name: "Education Savings",
      members: 8,
      contribution: 400,
      total: 3200,
      status: "Active",
      icon: <GraduationCap className="text-purple-600" />,
    },
    {
      name: "Car Purchase Group",
      members: 6,
      contribution: 600,
      total: 2400,
      status: "Active",
      icon: <Car className="text-orange-500" />,
    },
  ];

  const loanData = {
    availableCredit: 12500,
    currentLoan: {
      name: "Personal Loan #1",
      amount: 5000,
      apr: 4.2,
      monthsLeft: 24,
      status: "Active",
    },
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0f172a] text-white flex flex-col p-6">
        <div className="flex items-center space-x-3 mb-10">
          <img src={logo} alt="Selah logo" className="w-8 h-8 rounded-lg" />
          <h1 className="font-semibold text-lg">Selah</h1>
        </div>

        <nav className="flex-1 space-y-2">
          <SidebarLink
            icon={<LineChart size={18} />}
            label="Dashboard"
            to="/dashboard"
            active
          />
          <SidebarLink
            icon={<Users size={18} />}
            label="My Groups"
            to="/groups"
          />
          <SidebarLink
            icon={<Wallet size={18} />}
            label="Savings"
            to="/savings"
          />
          <SidebarLink
            icon={<HandCoins size={18} />}
            label="Loans"
            to="/loans"
          />
          <SidebarLink
            icon={<Brain size={18} />}
            label="AI Insights"
            to="/insights"
          />
          <SidebarLink
            icon={<BarChart size={18} />}
            label="Analytics"
            to="/analytics"
          />
          <SidebarLink
            icon={<Settings size={18} />}
            label="Settings"
            to="/settings"
          />
        </nav>
      </aside>

      {/* Main Dashboard */}
      <main className="flex-1 p-6 overflow-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold">Dashboard</h2>
            <p className="text-gray-600">
              Welcome back, <span className="font-medium">{userName}</span>!
              Here’s your financial overview.
            </p>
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

        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Savings"
            value={formatNaira(24580)}
            change="+12.5%"
            icon={<Wallet className="text-green-600" />}
          />
          <StatCard
            title="Active Groups"
            value="8"
            change="+2"
            icon={<Users className="text-purple-600" />}
          />
          <StatCard
            title="Loan Limit"
            value={formatNaira(12500)}
            change={formatNaira(2500)}
            icon={<HandCoins className="text-orange-500" />}
          />
          <StatCard
            title="Credit Score"
            value="A+"
            change="850"
            icon={<Trophy className="text-blue-500" />}
          />
        </div>

        {/* Chart + Insights */}
        <div className="grid grid-cols-3 gap-6 mb-10">
          <div className="col-span-2 bg-white rounded-2xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Savings Progress</h3>
              <select className="border rounded-lg px-3 py-1 text-sm">
                <option>Last 6 months</option>
                <option>Last 12 months</option>
              </select>
            </div>
            <div className="h-56 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={savingsData}>
                  <defs>
                    <linearGradient
                      id="colorSavings"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`} />
                  <Tooltip
                    formatter={(v) => [
                      `₦${v.toLocaleString("en-NG")}`,
                      "Savings",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="savings"
                    stroke="#6366f1"
                    fillOpacity={1}
                    fill="url(#colorSavings)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-indigo-600 text-white rounded-2xl shadow p-6">
            <h3 className="font-semibold mb-4 flex items-center">
              <Brain className="mr-2" /> AI Insights
            </h3>
            <div className="bg-indigo-700 rounded-xl p-4 mb-4">
              <h4 className="text-sm font-semibold mb-1">
                Loan Recommendation
              </h4>
              <p className="text-xs">
                Based on your savings history, you qualify for a{" "}
                {formatNaira(850000)} loan at 4.2% APR.
              </p>
            </div>
            <div className="bg-indigo-700 rounded-xl p-4">
              <h4 className="text-sm font-semibold mb-1">Savings Goal</h4>
              <p className="text-xs">
                You’re 75% of the way to your yearly savings goal of{" "}
                {formatNaira(30000)}.
              </p>
            </div>
            <Link
              to="/insights"
              className="mt-4 flex items-center justify-end text-sm hover:underline"
            >
              View More <ArrowRight size={14} className="ml-1" />
            </Link>
          </div>
        </div>

        {/* --- NEW SECTION: Active Groups + Loan Status --- */}
        <div className="grid grid-cols-2 gap-6 mb-16">
          {/* Active Groups */}
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-800">Active Groups</h3>
              <a href="#" className="text-indigo-600 text-sm hover:underline">
                View All
              </a>
            </div>

            <div className="space-y-4">
              {activeGroups.map((group, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100"
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-lg shadow">
                      {group.icon}
                    </div>
                    <div>
                      <p className="font-medium">{group.name}</p>
                      <p className="text-sm text-gray-500">
                        {group.members} members • ₦{group.contribution}/month
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatNaira(group.total)}</p>
                    <p className="text-xs text-green-500">{group.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Loan Status */}
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-800">Loan Status</h3>
              <a href="#" className="text-indigo-600 text-sm hover:underline">
                Apply for Loan
              </a>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-500">Available Credit</p>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: "85%" }}
                ></div>
              </div>
              <p className="text-right text-sm font-medium mt-1">
                {formatNaira(loanData.availableCredit)}
              </p>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl mb-4">
              <div className="flex justify-between items-center">
                <p className="font-medium">{loanData.currentLoan.name}</p>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                  {loanData.currentLoan.status}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {formatNaira(loanData.currentLoan.amount)} •{" "}
                {loanData.currentLoan.apr}% APR
              </p>
              <p className="text-sm text-gray-500">
                {loanData.currentLoan.monthsLeft} months left
              </p>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center">
              <Plus className="mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-500 mb-3">
                Need additional funding?
              </p>
              <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">
                Apply for Loan
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// Sidebar link
function SidebarLink({ icon, label, to, active }) {
  return (
    <Link
      to={to}
      className={`flex items-center space-x-3 px-3 py-2 rounded-lg cursor-pointer ${
        active ? "bg-indigo-600" : "hover:bg-gray-800"
      }`}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}

// Stat card
function StatCard({ title, value, change, icon }) {
  return (
    <div className="bg-white rounded-2xl shadow p-4 flex flex-col justify-between">
      <div className="flex justify-between items-center">
        <div className="text-gray-500 text-sm">{title}</div>
        {icon}
      </div>
      <div className="mt-3">
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-sm text-green-500">{change}</div>
      </div>
    </div>
  );
}
