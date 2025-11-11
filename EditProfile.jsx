import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

const EditProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  // Load user profile when page loads
  useEffect(() => {
    const loadProfile = async () => {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        navigate("/");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) console.error("Error fetching profile:", error);
      else setProfile(data);

      setLoading(false);
    };

    loadProfile();
  }, [navigate]);

  // Handle input change
  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  // Handle file upload (Shop photo, CAC, NIN, etc.)
  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      const fileExt = file.name.split(".").pop();
      const fileName = `${profile.id}/${field}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("selah_docs")
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("selah_docs")
        .getPublicUrl(fileName);

      setProfile({ ...profile, [field]: data.publicUrl });
    } catch (err) {
      alert("Upload failed: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  // Save profile
  const saveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase
      .from("profiles")
      .update(profile)
      .eq("id", profile.id);

    setLoading(false);
    if (error) alert("Error saving: " + error.message);
    else alert("✅ Profile updated successfully!");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-gray-600 text-lg">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-10 px-6">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold text-indigo-700 mb-6">
          Edit Your Profile
        </h1>

        <form onSubmit={saveProfile} className="space-y-5">
          <div>
            <label className="block text-gray-600">Full Name</label>
            <input
              type="text"
              name="full_name"
              value={profile?.full_name || ""}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-gray-600">Phone Number</label>
            <input
              type="text"
              name="phone"
              value={profile?.phone || ""}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-gray-600">NIN</label>
            <input
              type="text"
              name="nin"
              value={profile?.nin || ""}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-gray-600">User Type</label>
            <select
              name="category"
              value={profile?.category || ""}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Category</option>
              <option value="Survivor">Survivor</option>
              <option value="Striver">Striver</option>
              <option value="Scaler">Scaler</option>
            </select>
          </div>

          {/* Business Info (for Striver and Scaler) */}
          {(profile?.category === "Striver" ||
            profile?.category === "Scaler") && (
            <>
              <div>
                <label className="block text-gray-600">Business Name</label>
                <input
                  type="text"
                  name="business_name"
                  value={profile?.business_name || ""}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-gray-600">
                  Upload Shop Photo / Proof of Address
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "shop_photo")}
                  className="w-full"
                />
                {profile?.shop_photo && (
                  <img
                    src={profile.shop_photo}
                    alt="Shop"
                    className="mt-2 rounded-lg w-32 h-32 object-cover"
                  />
                )}
              </div>
            </>
          )}

          {/* Scaler-only Fields */}
          {profile?.category === "Scaler" && (
            <>
              <div>
                <label className="block text-gray-600">
                  Upload CAC Certificate
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.png"
                  onChange={(e) => handleFileUpload(e, "cac_cert")}
                  className="w-full"
                />
                {profile?.cac_cert && (
                  <p className="text-sm text-indigo-600 mt-1">
                    ✅ CAC certificate uploaded
                  </p>
                )}
              </div>

              <div>
                <label className="block text-gray-600">
                  Upload Transaction Proof
                </label>
                <input
                  type="file"
                  onChange={(e) => handleFileUpload(e, "transaction_proof")}
                  className="w-full"
                />
                {profile?.transaction_proof && (
                  <p className="text-sm text-green-600 mt-1">
                    ✅ Transaction proof uploaded
                  </p>
                )}
              </div>
            </>
          )}

          <div className="flex justify-end mt-6">
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;
