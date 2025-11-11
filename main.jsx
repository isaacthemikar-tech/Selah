import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";

// Pages
import Auth from "./pages/Auth";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import LoanRequest from "./pages/LoanRequest";
import Onboarding from "./pages/Onboarding";
import Groups from "./pages/Groups";

// New pages (add these files inside /pages)
import Savings from "./pages/Savings";
import Loans from "./pages/Loans";
import Insights from "./pages/Insights";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Authentication */}
        <Route path="/" element={<Auth />} />
        <Route path="/signup" element={<Signup />} />

        {/* Dashboard and features */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/loan-request" element={<LoanRequest />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/groups" element={<Groups />} />

        {/* Fintech pages */}
        <Route path="/savings" element={<Savings />} />
        <Route path="/loans" element={<Loans />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
