import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../supabaseClient"; // if you don't use Supabase, keep but ensure file exists
import {
  CreditCard,
  DollarSign,
  Clock,
  CheckCircle2,
  PlusCircle,
  X,
} from "lucide-react";
import { format } from "date-fns";

// ---------- Demo data (used as fallback or demo) ----------
const demoLoans = [
  {
    id: "L-1001",
    name: "Group Savings Booster",
    amount: 25000,
    outstanding: 13750,
    status: "Active",
    requested_at: "2025-07-01",
    due_date: "2025-12-15",
    progress: 45,
  },
  {
    id: "L-1002",
    name: "Market Stock Support",
    amount: 15000,
    outstanding: 0,
    status: "Paid",
    requested_at: "2025-02-08",
    due_date: "2025-09-10",
    progress: 100,
    paid_at: "2025-09-10",
  },
  {
    id: "L-1003",
    name: "Emergency Contribution Loan",
    amount: 10000,
    outstanding: 10000,
    status: "Pending",
    requested_at: "2025-10-01",
    due_date: "2025-11-20",
    progress: 0,
  },
];

// ---------- Helpers ----------
const formatN = (n = 0) => `₦${Number(n).toLocaleString("en-NG")}`;
const daysUntil = (isoDate) => {
  if (!isoDate) return "—";
  const diff = Math.ceil(
    (new Date(isoDate) - new Date()) / (1000 * 60 * 60 * 24)
  );
  return diff >= 0 ? `${diff}d` : `${Math.abs(diff)}d ago`;
};

