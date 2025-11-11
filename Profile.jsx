console.log("Profile page loaded ✅");
import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    nin: "",
  });
  const [error, setError] = useState("");

  // ✅ Fetch user and profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;
        if (!user) {
          navigate("/");
          return;
        }

        // Fetch profile details
        const { data, error: profileError } = await supabase
          .from("profiles")
          .select("full_name, email, phone_number, nin")
          .eq("id", user.id)
          .single();

        if (profileError && profileError.code !== "PGRST116")
          throw profileError;

        setProfile({
          full_name: data?.full_name || "",
          email: user.email,
          phone_number: data?.phone_number || "",
          nin: data?.nin || "",
        });
      } catch (err) {
        console.error("Error loading profile:", err.message);
        setError("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // ✅ Handle input change
  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  // ✅ Handle profile update
  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");

    // Validate NIN (must be exactly 11 digits)
    if (!/^\d{11}$/.test(profile.nin)) {
      setError("NIN must be exactly 11 digits.");
      return;
    }

    try {
      setLoading(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      const updates = {
        id: user.id,
        full_name: profile.full_name,
        phone_number: profile.phone_number,
        nin: profile.nin,
        updated_at: new Date(),
      };

      const { error: updateError } = await supabase
        .from("profiles")
        .upsert(updates, { onConflict: "id" });

      if (updateError) throw updateError;

      alert("Profile updated successfully!");
    } catch (err) {
      console.error(err.message);
      setError("Error updating profile. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-4 text-gray-800">
          Update Profile
        </h2>

        {error && (
          <p className="bg-red-100 text-red-700 p-2 rounded-md text-center mb-3">
            {error}
          </p>
        )}

        <form onSubmit={handleUpdate} className="space-y-4">
          <div>
            <label className="block text-gray-600 font-medium mb-1">
              Full Name
            </label>
            <input
              type="text"
              name="full_name"
              value={profile.full_name}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="Enter your full name"
              required
            />
          </div>

          <div>
            <label className="block text-gray-600 font-medium mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={profile.email}
              disabled
              className="w-full border p-2 rounded-lg bg-gray-100 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-gray-600 font-medium mb-1">
              Phone Number
            </label>
            <input
              type="text"
              name="phone_number"
              value={profile.phone_number}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="Enter your phone number"
            />
          </div>

          <div>
            <label className="block text-gray-600 font-medium mb-1">NIN</label>
            <input
              type="text"
              name="nin"
              value={profile.nin}
              onChange={handleChange}
              className="w-full border p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder="Enter your 11-digit NIN"
              maxLength="11"
              inputMode="numeric"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-semibold"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="w-full bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg font-semibold mt-2"
          >
            Back to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
