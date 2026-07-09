import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Pencil, LogOut, Check, X } from "lucide-react";
import api from "../services/api";

const STATIC_BASE = "http://localhost:5211";

export default function Profile() {
  const navigate = useNavigate();
  const fileRef  = useRef(null);

  const [user,       setUser]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [editName,   setEditName]   = useState(false);
  const [nameVal,    setNameVal]    = useState("");
  const [saving,     setSaving]     = useState(false);
  const [imgLoading, setImgLoading] = useState(false);
  const [error,      setError]      = useState("");

  const fetchProfile = useCallback(async () => {
    try {
      const res = await api.get(`/users/profile`);
      setUser(res.data.user);
      setNameVal(res.data.user.name);
    } catch {
      navigate("/");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const handleSaveName = async () => {
    if (!nameVal.trim()) return;
    setSaving(true);
    setError("");
    try {
      const res = await api.put(`/users/profile/name`, { name: nameVal.trim() });
      const updated = res.data.user;
      setUser(updated);
      localStorage.setItem("user", JSON.stringify({ _id: updated._id, name: updated.name, email: updated.email }));
      setEditName(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update name");
    } finally {
      setSaving(false);
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgLoading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("image", file);
      const res = await api.put(`/users/profile/image`, form);
      setUser(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload image");
    } finally {
      setImgLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post(`/users/logout`, {});
    } catch {
      undefined;
    }
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-[#1e3932] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const imgSrc = user?.Image
    ? `${STATIC_BASE}${user.Image.split("/").map(encodeURIComponent).join("/")}`
    : null;

  const initials = user?.name
    ?.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="w-full min-h-screen bg-gray-50">


      <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-2">
        <p className="text-xs text-gray-500">
          <span className="hover:underline cursor-pointer" onClick={() => navigate("/")}>Profile</span>
          <span className="mx-1">›</span>
          <span className="text-gray-700 font-medium">Account</span>
        </p>
      </div>


      <div className="w-full bg-[#1e3932] relative overflow-hidden" style={{ minHeight: "260px" }}>


        <img
          src="/profile/green-leaf.svg"
          alt=""
          aria-hidden="true"
          className="absolute top-0 left-0 w-8 sm:w-12 lg:w-16 opacity-80 pointer-events-none select-none"
        />


        <img
          src="/profile/green-dots.svg"
          alt=""
          aria-hidden="true"
          className="absolute bottom-0 right-0 w-8 sm:w-12 lg:w-16 opacity-80 pointer-events-none select-none"
        />


        <div className="relative z-10 flex flex-col items-center justify-center py-10 gap-4">


          <div className="relative">

            <div className="w-36 h-36 sm:w-65 sm:h-65 rounded-full border-[5px] border-yellow-500 overflow-hidden bg-white flex items-center justify-center shadow-xl">
              {imgLoading ? (
                <div className="w-10 h-10 border-4 border-[#1e3932] border-t-transparent rounded-full animate-spin" />
              ) : imgSrc ? (
                <img
                  src={imgSrc}
                  alt={user?.name}
                  className="w-full h-full object-cover  "
                  onError={e => { e.target.style.display = "none"; }}
                />
              ) : (
                <span className="text-4xl sm:text-5xl font-bold text-[#1e3932] select-none">
                  {initials}
                </span>
              )}
            </div>


            <button
              onClick={() => fileRef.current?.click()}
              aria-label="Change profile photo"
              className="absolute bottom-[-5%] right-[43%] w-9 h-9 rounded-full overflow-hidden shadow-lg hover:scale-110 transition-transform duration-150 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            >
              <img
                src="/profile/edit-icon-green.svg"
                alt="Edit"
                className="w-full h-full object-cover"
              />
            </button>

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden "
              onChange={handleImageChange}
            />
          </div>


          <div className="text-center mt-1">
            <p className="text-white text-3xl sm:text-4xl font-bold tracking-wide leading-tight">
              {user?.name}
            </p>
            <p className="text-white/60 text-sm font-semibold mt-1 tracking-widest uppercase">
              Welcome Tier
            </p>
          </div>
        </div>
      </div>


      <div className="container mx-auto px-2 sm:px-8 lg:px-0 py-8 max-w-2xl">
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">


          <div className="px-8 py-6 border-b border-gray-100">
            <p className="text-xs text-gray-400 font-semibold tracking-widest mb-3 uppercase">Name</p>

            {editName ? (
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={nameVal}
                  onChange={e => setNameVal(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter")  handleSaveName();
                    if (e.key === "Escape") { setEditName(false); setNameVal(user?.name); }
                  }}
                  className="flex-1 border-b-2 border-[#1e3932] outline-none text-base text-gray-800 py-1.5 bg-transparent font-medium"
                  autoFocus
                />
                <button
                  onClick={handleSaveName}
                  disabled={saving}
                  className="w-9 h-9 bg-[#1e3932] rounded-full flex items-center justify-center hover:bg-[#2d5a4a] transition-colors disabled:opacity-60"
                >
                  <Check className="w-4 h-4 text-white" />
                </button>
                <button
                  onClick={() => { setEditName(false); setNameVal(user?.name); }}
                  className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <p className="text-base font-semibold text-gray-800">{user?.name}</p>
                <button
                  onClick={() => setEditName(true)}
                  className="flex items-center gap-1.5 text-sm text-[#00704A] font-semibold hover:underline"
                >
                  <Pencil className="w-4 h-4" />
                  Edit
                </button>
              </div>
            )}

            {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
          </div>


          <div className="px-8 py-6 border-b border-gray-100">
            <p className="text-xs text-gray-400 font-semibold tracking-widest mb-3 uppercase">Email</p>
            <p className="text-base text-gray-600">{user?.email}</p>
          </div>


          <div className="px-8 py-6">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm font-semibold text-red-500 hover:text-red-600 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}
