import { useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api/v1";

const OtpForm = ({ email, onVerified }) => {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, otp })
      });

      if (!res.ok) {
        alert("Invalid OTP");
        setLoading(false);
        return;
      }

      onVerified();
    } catch {
      alert("Network error");
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 w-full max-w-md">
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🔐</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Enter OTP</h2>
        <p className="text-gray-600">Code sent to {email}</p>
      </div>

      <form onSubmit={handleVerify}>
        <div className="mb-6">
          <input
            type="text"
            maxLength="6"
            pattern="[0-9]{6}"
            value={otp}
            onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            required
            className="w-full px-4 py-3 text-center text-2xl font-bold border border-gray-300 rounded-lg focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            placeholder="000000"
          />
          <p className="text-sm text-gray-500 mt-2 text-center">Enter 6-digit code</p>
        </div>

        <button
          type="submit"
          disabled={loading || otp.length !== 6}
          className="w-full py-3 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Verifying..." : "Verify"}
        </button>

        <div className="mt-4 text-center">
          <button
            type="button"
            className="text-sm text-emerald-600 hover:text-emerald-700"
          >
            Resend code
          </button>
        </div>
      </form>
    </div>
  );
};

export default OtpForm;