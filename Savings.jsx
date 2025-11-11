import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { PlusCircle, Users, Clock, Activity } from "lucide-react";

function formatNaira(n = 0) {
  return `₦${Number(n).toLocaleString("en-NG")}`;
}

export default function Savings() {
  const [user, setUser] = useState({ id: "demo-user-123", name: "Grace Ade" });
  const [groups, setGroups] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contributeOpen, setContributeOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [contributeAmount, setContributeAmount] = useState("");
  const [contributing, setContributing] = useState(false);
  const [error, setError] = useState(null);

  // ✅ Load demo savings data
  useEffect(() => {
    setLoading(true);

    // Mock demo groups
    const demoGroups = [
      {
        id: "grp1",
        name: "Oja Market Women Esusu",
        target_amount: 500000,
        total_saved: 350000,
        member_count: 12,
        created_at: "2025-06-10T09:00:00Z",
      },
      {
        id: "grp2",
        name: "Abuja Traders Round",
        target_amount: 800000,
        total_saved: 600000,
        member_count: 8,
        created_at: "2025-07-12T09:00:00Z",
      },
      {
        id: "grp3",
        name: "Bariga Cooperative",
        target_amount: 300000,
        total_saved: 100000,
        member_count: 10,
        created_at: "2025-05-01T09:00:00Z",
      },
    ];

    // Mock demo transactions
    const demoTransactions = [
      {
        id: "tx1",
        group_id: "grp1",
        user_id: "demo-user-123",
        amount: 20000,
        type: "contribution",
        description: "Weekly savings contribution",
        created_at: "2025-11-01T10:00:00Z",
      },
      {
        id: "tx2",
        group_id: "grp2",
        user_id: "demo-user-123",
        amount: 15000,
        type: "contribution",
        description: "Weekly savings contribution",
        created_at: "2025-10-25T10:00:00Z",
      },
      {
        id: "tx3",
        group_id: "grp3",
        user_id: "demo-user-123",
        amount: 10000,
        type: "contribution",
        description: "Weekly savings contribution",
        created_at: "2025-10-18T10:00:00Z",
      },
    ];

    // Add calculated progress to groups
    const groupsWithProgress = demoGroups.map((g) => ({
      ...g,
      progress: Math.round((g.total_saved / g.target_amount) * 100),
    }));

    setGroups(groupsWithProgress);
    setTransactions(demoTransactions);
    setLoading(false);
  }, []);

  // Derived totals
  const totals = useMemo(() => {
    const totalContributed = groups.reduce(
      (sum, g) => sum + (g.total_saved || 0),
      0
    );
    const totalTarget = groups.reduce(
      (sum, g) => sum + (g.target_amount || 0),
      0
    );
    const activeGroups = groups.length;
    const nextDue = transactions.length
      ? new Date(transactions[0].created_at).toLocaleDateString()
      : "—";
    return { totalContributed, totalTarget, activeGroups, nextDue };
  }, [groups, transactions]);

  const aiSuggestion = useMemo(() => {
    if (!transactions.length)
      return "No group activity yet to generate insights.";
    const monthlyAvg = 18000; // demo logic
    return `You're contributing about ${formatNaira(
      monthlyAvg
    )} monthly across groups. Consider increasing by 10% (${formatNaira(
      Math.round(monthlyAvg * 1.1)
    )}) to hit targets sooner.`;
  }, [transactions]);

  const handleContribute = async () => {
    if (!selectedGroup || !contributeAmount) return;
    setContributing(true);
    setError(null);

    try {
      const amount = Math.round(Number(contributeAmount));
      if (!amount || amount <= 0) throw new Error("Enter a valid amount");

      const newTx = {
        id: `tx${transactions.length + 1}`,
        group_id: selectedGroup.id,
        user_id: user.id,
        amount,
        type: "contribution",
        description: "Manual contribution (Demo)",
        created_at: new Date().toISOString(),
      };

      setTransactions((prev) => [newTx, ...prev]);
      setGroups((prev) =>
        prev.map((g) =>
          g.id === selectedGroup.id
            ? {
                ...g,
                total_saved: (g.total_saved || 0) + amount,
                progress: Math.min(
                  100,
                  Math.round(
                    (((g.total_saved || 0) + amount) / g.target_amount) * 100
                  )
                ),
              }
            : g
        )
      );

      setContributeAmount("");
      setContributeOpen(false);
    } catch (err) {
      console.error(err);
      setError(err.message || "Contribution failed");
    } finally {
      setContributing(false);
    }
  };

  if (loading)
    return <div className="p-8 text-gray-600">Loading demo savings...</div>;

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="flex items-start justify-between mb-6 gap-6">
        <div>
          <h1 className="text-2xl font-semibold">Group Savings</h1>
          <p className="text-gray-600 mt-1">
            Overview of your current Esusu groups and progress.
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedGroup(null);
            setContributeOpen(true);
          }}
          className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
        >
          <PlusCircle size={18} /> Contribute
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-5 shadow flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Total Contributed</div>
            <div className="text-2xl font-semibold mt-1">
              {formatNaira(totals.totalContributed)}
            </div>
          </div>
          <div className="bg-indigo-50 p-3 rounded-lg">
            <Activity className="text-indigo-600" />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Active Groups</div>
            <div className="text-2xl font-semibold mt-1">
              {totals.activeGroups}
            </div>
          </div>
          <div className="bg-indigo-50 p-3 rounded-lg">
            <Users className="text-indigo-600" />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Next Due</div>
            <div className="text-2xl font-semibold mt-1">{totals.nextDue}</div>
          </div>
          <div className="bg-indigo-50 p-3 rounded-lg">
            <Clock className="text-indigo-600" />
          </div>
        </div>
      </div>

      {/* GROUP CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {groups.map((g) => (
          <div
            key={g.id}
            className="bg-white rounded-2xl shadow p-5 hover:shadow-lg transition"
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-semibold">{g.name}</h3>
                <p className="text-gray-500 text-sm">
                  {g.member_count} members
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500">Target</p>
                <p className="font-semibold">{formatNaira(g.target_amount)}</p>
              </div>
            </div>

            <div className="mt-4">
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  style={{ width: `${g.progress}%` }}
                  className="h-3 bg-indigo-600 transition-all"
                />
              </div>
              <div className="flex justify-between text-sm mt-2 text-gray-600">
                <span>{formatNaira(g.total_saved)} saved</span>
                <span>{g.progress}%</span>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                onClick={() => {
                  setSelectedGroup(g);
                  setContributeOpen(true);
                }}
                className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg text-sm"
              >
                Contribute
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* AI INSIGHTS */}
      <div className="bg-indigo-600 text-white p-5 rounded-2xl shadow">
        <h4 className="font-semibold mb-2">AI Suggestion</h4>
        <p className="text-sm">{aiSuggestion}</p>
      </div>

      {/* CONTRIBUTE MODAL */}
      {contributeOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-lg">
            <h3 className="text-lg font-semibold mb-2">
              Contribute to {selectedGroup?.name ?? "a group"}
            </h3>
            <input
              type="number"
              value={contributeAmount}
              onChange={(e) => setContributeAmount(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4"
              placeholder="e.g. 10000"
            />
            {error && <div className="text-sm text-red-500 mb-2">{error}</div>}
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 rounded-lg bg-gray-200"
                onClick={() => setContributeOpen(false)}
              >
                Cancel
              </button>
              <button
                onClick={handleContribute}
                disabled={contributing}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white"
              >
                {contributing
                  ? "Sending..."
                  : `Send ${formatNaira(contributeAmount || 0)}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
