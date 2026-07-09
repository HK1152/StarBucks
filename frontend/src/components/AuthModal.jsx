import { useState } from "react";
import axios from "axios";

const API_BASE = "http://localhost:5211/api";


export default function AuthModal({ onClose, onSuccess }) {
  const [step, setStep]           = useState("email");
  const [email, setEmail]         = useState("");
  const [otp, setOtp]             = useState(["", "", "", "", "", ""]);
  const [name, setName]           = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState("");


  const handleSendOtp = async (e) => {
    e?.preventDefault();
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await axios.post(`${API_BASE}/users/send-otp`, { email });
      setIsNewUser(res.data.isNewUser);
      setOtp(["", "", "", "", "", ""]);
      setStep("otp");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP. Try again.");
    } finally {
      setLoading(false);
    }
  };


  const handleOtpContinue = () => {
    const otpStr = otp.join("");
    if (otpStr.length !== 6) { setError("Enter complete 6-digit OTP"); return; }
    setError("");

    if (isNewUser) {

      setStep("name");
    } else {

      submitVerify(otpStr, "");
    }
  };


  const handleNameContinue = (e) => {
    e?.preventDefault();
    if (!name.trim()) { setError("Please enter your name"); return; }
    setError("");
    submitVerify(otp.join(""), name.trim());
  };


  const submitVerify = async (otpStr, userName) => {
    setLoading(true);
    setError("");
    try {
      const body = { email, otp: otpStr };
      if (userName) body.name = userName;

      const res = await axios.post(`${API_BASE}/users/verify-otp`, body, { withCredentials: true });
      const { user } = res.data;
      localStorage.setItem("user", JSON.stringify(user));
      onSuccess(user);
    } catch (err) {
      const msg = err.response?.data?.message || "Something went wrong. Try again.";
      setError(msg);

      if (msg.toLowerCase().includes("otp") || msg.toLowerCase().includes("expired")) {
        setStep("otp");
      }
    } finally {
      setLoading(false);
    }
  };


  const handleOtpChange = (val, idx) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[idx] = val.slice(-1);
    setOtp(next);
    if (val && idx < 5) document.getElementById(`otp-${idx + 1}`)?.focus();
  };

  const handleOtpKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      document.getElementById(`otp-${idx - 1}`)?.focus();
    }
  };

  const otpComplete = otp.join("").length === 6;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4">


        <div className="flex justify-center pt-8 pb-2">
          <div className="w-16 h-16 rounded-full border-4 border-[#1e3932] flex items-center justify-center bg-white shadow-md overflow-hidden">
            <img
              src="/footer/logo.png"
              alt="Starbucks"
              className="w-12 h-12 object-contain"
            />
          </div>
        </div>


        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-sm font-bold text-[#00704A] hover:underline"
        >
          SKIP
        </button>

        <div className="px-8 pb-8 pt-2">


          <div className="flex items-center justify-center gap-2 mb-6">
            {["email", "otp", ...(isNewUser ? ["name"] : [])].map((s) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full transition-colors ${
                  step === s ? "bg-[#1e3932]" : "bg-gray-300"
                }`} />
              </div>
            ))}
          </div>


          {step === "email" && (
            <form onSubmit={handleSendOtp}>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Login / Sign Up</h2>
              <p className="text-xs text-gray-400 mb-6">
                Enter your email to receive a one-time password
              </p>

              <label className="block text-xs font-semibold text-gray-500 tracking-widest mb-2">
                EMAIL ADDRESS
              </label>
              <input
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setError(""); }}
                placeholder="Enter Email to Continue"
                className="w-full border-b border-gray-300 focus:border-[#1e3932] outline-none py-2 text-sm text-gray-700 placeholder-gray-400 bg-transparent transition-colors"
                autoFocus
              />
              {error && <p className="text-red-500 text-xs mt-2">{error}</p>}

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className={`w-full mt-10 py-3 rounded-full text-sm font-semibold transition-all duration-200
                  ${email.trim() && !loading
                    ? "bg-[#1e3932] text-white hover:bg-[#2d5a4a]"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
              >
                {loading ? "Sending OTP..." : "Continue"}
              </button>
            </form>
          )}


          {step === "otp" && (
            <>
              <h2 className="text-xl font-bold text-gray-900 mb-1">
                {isNewUser ? "Sign Up" : "Welcome Back"}
              </h2>
              <p className="text-xs text-gray-500 mb-1">
                OTP sent to{" "}
                <span className="font-semibold text-gray-700">{email}</span>
              </p>
              <button
                onClick={() => { setStep("email"); setOtp(["","","","","",""]); setError(""); }}
                className="text-[#00704A] text-xs hover:underline mb-5 block"
              >
                Change email
              </button>


              <div className="flex gap-3 justify-center mb-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    id={`otp-${idx}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(e.target.value, idx)}
                    onKeyDown={e => handleOtpKeyDown(e, idx)}
                    className="w-11 h-12 text-center text-lg font-bold border-b-2 border-gray-300 focus:border-[#1e3932] outline-none bg-transparent transition-colors"
                    autoFocus={idx === 0}
                  />
                ))}
              </div>

              {error && <p className="text-red-500 text-xs mt-2 text-center">{error}</p>}

              <p className="text-xs text-gray-400 text-center mt-3">
                Didn't receive OTP?{" "}
                <button
                  onClick={() => { handleSendOtp(); }}
                  className="text-[#00704A] font-semibold hover:underline"
                >
                  Resend
                </button>
              </p>

              <button
                onClick={handleOtpContinue}
                disabled={!otpComplete || loading}
                className={`w-full mt-8 py-3 rounded-full text-sm font-semibold transition-all duration-200
                  ${otpComplete && !loading
                    ? "bg-[#1e3932] text-white hover:bg-[#2d5a4a]"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
              >
                {loading ? "Please wait..." : "Continue"}
              </button>
            </>
          )}

          {step === "name" && (
            <form onSubmit={handleNameContinue}>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Create Account</h2>
              <p className="text-xs text-gray-500 mb-6">
                One last step — tell us your name
              </p>

              <label className="block text-xs font-semibold text-gray-500 tracking-widest mb-2">
                YOUR NAME
              </label>
              <input
                type="text"
                value={name}
                onChange={e => { setName(e.target.value); setError(""); }}
                placeholder="Enter your full name"
                className="w-full border-b border-gray-300 focus:border-[#1e3932] outline-none py-2 text-sm text-gray-700 placeholder-gray-400 bg-transparent transition-colors"
                autoFocus
              />
              {error && <p className="text-red-500 text-xs mt-2">{error}</p>}

              <button
                type="submit"
                disabled={loading || !name.trim()}
                className={`w-full mt-10 py-3 rounded-full text-sm font-semibold transition-all duration-200
                  ${name.trim() && !loading
                    ? "bg-[#1e3932] text-white hover:bg-[#2d5a4a]"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
              >
                {loading ? "Creating account..." : "Create Account"}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
