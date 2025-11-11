import React, { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";

const Onboarding = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    user_type: "",
    nin: "",
    bvn: "",
    cac: "",
    shop_name: "",
    financial_record_url: "",
  });
  const [loading, setLoading] = useState(false);

  const handleNext = () => setStep((prev) => prev + 1);
  const handleBack = () => setStep((prev) => prev - 1);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFinish = async () => {
    try {
      setLoading(true);
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) return;

      const { error } = await supabase.from("profiles").upsert({
        id: userData.user.id,
        full_name: formData.full_name,
        phone: formData.phone,
        user_type: formData.user_type,
        nin: formData.nin,
        bvn: formData.bvn || null,
        cac: formData.cac || null,
        shop_name: formData.shop_name,
        financial_record_url: formData.financial_record_url || null,
      });

      if (error) throw error;

      alert("🎉 Profile setup complete!");
      navigate("/dashboard");
    } catch (err) {
      console.error("❌ Error saving profile:", err.message);
      alert("Error saving profile: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-indigo-50 to-pink-50">
      <div className="bg-white p-10 rounded-2xl shadow-lg w-full max-w-md text-center">
        <h1 className="text-2xl font-bold text-indigo-600 mb-2">
          Welcome to Selah 👋
        </h1>
        <p className="text-gray-500 mb-6">
          Let’s personalize your experience based on your business stage.
        </p>

        {step === 1 && (
          <>
            <h2 className="text-lg font-semibold mb-4">
              Choose your user type
            </h2>
            <div className="space-y-3">
              {["Survivor", "Striver", "Scaler"].map((type) => (
                <button
                  key={type}
                  onClick={() => setFormData({ ...formData, user_type: type })}
                  className={`w-full border rounded-lg py-3 ${
                    formData.user_type === type
                      ? "border-indigo-500 bg-indigo-50"
                      : "border-gray-200"
                  }`}
                >
                  <strong>{type}</strong>
                  <p className="text-sm text-gray-500">
                    {type === "Survivor" &&
                      "Starting small — just beginning digital savings."}
                    {type === "Striver" &&
                      "Steady vendor managing small inventory."}
                    {type === "Scaler" &&
                      "Growing vendor ready for business loans."}
                  </p>
                </button>
              ))}
            </div>
            <button
              onClick={handleNext}
              disabled={!formData.user_type}
              className="mt-6 bg-indigo-600 text-white px-6 py-2 rounded-lg"
            >
              Next
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-lg font-semibold mb-4">Personal Information</h2>
            <input
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="Full Name"
              className="border p-2 w-full mb-3 rounded"
            />
            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Phone Number"
              className="border p-2 w-full mb-3 rounded"
            />
            <div className="flex justify-between mt-4">
              <button
                onClick={handleBack}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg"
              >
                Back
              </button>
              <button
                onClick={handleNext}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
              >
                Next
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="text-lg font-semibold mb-4">Required Documents</h2>
            <input
              name="nin"
              value={formData.nin}
              onChange={handleChange}
              placeholder="NIN / ID Number"
              className="border p-2 w-full mb-3 rounded"
            />

            {(formData.user_type === "Striver" ||
              formData.user_type === "Scaler") && (
              <input
                name="bvn"
                value={formData.bvn}
                onChange={handleChange}
                placeholder="BVN"
                className="border p-2 w-full mb-3 rounded"
              />
            )}

            <input
              name="shop_name"
              value={formData.shop_name}
              onChange={handleChange}
              placeholder="Shop / Street Name"
              className="border p-2 w-full mb-3 rounded"
            />

            {formData.user_type === "Scaler" && (
              <>
                <input
                  name="cac"
                  value={formData.cac}
                  onChange={handleChange}
                  placeholder="CAC Number"
                  className="border p-2 w-full mb-3 rounded"
                />
                <input
                  name="financial_record_url"
                  value={formData.financial_record_url}
                  onChange={handleChange}
                  placeholder="Financial Records (Link or ID)"
                  className="border p-2 w-full mb-3 rounded"
                />
              </>
            )}

            <div className="flex justify-between mt-4">
              <button
                onClick={handleBack}
                className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg"
              >
                Back
              </button>
              <button
                onClick={handleFinish}
                disabled={loading}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg"
              >
                {loading ? "Saving..." : "Finish"}
              </button>
            </div>
          </>
        )}

        <p className="text-sm text-gray-400 mt-6">Step {step} of 3</p>
      </div>
    </div>
  );
};

export default Onboarding;
