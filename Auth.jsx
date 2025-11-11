import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import bgImage from "../assets/ggg.jpg"; // make sure ggg.jpg is in /src/assets/

export default function Auth() {
  const [isSignUp, setIsSignUp] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState("Survivor");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignUp) {
        // Sign up user with Supabase
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { user_type: userType },
          },
        });
        if (error) throw error;

        alert("✅ Signup successful! Please verify your email.");
        navigate("/onboarding");
      } else {
        // Login user
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        alert("✅ Login successful!");
        navigate("/dashboard");
      }
    } catch (err) {
      alert("❌ " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 relative">
      {/* Background image */}
      <img
        src={bgImage}
        alt="Selah Background"
        className="absolute inset-0 w-full h-full object-cover opacity-30"
      />

      <div className="relative z-10 flex flex-col justify-center items-center w-full md:w-1/2 bg-white bg-opacity-90 backdrop-blur-md p-8 md:rounded-r-3xl shadow-xl">
        <h1 className="text-3xl font-extrabold text-indigo-700 mb-2">Selah</h1>
        <p className="text-gray-600 mb-6 text-center">
          Empowering informal retailers through digital Esusu and micro-loans
        </p>

        <form onSubmit={handleAuth} className="w-full max-w-sm space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              type="password"
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>

          {/* User Type Dropdown */}
          {isSignUp && (
            <div>
              <label className="block text-sm font-medium text-gray-700">
                User Type
              </label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={userType}
                onChange={(e) => setUserType(e.target.value)}
              >
                <option value="Survivor">Survivor (new informal trader)</option>
                <option value="Striver">Striver (steady vendor)</option>
                <option value="Scaler">Scaler (growing retailer)</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
          >
            {loading ? "Processing..." : isSignUp ? "Create Account" : "Login"}
          </button>
        </form>

        <p className="text-gray-600 text-sm mt-4">
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <span
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-indigo-600 font-semibold cursor-pointer hover:underline"
          >
            {isSignUp ? "Login" : "Sign up"}
          </span>
        </p>
      </div>

      {/* Right side (branding) */}
      <div className="hidden md:flex w-1/2 items-center justify-center text-white relative">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-700 to-purple-600 opacity-90 rounded-l-3xl" />
        <div className="relative z-10 text-center p-8">
          <h2 className="text-4xl font-extrabold mb-4">Digitize Your Growth</h2>
          <p className="text-lg font-light max-w-md mx-auto">
            Join Esusu circles, grow your savings, and access instant
            micro-loans.
          </p>
        </div>
      </div>
    </div>
  );
}
