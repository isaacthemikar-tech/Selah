import React, { useEffect, useState, useMemo } from "react";
import { BarChart2, TrendingUp, Brain } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

export default function Analytics() {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Demo data for Savings vs Loans over months
    const demoSavings = [
      { month: "Jan", amount: 50000 },
      { month: "Feb", amount: 70000 },
      { month: "Mar", amount: 60000 },
      { month: "Apr", amount: 80000 },
      { month: "May", amount: 100000 },
      { month: "Jun", amount: 95000 },
      { month: "Jul", amount: 110000 },
      { month: "Aug", amount: 130000 },
      { month: "Sep", amount: 90000 },
      { month: "Oct", amount: 120000 },
      { month: "Nov", amount: 125000 },
    ];

    const demoLoans = [
      { month: "Jan", amount: 20000 },
      { month: "Feb", amount: 30000 },
      { month: "Mar", amount: 25000 },
      { month: "Apr", amount: 40000 },
      { month: "May", amount: 35000 },
      { month: "Jun", amount: 45000 },
      { month: "Jul", amount: 60000 },
      { month: "Aug", amount: 50000 },
      { month: "Sep", amount: 40000 },
      { month: "Oct", amount: 55000 },
      { month: "Nov", amount: 60000 },
    ];

    // Combine both datasets
    const combined = demoSavings.map((s, i) => ({
      month: s.month,
      savings: s.amount,
      loans: demoLoans[i]?.amount || 0,
    }));

    setChartData(combined);
    setLoading(false);
  }, []);

  // AI-generated summary insight
  const aiInsight = useMemo(() => {
    if (!chartData.length) return "Loading insights...";

    const totalSavings = chartData.reduce((sum, d) => sum + d.savings, 0);
    const totalLoans = chartData.reduce((sum, d) => sum + d.loans, 0);
    const avgSavings = totalSavings / chartData.length;
    const avgLoans = totalLoans / chartData.length;

    const trend =
      chartData[chartData.length - 1].savings >
      chartData[chartData.length - 2].savings
        ? "upward"
        : "downward";

    return `Average monthly savings stand at ₦${avgSavings.toLocaleString()}, while loans average ₦${avgLoans.toLocaleString()}. 
Your savings trend is currently ${trend}, showing healthy group growth and stronger access potential for higher loan tiers.`;
  }, [chartData]);

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen text-gray-600 text-lg animate-pulse">
        Loading demo analytics...
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-indigo-700 flex items-center gap-3">
            <BarChart2 size={30} className="text-indigo-600" />
            Financial Analytics
          </h1>
          <div className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-xl text-sm flex items-center gap-2 shadow-sm">
            <TrendingUp size={16} /> Demo Mode
          </div>
        </div>

        {/* Chart Section */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-md p-6 mb-10">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            Savings vs Loans Overview (2025)
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip
                  formatter={(value) => `₦${value.toLocaleString()}`}
                  contentStyle={{ borderRadius: "12px" }}
                />
                <Legend />
                <Bar
                  dataKey="savings"
                  fill="#4f46e5"
                  radius={[6, 6, 0, 0]}
                  name="Savings"
                />
                <Bar
                  dataKey="loans"
                  fill="#f97316"
                  radius={[6, 6, 0, 0]}
                  name="Loans"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insight Card */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-2xl shadow-md flex gap-4 items-start">
          <div className="bg-white/20 p-3 rounded-lg">
            <Brain size={28} />
          </div>
          <div>
            <h3 className="font-semibold text-xl mb-2">AI Insight</h3>
            <p className="text-sm leading-relaxed">{aiInsight}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
