import { useEffect, useState } from "react";
import { RefreshCw, Trash2, UserRound } from "lucide-react";
import axios from "axios";

const API_BASE = "http://localhost:5211/api";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/users`, { withCredentials: true });
      setUsers(res.data.users || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDelete = async (userId) => {
    setDeleting(userId);
    try {
      await axios.delete(`${API_BASE}/users/${userId}`, { withCredentials: true });
      setUsers(prev => prev.filter(user => user._id !== userId));
    } catch {
      fetchUsers();
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Users</h1>
          <p className="text-sm text-gray-400 mt-0.5">{users.length} registered users</p>
        </div>
        <button
          onClick={fetchUsers}
          className="flex items-center gap-2 border border-gray-200 bg-white text-gray-600 px-4 py-2 rounded-full text-sm font-semibold hover:border-[#1e3932] hover:text-[#1e3932] transition-colors shadow-sm"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-[#1e3932] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-20 text-gray-400 text-sm">No users found.</div>
      ) : (
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          {users.map(user => (
            <div key={user._id} className="flex items-center justify-between gap-4 px-5 py-4 border-b border-gray-100 last:border-b-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#f2f0eb] text-[#1e3932] flex items-center justify-center shrink-0">
                  <UserRound className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-800 truncate">{user.name || "User"}</p>
                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(user._id)}
                disabled={deleting === user._id}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-red-200 text-red-500 hover:bg-red-50 disabled:opacity-50"
              >
                {deleting === user._id ? (
                  <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
