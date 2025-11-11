import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { ArrowLeft, Wallet, TrendingUp, Calendar, Loader2 } from "lucide-react";

const LoanRequest = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [savingsTotal, setSavingsTotal] = useState(0);
  const [loanAmount, setLoanAmount] = useState(0);
  const [tenure, setTenure] = useState(4); // weeks
  const [loading, setLoading] = useState(false);
  const [eligibility, setEligibility] = useState(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadData = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) {
        navigate("/");
        return;
      }
      setUser(userData.user);

      // Fetch user contributions (simulate Esusu savings)
      const { data, error } = await supabase
        .from("contributions")
        .select("amount")
        .eq("contributor_id", userData.user.id);

      if (error) console.error(error);
      else if (data?.length > 0) {
        const total = data.reduce((sum, c) => sum + c.amount, 0);
        setSavingsTotal(total);
        // Eligibility = 2x total savings
        setEligibility(total * 2);
      }
    };

    loadData();
  }, [navigate]);

  const handleLoanSubmit = async (e) => {
    e.preventDefault();
    if (!loanAmount || loanAmount <= 0) return alert("Enter a valid amount");
    if (loanAmount > eligibility)
      return alert("❌ Amount exceeds your eligible limit");

    setLoading(true);
    const { error } = await supabase.from("loans").insert([
      {
        user_id: user.id,
        amount: loanAmount,
        status: "pending",
        tenure_weeks: tenure,
      },
    ]);

    setLoading(false);
    if (error) alert("❌ " + error.message);
    else {
      setMessage("✅ Loan request submitted! Await approval.");
      setLoanAmount(0);
    }
  };

  const weeklyRepayment = loanAmount > 0 ? (loanAmount * 1.1) / tenure : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-gray-600 hover:text-indigo-700"
          >
            <ArrowLeft size={18} /> Back
          </button>
          <h1 className="text-2xl font-bold text-indigo-700">
            Request a Loan 💰
          </h1>
        </div>

        {/* Eligibility Section */}
        <div className="bg-indigo-50 p-4 rounded-xl mb-6">
          <div className="flex justify-between items-center mb-2">
            <h2 className="font-semibold text-gray-700 flex items-center gap-2">
              <Wallet size={18} /> Your Total Savings:
            </h2>
            <span className="font-bold text-indigo-700">
              ₦{savingsTotal.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <h2 className="font-semibold text-gray-700 flex items-center gap-2">
              <TrendingUp size={18} /> Loan Eligibility:
            </h2>
            <span className="font-bold text-green-700">
              ₦{eligibility.toLocaleString()}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
            <div
              className="bg-indigo-600 h-2 rounded-full"
              style={{
                width: `${(savingsTotal / (eligibility / 2)) * 100}%`,
              }}
            ></div>
          </div>
        </div>

        {/* Loan Form */}
        <form onSubmit={handleLoanSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Select Loan Amount (₦)
            </label>
            <input
              type="range"
              min="0"
              max={eligibility}
              value={loanAmount}
              onChange={(e) => setLoanAmount(Number(e.target.value))}
              className="w-full"
            />
            <p className="text-indigo-700 mt-2 font-bold text-lg">
              ₦{loanAmount.toLocaleString()}
            </p>
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Repayment Duration (weeks)
            </label>
            <div className="flex gap-3">
              {[4, 8, 12].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setTenure(w)}
                  className={`px-4 py-2 rounded-lg border ${
                    tenure === w
                      ? "bg-indigo-600 text-white"
                      : "bg-white text-gray-700 hover:bg-indigo-50"
                  }`}
                >
                  {w} weeks
                </button>
              ))}
            </div>
          </div>

          {/* Repayment Summary */}
          {loanAmount > 0 && (
            <div className="bg-gray-50 p-4 rounded-xl flex justify-between items-center text-gray-700">
              <div className="flex items-center gap-2">
                <Calendar size={18} />
                <p>
                  Weekly repayment:{" "}
                  <span className="font-bold text-indigo-700">
                    ₦{weeklyRepayment.toLocaleString()}
                  </span>
                </p>
              </div>
              <p className="text-sm text-gray-500">(10% service fee applied)</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center gap-2 bg-green-600 text-white font-semibold py-3 rounded-lg hover:bg-green-700 transition"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} /> Submitting...
              </>
            ) : (
              "Submit Loan Request"
            )}
          </button>

          {message && (
            <p className="text-green-600 font-medium text-center mt-3">
              {message}
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default LoanRequest;