// ---------- Component ----------
export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingsTotal, setSavingsTotal] = useState(null); // total user/group savings used for eligibility
  const [user, setUser] = useState(null);

  // Request modal
  const [openRequest, setOpenRequest] = useState(false);
  const [requestAmount, setRequestAmount] = useState("");
  const [requestReason, setRequestReason] = useState("");
  const [requestLoading, setRequestLoading] = useState(false);

  // Error / info
  const [message, setMessage] = useState("");

  // Fetch loans + savings (try Supabase; fallback to demo)
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setMessage("");
      // try supabase, but fall back gracefully to demoLoans
      try {
        // 1) get user session
        let currentUser = null;
        try {
          const { data: sessionData } = await supabase.auth.getSession();
          currentUser =
            sessionData?.data?.session?.user ?? sessionData?.data?.user ?? null;
        } catch (e) {
          // supabase client may not be configured in dev; ignore
          currentUser = null;
        }
        setUser(currentUser);

        // 2) fetch loans from supabase (if table exists)
        let fetchedLoans = null;
        if (currentUser) {
          const { data: loansData, error: loansErr } = await supabase
            .from("loans")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("created_at", { ascending: false });

          if (!loansErr && loansData) {
            fetchedLoans = loansData.map((l) => ({
              id: l.id,
              name: l.name ?? `Loan ${l.id}`,
              amount: l.principal ?? l.amount ?? 0,
              outstanding: l.outstanding ?? 0,
              status: l.status ?? "Pending",
              requested_at: l.created_at,
              due_date: l.due_date ?? null,
              progress: l.principal
                ? Math.round(
                    ((l.principal - (l.outstanding || 0)) / l.principal) * 100
                  )
                : 0,
              paid_at: l.paid_at ?? null,
            }));
          }
        }

        // 3) fetch savings totals used for eligibility
        // We'll try to compute total saved across groups the user is in
        let totalSaved = null;
        if (currentUser) {
          try {
            // This assumes you have a transactions table and group_members mapping
            const { data: gm } = await supabase
              .from("group_members")
              .select("group_id")
              .eq("user_id", currentUser.id);

            const groupIds = (gm || []).map((r) => r.group_id).filter(Boolean);
            if (groupIds.length) {
              const { data: tx } = await supabase
                .from("transactions")
                .select("amount")
                .in("group_id", groupIds)
                .eq("type", "contribution");

              totalSaved = (tx || []).reduce(
                (s, t) => s + Number(t.amount || 0),
                0
              );
            } else {
              // fallback to any direct savings table entries for this user
              const { data: s2 } = await supabase
                .from("savings")
                .select("balance")
                .eq("user_id", currentUser.id);
              totalSaved = (s2 || []).reduce(
                (s, r) => s + Number(r.balance || 0),
                0
              );
            }
          } catch (e) {
            totalSaved = null;
          }
        }

        // Use supabase results if present else fallback to demo
        if (fetchedLoans && fetchedLoans.length) setLoans(fetchedLoans);
        else setLoans(demoLoans);

        setSavingsTotal(totalSaved ?? 240000); // demo fallback total (₦240,000)
      } catch (err) {
        console.error("Loans fetch error:", err);
        // fallback
        setLoans(demoLoans);
        setSavingsTotal(240000);
        setMessage(
          "Using demo data (Supabase fetch failed or not configured)."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Derived stats
  const stats = useMemo(() => {
    const totalRequested = loans.reduce((s, l) => s + Number(l.amount || 0), 0);
    const approved = loans.filter(
      (l) =>
        l.status.toLowerCase() === "approved" ||
        l.status.toLowerCase() === "active"
    ).length;
    const dueSoon = loans.filter(
      (l) =>
        l.due_date &&
        new Date(l.due_date) > new Date() &&
        (new Date(l.due_date) - new Date()) / (1000 * 60 * 60 * 24) < 14
    ).length;
    // eligibility: use savingsTotal as basis: eligible = min(savings * 0.5, cap)
    const cap = 500000; // cap for loan eligibility
    const eligible = Math.min(cap, Math.round((savingsTotal || 0) * 0.5));
    return { totalRequested, approved, dueSoon, eligible, savingsTotal };
  }, [loans, savingsTotal]);

  // handle request new loan (creates local demo entry and tries supabase insert)
  const handleRequestLoan = async () => {
    const amt = Math.round(Number(requestAmount || 0));
    if (!amt || amt <= 0) {
      setMessage("Enter a valid amount.");
      return;
    }
    if (amt > stats.eligible) {
      setMessage(
        `Requested amount exceeds eligible limit of ${formatN(stats.eligible)}.`
      );
      return;
    }

    setRequestLoading(true);
    setMessage("");

    // optimistic local addition
    const newLoan = {
      id: `L-${Date.now()}`,
      name: requestReason || "Requested Loan",
      amount: amt,
      outstanding: amt,
      status: "Pending",
      requested_at: new Date().toISOString(),
      due_date: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(), // 30 days default
      progress: 0,
    };

    setLoans((prev) => [newLoan, ...prev]);
    setRequestAmount("");
    setRequestReason("");
    setOpenRequest(false);

    // attempt supabase insert if available
    try {
      const currentUser = user;
      if (currentUser) {
        const payload = {
          user_id: currentUser.id,
          name: newLoan.name,
          principal: amt,
          outstanding: amt,
          status: "pending",
          due_date: newLoan.due_date,
        };
        const { data, error } = await supabase
          .from("loans")
          .insert([payload])
          .select()
          .single();
        if (error) {
          console.warn("Supabase loan insert failed:", error.message || error);
          setMessage("Loan requested locally; server save failed.");
        } else {
          // replace local temp id with server id
          setLoans((prev) =>
            prev.map((l) =>
              l.id === newLoan.id
                ? { ...l, id: data.id, status: data.status ?? l.status }
                : l
            )
          );
          setMessage("Loan request submitted successfully.");
        }
      } else {
        setMessage("Loan requested locally (no active session).");
      }
    } catch (err) {
      console.error(err);
      setMessage("Loan requested locally; server save failed.");
    } finally {
      setRequestLoading(false);
    }
  };

  // render helpers
  const renderStatusBadge = (status) => {
    const s = (status || "").toLowerCase();
    if (s.includes("pending"))
      return (
        <span className="text-xs bg-yellow-50 text-yellow-700 px-2 py-1 rounded-full">
          Pending
        </span>
      );
    if (s.includes("active") || s.includes("approved"))
      return (
        <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">
          Active
        </span>
      );
    if (s.includes("paid") || s.includes("completed"))
      return (
        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
          Paid
        </span>
      );
    return (
      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
        {status}
      </span>
    );
  };

  // Sorting into active & past
  const activeLoans = loans.filter(
    (l) => !["paid", "completed"].includes((l.status || "").toLowerCase())
  );
  const pastLoans = loans.filter((l) =>
    ["paid", "completed"].includes((l.status || "").toLowerCase())
  );

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Loans Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Your loan requests, status, and eligibility based on savings
            history.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpenRequest(true)}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition"
          >
            <PlusCircle size={16} /> Request New Loan
          </button>
        </div>
      </div>

      {message && <div className="mb-4 text-sm text-indigo-700">{message}</div>}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Total Requested</div>
            <div className="text-xl font-semibold mt-1">
              {formatN(stats.totalRequested)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-gradient-to-br from-indigo-50 to-indigo-100">
            <CreditCard className="text-indigo-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Approved Loans</div>
            <div className="text-xl font-semibold mt-1">{stats.approved}</div>
          </div>
          <div className="p-3 rounded-lg bg-gradient-to-br from-green-50 to-green-100">
            <CheckCircle2 className="text-green-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Due Soon</div>
            <div className="text-xl font-semibold mt-1">{stats.dueSoon}</div>
          </div>
          <div className="p-3 rounded-lg bg-gradient-to-br from-yellow-50 to-yellow-100">
            <Clock className="text-yellow-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Eligible Amount</div>
            <div className="text-xl font-semibold mt-1">
              {formatN(stats.eligible)}
            </div>
            <div className="text-xs text-gray-400">{`Based on ₦${Number(
              stats.savingsTotal || 0
            ).toLocaleString("en-NG")} savings`}</div>
          </div>
          <div className="p-3 rounded-lg bg-gradient-to-br from-indigo-50 to-indigo-100">
            <DollarSign className="text-indigo-600" />
          </div>
        </div>
      </div>

      {/* Active Loans table */}
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Active Loans</h3>
          <div className="text-sm text-gray-500">
            {activeLoans.length} active
          </div>
        </div>

        {activeLoans.length === 0 ? (
          <div className="py-12 text-center text-gray-500">No active loans</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 border-b">
                <tr>
                  <th className="py-2">Loan Name</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Outstanding</th>
                  <th className="py-2">Progress</th>
                  <th className="py-2">Due In</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {activeLoans.map((l) => (
                  <tr key={l.id} className="border-b">
                    <td className="py-3">{l.name}</td>
                    <td className="py-3 font-medium">{formatN(l.amount)}</td>
                    <td className="py-3">{formatN(l.outstanding)}</td>
                    <td className="py-3 w-56">
                      <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${l.progress ?? 0}%` }}
                          className="h-3 bg-gradient-to-r from-indigo-600 to-indigo-400"
                        />
                      </div>
                    </td>
                    <td className="py-3">
                      {l.due_date
                        ? format(new Date(l.due_date), "MMM d, yyyy")
                        : "—"}{" "}
                      <div className="text-xs text-gray-400">
                        {l.due_date ? `(${daysUntil(l.due_date)})` : ""}
                      </div>
                    </td>
                    <td className="py-3">{renderStatusBadge(l.status)}</td>
                    <td className="py-3">
                      {l.status.toLowerCase().includes("pending") ? (
                        <button className="text-xs px-2 py-1 rounded bg-gray-100">
                          View
                        </button>
                      ) : l.status.toLowerCase().includes("active") ? (
                        <button className="text-xs px-2 py-1 rounded bg-indigo-50 text-indigo-700">
                          Repay
                        </button>
                      ) : (
                        <button className="text-xs px-2 py-1 rounded bg-gray-100">
                          View
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Past loans */}
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Past Loans</h3>
        {pastLoans.length === 0 ? (
          <div className="py-6 text-gray-500">No past loans</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-gray-500 border-b">
                <tr>
                  <th className="py-2">Loan Name</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Paid At</th>
                </tr>
              </thead>
              <tbody>
                {pastLoans.map((l) => (
                  <tr key={l.id} className="border-b">
                    <td className="py-3">{l.name}</td>
                    <td className="py-3 font-medium">{formatN(l.amount)}</td>
                    <td className="py-3">{renderStatusBadge(l.status)}</td>
                    <td className="py-3">
                      {l.paid_at
                        ? format(new Date(l.paid_at), "MMM d, yyyy")
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Right column-like widgets (AI Insights + quick repay) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 bg-white rounded-xl p-6 shadow">
          <h4 className="font-semibold mb-2">Loan Insights</h4>
          <p className="text-sm text-gray-600 mb-3">
            Your eligibility is calculated from your group savings history. If
            your savings increase, your eligible loan amount will increase.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-gradient-to-r from-indigo-50 to-indigo-100">
              <div className="text-xs text-gray-500">Savings Balance</div>
              <div className="font-semibold mt-1">
                {formatN(stats.savingsTotal || 0)}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-gradient-to-r from-green-50 to-green-100">
              <div className="text-xs text-gray-500">Estimated APR</div>
              <div className="font-semibold mt-1">4.2% (example)</div>
            </div>

            <div className="p-3 rounded-lg bg-gradient-to-r from-yellow-50 to-yellow-100">
              <div className="text-xs text-gray-500">Repayment Term</div>
              <div className="font-semibold mt-1">30 days (default)</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow">
          <h4 className="font-semibold mb-2">Quick Actions</h4>
          <button className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg mb-3">
            Make Repayment
          </button>
          <button className="w-full border border-gray-200 px-4 py-2 rounded-lg text-gray-700">
            View Amortization
          </button>
        </div>
      </div>

      {/* Request loan modal */}
      {openRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-lg relative">
            <button
              className="absolute top-4 right-4 text-gray-500"
              onClick={() => setOpenRequest(false)}
            >
              <X size={18} />
            </button>

            <h3 className="text-xl font-semibold mb-2">Request a New Loan</h3>
            <p className="text-sm text-gray-500 mb-4">
              Your eligible amount: <strong>{formatN(stats.eligible)}</strong>
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-600 block mb-1">
                  Amount (₦)
                </label>
                <input
                  type="number"
                  value={requestAmount}
                  onChange={(e) => setRequestAmount(e.target.value)}
                  className="w-full border rounded-lg p-3"
                  placeholder="e.g. 15000"
                />
              </div>

              <div>
                <label className="text-sm text-gray-600 block mb-1">
                  Reason
                </label>
                <input
                  value={requestReason}
                  onChange={(e) => setRequestReason(e.target.value)}
                  className="w-full border rounded-lg p-3"
                  placeholder="e.g. Stock, Tuition, Emergency"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                className="px-4 py-2 rounded-lg bg-gray-100"
                onClick={() => setOpenRequest(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded-lg bg-blue-600 text-white"
                onClick={handleRequestLoan}
                disabled={requestLoading}
              >
                {requestLoading ? "Requesting..." : "Submit Request"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
