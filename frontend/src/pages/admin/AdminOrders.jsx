import { useState, useEffect } from "react";
import { RefreshCw, Clock, ChefHat, CheckCircle, XCircle, PackageCheck } from "lucide-react";
import axios from "axios";

const API_BASE = "http://localhost:5211/api";

const STATUS_CONFIG = {
  pending:    { label: "Pending",    color: "bg-yellow-100 text-yellow-700 border-yellow-200",  icon: <Clock        className="w-3.5 h-3.5" /> },
  preparing:  { label: "Preparing",  color: "bg-blue-100   text-blue-700   border-blue-200",    icon: <ChefHat      className="w-3.5 h-3.5" /> },
  ready:      { label: "Ready",      color: "bg-green-100  text-green-700  border-green-200",   icon: <PackageCheck className="w-3.5 h-3.5" /> },
  completed:  { label: "Completed",  color: "bg-gray-100   text-gray-600   border-gray-200",    icon: <CheckCircle  className="w-3.5 h-3.5" /> },
  cancelled:  { label: "Cancelled",  color: "bg-red-100    text-red-600    border-red-200",     icon: <XCircle      className="w-3.5 h-3.5" /> },
};

const STATUS_FLOW = ["pending", "preparing", "ready", "completed", "cancelled"];

export default function AdminOrders() {
  const [orders,      setOrders]      = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [updating,    setUpdating]    = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/admin/orders`, { withCredentials: true });
      setOrders(res.data.orders || []);
    } catch { setOrders([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      await axios.put(`${API_BASE}/admin/order-status/${orderId}`, { status: newStatus }, { withCredentials: true });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: newStatus } : o));
    } catch {
      undefined;
    }
    finally { setUpdating(null); }
  };

  const filtered = statusFilter === "all"
    ? orders
    : orders.filter(o => o.status === statusFilter);

  const counts = STATUS_FLOW.reduce((acc, s) => {
    acc[s] = orders.filter(o => o.status === s).length;
    return acc;
  }, {});

  const formatDate = (iso) => new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata", day: "2-digit", month: "short",
    hour: "2-digit", minute: "2-digit", hour12: true,
  });

  return (
    <div>

      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order Requests</h1>
          <p className="text-sm text-gray-400 mt-0.5">{orders.length} total orders</p>
        </div>
        <button
          onClick={fetchOrders}
          className="flex items-center gap-2 border border-gray-200 bg-white text-gray-600 px-4 py-2 rounded-full text-sm font-semibold hover:border-[#1e3932] hover:text-[#1e3932] transition-colors shadow-sm"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>


      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        {STATUS_FLOW.map(s => {
          const cfg = STATUS_CONFIG[s];
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(prev => prev === s ? "all" : s)}
              className={`rounded-xl border p-3 text-left transition-all shadow-sm hover:shadow
                ${statusFilter === s ? "ring-2 ring-[#1e3932] bg-white" : "bg-white"}`}
            >
              <div className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded-full border mb-2 ${cfg.color}`}>
                {cfg.icon}{cfg.label}
              </div>
              <p className="text-2xl font-bold text-gray-900">{counts[s] || 0}</p>
            </button>
          );
        })}
      </div>


      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-[#1e3932] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400 text-sm">No orders found.</div>
      ) : (
        <div className="space-y-4">
          {filtered.map(order => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
            return (
              <div key={order._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">


                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-wrap gap-3">
                  <div className="flex items-center gap-3">

                    <div className="bg-[#1e3932] text-white px-3 py-1.5 rounded-lg">
                      <p className="text-[10px] text-white/60 leading-none mb-0.5">TOKEN</p>
                      <p className="text-sm font-bold tracking-widest leading-none">{order.token}</p>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800">{order.userName}</p>
                      <p className="text-xs text-gray-400">{order.userEmail}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-xs text-gray-400">{formatDate(order.createdAt)}</p>

                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${cfg.color}`}>
                      {cfg.icon}{cfg.label}
                    </span>
                  </div>
                </div>


                <div className="px-5 py-3">
                  <div className="space-y-1.5">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">
                          <span className="font-medium">{item.name}</span>
                          <span className="text-gray-400 ml-1.5">×{item.qty}</span>
                        </span>
                        <span className="text-gray-600 font-medium">₹ {(item.price * item.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>


                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div className="text-xs text-gray-400 space-y-0.5">
                      <p>Subtotal: ₹ {order.subtotal?.toFixed(2)}</p>
                      <p>Tax (5%): ₹ {order.tax?.toFixed(2)}</p>
                    </div>
                    <p className="text-base font-bold text-[#1e3932]">₹ {order.total?.toFixed(2)}</p>
                  </div>
                </div>


                {order.status !== "completed" && order.status !== "cancelled" && (
                  <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-gray-400 font-semibold mr-1">Update:</span>
                    {STATUS_FLOW.filter(s => s !== order.status && s !== "cancelled" || s === "cancelled").map(s => {
                      const c = STATUS_CONFIG[s];
                      if (s === order.status) return null;
                      return (
                        <button
                          key={s}
                          onClick={() => handleStatusChange(order._id, s)}
                          disabled={updating === order._id}
                          className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-all
                            ${s === "cancelled"
                              ? "border-red-200 text-red-500 hover:bg-red-50"
                              : "border-[#1e3932]/30 text-[#1e3932] hover:bg-[#1e3932] hover:text-white"
                            } disabled:opacity-50`}
                        >
                          {updating === order._id
                            ? <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                            : c.icon
                          }
                          {c.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
