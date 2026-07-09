import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_BASE = "http://localhost:5211/api";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [step,    setStep]    = useState("email");
  const [email,   setEmail]   = useState("");
  const [otp,     setOtp]     = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    if (!email.trim()) return;
    setLoading(true); setError("");
    try {
      await axios.post(`${API_BASE}/admin/send-otp`, { email });
      setStep("otp");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP");
    } finally { setLoading(false); }
  };

  const handleVerify = async () => {
    const otpStr = otp.join("");
    if (otpStr.length !== 6) { setError("Enter complete 6-digit OTP"); return; }
    setLoading(true); setError("");
    try {
      await axios.post(`${API_BASE}/admin/verify-otp`, { email, otp: otpStr }, { withCredentials: true });
      navigate("/admin");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid OTP");
    } finally { setLoading(false); }
  };

  const handleOtpChange = (val, idx) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp]; next[idx] = val.slice(-1); setOtp(next);
    if (val && idx < 5) document.getElementById(`adm-otp-${idx + 1}`)?.focus();
  };
  const handleOtpKey = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0)
      document.getElementById(`adm-otp-${idx - 1}`)?.focus();
  };

  return (
    <div className="min-h-screen bg-[#f2f0eb] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">


        <div className="bg-[#1e3932] px-8 py-8 flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-lg">
            <img src="/main.png" alt="Starbucks" className="w-12 h-12 object-contain" />
          </div>
          <div className="text-center">
            <p className="text-white font-bold text-lg">Admin Portal</p>
            <p className="text-white/60 text-xs tracking-widest uppercase mt-0.5">Starbucks India</p>
          </div>
        </div>

        <div className="px-8 py-8">
          {step === "email" ? (
            <form onSubmit={handleSendOtp}>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Admin Login</h2>
              <p className="text-xs text-gray-400 mb-6">Enter your admin email to receive OTP</p>

              <label className="block text-xs font-semibold text-gray-500 tracking-widest mb-2 uppercase">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setError(""); }}
                placeholder="admin@starbucks.com"
                className="w-full border-b-2 border-gray-200 focus:border-[#1e3932] outline-none py-2 text-sm text-gray-700 bg-transparent transition-colors"
                autoFocus
              />
              {error && <p className="text-red-500 text-xs mt-2">{error}</p>}

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className={`w-full mt-8 py-3 rounded-full text-sm font-semibold transition-all
                  ${email.trim() && !loading
                    ? "bg-[#1e3932] text-white hover:bg-[#2d5a4a]"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"}`}
              >
                {loading ? "Sending OTP..." : "Continue"}
              </button>
            </form>
          ) : (
            <>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Enter OTP</h2>
              <p className="text-xs text-gray-500 mb-1">
                OTP sent to <span className="font-semibold text-gray-700">{email}</span>
              </p>
              <button
                onClick={() => { setStep("email"); setOtp(["","","","","",""]); setError(""); }}
                className="text-[#00704A] text-xs hover:underline mb-6 block"
              >
                Change email
              </button>

              <div className="flex gap-3 justify-center mb-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`adm-otp-${idx}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(e.target.value, idx)}
                    onKeyDown={e => handleOtpKey(e, idx)}
                    className="w-11 h-12 text-center text-lg font-bold border-b-2 border-gray-300 focus:border-[#1e3932] outline-none bg-transparent transition-colors"
                    autoFocus={idx === 0}
                  />
                ))}
              </div>

              {error && <p className="text-red-500 text-xs mt-2 text-center">{error}</p>}

              <p className="text-xs text-gray-400 text-center mt-3">
                Didn't receive?{" "}
                <button onClick={handleSendOtp} className="text-[#00704A] font-semibold hover:underline">
                  Resend
                </button>
              </p>

              <button
                onClick={handleVerify}
                disabled={otp.join("").length !== 6 || loading}
                className={`w-full mt-8 py-3 rounded-full text-sm font-semibold transition-all
                  ${otp.join("").length === 6 && !loading
                    ? "bg-[#1e3932] text-white hover:bg-[#2d5a4a]"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"}`}
              >
                {loading ? "Verifying..." : "Login"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
