import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";

const GroupDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) {
        navigate("/");
        return;
      }

      const { data: groupData } = await supabase
        .from("groups")
        .select("*")
        .eq("id", id)
        .single();
      setGroup(groupData);

      const { data: memberData } = await supabase
        .from("group_members")
        .select("*")
        .eq("group_id", id);
      setMembers(memberData || []);

      setLoading(false);
    };
    fetchData();
  }, [id, navigate]);

  const contribute = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount)) return alert("Enter a valid amount");

    const { error } = await supabase.from("contributions").insert([
      {
        group_id: id,
        amount: parseFloat(amount),
        contributor_id: (await supabase.auth.getUser()).data.user.id,
      },
    ]);

    if (error) alert("❌ " + error.message);
    else {
      alert("✅ Contribution added!");
      setAmount("");
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-screen text-gray-600">
        Loading group details...
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-6">
        <h1 className="text-2xl font-bold text-indigo-700 mb-4">
          {group?.name}
        </h1>

        <p className="text-gray-600 mb-6">
          Members in this Esusu Group: <strong>{members.length}</strong>
        </p>

        <form onSubmit={contribute} className="flex gap-3 mb-6">
          <input
            type="number"
            placeholder="Enter contribution amount (₦)"
            className="flex-grow border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <button
            type="submit"
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
          >
            Contribute
          </button>
        </form>

        <button
          onClick={() => navigate("/groups")}
          className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300"
        >
          ← Back to Groups
        </button>
      </div>
    </div>
  );
};

export default GroupDetails;
