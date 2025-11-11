import React, { useEffect, useState } from "react";
import { Brain, TrendingUp, Users, Coins } from "lucide-react";
import { supabase } from "../supabaseClient";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export default function AIInsights() {
  const [insights, setInsights] = useState({});
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: savingsData, error } = await supabase
          .from("savings")
          .select("group_name, amount, created_at");

        // Fallback demo data if no Supabase data
        const demoSavings = [
          {
            group_name: "Iya Basira Women Coop",
            amount: 75000,
            created_at: "2025-10-05",
          },
          {
            group_name: "Market Queens",
            amount: 52000,
            created_at: "2025-09-22",
          },
          {
            group_name: "Ogba Traders",
            amount: 86000,
            created_at: "2025-11-01",
          },
          {
            group_name: "Fruit Vendors",
            amount: 40000,
            created_at: "2025-08-15",
          },
        ];

        const savings =
          error || !savingsData?.length ? demoSavings : savingsData;

        // Calculate Insights
        const total = savings.reduce((sum, s) => sum + s.amount, 0);
        const avg = total / savings.length;
        const topGroup = savings.reduce((a, b) =>
          a.amount > b.amount ? a : b
        );

        setInsights({
          total: total.toLocaleString(),
          avg: avg.toLocaleString(),
          topGroup: topGroup.group_name,
          eligible:
            avg > 50000 ? "✅ Eligible for Group Loan" : "❌ Not yet eligible",
        });

        // Prepare chart data
        const monthly = {};
        savings.forEach((item) => {
          const month = new Date(item.created_at).toLocaleString("default", {
            month: "short",
          });
          monthly[month] = (monthly[month] || 0) + item.amount;
        });

        setChartData(
          Object.entries(monthly).map(([month, value]) => ({
            month,
            amount: value,
          }))
        );
      } catch (err) {
        console.error("Insight error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) return <div className="p-8 text-lg">Loading AI insights...</div>;

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Brain className="text-indigo-600" /> AI Insights
      </h2>

      {/* Insight Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white shadow rounded-2xl p-6 flex items-center gap-4">
          <Coins className="text-indigo-600" size={32} />
          <div>
            <p className="text-gray-500 text-sm">Total Savings</p>
            <p className="text-xl font-bold">₦{insights.total}</p>
          </div>
        </div>

        <div className="bg-white shadow rounded-2xl p-6 flex items-center gap-4">
          <Users className="text-green-500" size={32} />
          <div>
            <p className="text-gray-500 text-sm">Average per Group</p>
            <p className="text-xl font-bold">₦{insights.avg}</p>
          </div>
        </div>

        <div className="bg-white shadow rounded-2xl p-6 flex items-center gap-4">
          <TrendingUp className="text-orange-500" size={32} />
          <div>
            <p className="text-gray-500 text-sm">Top Saving Group</p>
            <p className="text-xl font-bold">{insights.topGroup}</p>
          </div>
        </div>

        <div className="bg-white shadow rounded-2xl p-6 flex items-center gap-4">
          <Brain className="text-purple-600" size={32} />
          <div>
            <p className="text-gray-500 text-sm">Loan Eligibility</p>
            <p className="text-xl font-bold">{insights.eligible}</p>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white rounded-2xl p-6 shadow h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="amount" fill="#4f46e5" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
