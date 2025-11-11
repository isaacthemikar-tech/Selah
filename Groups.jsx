import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import { Users, Wallet, Clock, Target, CalendarDays } from "lucide-react";

const Groups = () => {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState("");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkingUser, setCheckingUser] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groupMembers, setGroupMembers] = useState([]);

  useEffect(() => {
    const getUserAndGroups = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) {
        navigate("/");
        return;
      }
      setUser(userData.user);
      fetchGroups(userData.user.id);
    };
    getUserAndGroups();
  }, [navigate]);

  const fetchGroups = async () => {
    const { data, error } = await supabase
      .from("groups")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) console.error(error);
    else setGroups(data || []);
    setCheckingUser(false);
  };

  const createGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim()) return alert("Please enter a group name");
    if (!user) return alert("You must be logged in.");

    setLoading(true);

    const { data, error } = await supabase
      .from("groups")
      .insert([{ name: groupName, created_by: user.id, target_amount: 0 }])
      .select();

    setLoading(false);

    if (error) alert("Error creating group: " + error.message);
    else {
      setGroupName("");
      setGroups([data[0], ...groups]);
      alert("✅ Group created successfully!");
    }
  };

  const joinGroup = async (group) => {
    if (!user) return alert("Please log in first");

    // Check if user already joined
    const { data: existing } = await supabase
      .from("group_members")
      .select("*")
      .eq("group_id", group.id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existing) {
      alert("You already joined this group!");
      setSelectedGroup(group);
      fetchGroupMembers(group.id);
      return;
    }

    const { error } = await supabase
      .from("group_members")
      .insert([{ group_id: group.id, user_id: user.id }]);

    if (error) alert("❌ Error joining group: " + error.message);
    else {
      alert("🎉 You’ve successfully joined the group!");
      setSelectedGroup(group);
      fetchGroupMembers(group.id);
    }
  };

  const fetchGroupMembers = async (groupId) => {
    const { data, error } = await supabase
      .from("group_members")
      .select("user_id, profiles(full_name)")
      .eq("group_id", groupId);

    if (error) console.error("Error fetching members:", error);
    else
      setGroupMembers(
        data.map((m) => m.profiles?.full_name || "Member " + m.user_id)
      );
  };

  const logout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (checkingUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600 text-lg">Loading dashboard...</p>
      </div>
    );
  }

  // --- Group Detail View ---
  if (selectedGroup) {
    const demoStats = {
      savedAmount: Math.floor(Math.random() * 150000),
      targetAmount: 200000,
      duration: "6 months",
      nextRotation: "2025-12-20",
    };

    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-3xl mx-auto bg-white shadow-lg rounded-2xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-indigo-700">
              {selectedGroup.name}
            </h2>
            <button
              onClick={() => setSelectedGroup(null)}
              className="text-red-500 hover:underline"
            >
              ← Back to Groups
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4 text-gray-700">
            <div className="flex items-center gap-2">
              <Target size={18} className="text-green-600" />
              Target: ₦{demoStats.targetAmount.toLocaleString()}
            </div>
            <div className="flex items-center gap-2">
              <Wallet size={18} className="text-green-600" />
              Saved: ₦{demoStats.savedAmount.toLocaleString()}
            </div>
            <div className="flex items-center gap-2">
              <Clock size={18} className="text-green-600" />
              Duration: {demoStats.duration}
            </div>
            <div className="flex items-center gap-2">
              <CalendarDays size={18} className="text-green-600" />
              Next Rotation: {demoStats.nextRotation}
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2 text-gray-800">
              Members ({groupMembers.length || 0})
            </h3>
            <ul className="grid grid-cols-2 gap-2">
              {(groupMembers.length > 0
                ? groupMembers
                : ["Isaac", "Bola", "Kemi", "Grace"]
              ).map((member, index) => (
                <li
                  key={index}
                  className="bg-gray-100 px-3 py-2 rounded-lg text-gray-700"
                >
                  {member}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-2 text-gray-800">
              Group Progress
            </h3>
            <div className="w-full bg-gray-200 h-3 rounded-full">
              <div
                className="bg-green-600 h-3 rounded-full transition-all"
                style={{
                  width: `${
                    (demoStats.savedAmount / demoStats.targetAmount) * 100
                  }%`,
                }}
              ></div>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              {Math.floor(
                (demoStats.savedAmount / demoStats.targetAmount) * 100
              )}
              % of target reached
            </p>
          </div>
        </div>
      </div>
    );
  }

  // --- Group List View ---
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-indigo-700">Esusu Groups</h1>
          <button
            onClick={logout}
            className="text-sm bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        <form onSubmit={createGroup} className="flex gap-3 mb-6">
          <input
            type="text"
            placeholder="Enter new group name"
            className="flex-grow border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            {loading ? "Creating..." : "Create Group"}
          </button>
        </form>

        {groups.length === 0 ? (
          <p className="text-gray-500 text-center">
            No groups yet. Create one above.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {groups.map((group) => (
              <div
                key={group.id}
                className="border border-gray-200 rounded-2xl p-4 shadow-sm hover:shadow-lg transition duration-200 ease-in-out hover:bg-indigo-50"
              >
                <h2 className="text-lg font-semibold text-gray-800">
                  {group.name}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Created on {new Date(group.created_at).toLocaleDateString()}
                </p>
                <button
                  onClick={() => joinGroup(group)}
                  className="mt-3 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                >
                  Join Group
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Groups;
