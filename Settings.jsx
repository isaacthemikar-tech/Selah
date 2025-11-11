import React, { useState } from "react";
import { User, Lock, Bell, Globe, Moon, LogOut } from "lucide-react";

export default function Settings() {
  const [profile, setProfile] = useState({
    name: "Isaac Olugbenga",
    email: "isaac@example.com",
    phone: "+234 812 345 6789",
    business: "Sasa Market, Lagos",
  });

  const [preferences, setPreferences] = useState({
    currency: "NGN (₦)",
    theme: "Light",
    language: "English",
    emailAlerts: true,
    smsAlerts: false,
  });

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
  };

  const handleToggle = (key) => {
    setPreferences({ ...preferences, [key]: !preferences[key] });
  };

  const handleSave = () => {
    alert("✅ Settings saved (Demo mode)");
  };

  const handleLogout = () => {
    alert("🔒 Logged out (Demo mode)");
  };

  return (
    <div className="p-8 min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <h2 className="text-3xl font-bold mb-8 text-indigo-700 flex items-center gap-2">
        <User /> Account Settings
      </h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Profile Settings */}
        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-indigo-600">
            <User className="w-5 h-5" /> Profile Information
          </h3>
          <div className="space-y-3">
            <input
              name="name"
              value={profile.name}
              onChange={handleProfileChange}
              className="w-full border rounded-lg p-2"
              placeholder="Full Name"
            />
            <input
              name="email"
              value={profile.email}
              onChange={handleProfileChange}
              className="w-full border rounded-lg p-2"
              placeholder="Email"
            />
            <input
              name="phone"
              value={profile.phone}
              onChange={handleProfileChange}
              className="w-full border rounded-lg p-2"
              placeholder="Phone"
            />
            <input
              name="business"
              value={profile.business}
              onChange={handleProfileChange}
              className="w-full border rounded-lg p-2"
              placeholder="Business Name"
            />
          </div>
        </div>

        {/* Security */}
        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-indigo-600">
            <Lock className="w-5 h-5" /> Security & Login
          </h3>
          <div className="space-y-3">
            <button className="bg-indigo-600 text-white w-full py-2 rounded-lg hover:bg-indigo-700 transition">
              Change Password
            </button>
            <div className="flex items-center justify-between">
              <span>Enable 2FA</span>
              <input
                type="checkbox"
                onChange={() => handleToggle("twoFA")}
                className="accent-indigo-600 w-5 h-5"
              />
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-500 text-white w-full py-2 rounded-lg hover:bg-red-600 transition"
            >
              <LogOut className="inline-block mr-2" /> Logout
            </button>
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-indigo-600">
            <Bell className="w-5 h-5" /> Notifications
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span>Email Alerts</span>
              <input
                type="checkbox"
                checked={preferences.emailAlerts}
                onChange={() => handleToggle("emailAlerts")}
                className="accent-indigo-600 w-5 h-5"
              />
            </div>
            <div className="flex items-center justify-between">
              <span>SMS Alerts</span>
              <input
                type="checkbox"
                checked={preferences.smsAlerts}
                onChange={() => handleToggle("smsAlerts")}
                className="accent-indigo-600 w-5 h-5"
              />
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-indigo-600">
            <Globe className="w-5 h-5" /> System Preferences
          </h3>
          <div className="space-y-3">
            <div>
              <label className="text-sm text-gray-600">Currency</label>
              <select
                value={preferences.currency}
                onChange={(e) =>
                  setPreferences({ ...preferences, currency: e.target.value })
                }
                className="w-full border rounded-lg p-2"
              >
                <option>NGN (₦)</option>
                <option>USD ($)</option>
                <option>GBP (£)</option>
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-600">Theme</label>
              <select
                value={preferences.theme}
                onChange={(e) =>
                  setPreferences({ ...preferences, theme: e.target.value })
                }
                className="w-full border rounded-lg p-2"
              >
                <option>Light</option>
                <option>Dark</option>
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-600">Language</label>
              <select
                value={preferences.language}
                onChange={(e) =>
                  setPreferences({ ...preferences, language: e.target.value })
                }
                className="w-full border rounded-lg p-2"
              >
                <option>English</option>
                <option>Yoruba</option>
                <option>Hausa</option>
                <option>Igbo</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={handleSave}
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition shadow-md"
        >
          Save Changes
        </button>
      </div>
    </div>
  );
}
