import { useEffect, useState } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { LayoutGrid, ClipboardList, LogOut, Users } from "lucide-react";
import axios from "axios";

const API_BASE = "http://localhost:5211/api";

export default function AdminLayout() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [admin,   setAdmin]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);


  useEffect(() => {
    axios.get(`${API_BASE}/admin/me`, { withCredentials: true })
      .then(res => {
        setAdmin(res.data.admin);
        setLoading(false);
      })
      .catch(() => {
        navigate("/admin/login");
      });
  }, [navigate]);


  useEffect(() => {
    if (!admin) return;
    axios.get(`${API_BASE}/admin/orders`, { withCredentials: true })
      .then(res => {
        const pending = (res.data.orders || []).filter(o => o.status === "pending").length;
        setPendingCount(pending);
      })
      .catch(() => {});
  }, [admin]);

  const handleLogout = async () => {
    await axios.post(`${API_BASE}/admin/logout`, {}, { withCredentials: true }).catch(() => {});
    navigate("/admin/login");
  };

  const navItems = [
    { label: "Products", href: "/admin",        icon: <LayoutGrid className="w-4 h-4" /> },
    { label: "Users",    href: "/admin/users",  icon: <Users className="w-4 h-4" /> },
    { label: "Orders",   href: "/admin/orders", icon: <ClipboardList className="w-4 h-4" /> },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f2f0eb] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#1e3932] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f2f0eb] flex flex-col">


      <header className="w-full bg-[#1e3932] sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-14 h-16 flex items-center justify-between gap-6">


          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow">
              <img src="/main.png" alt="Starbucks" className="w-7 h-7 object-contain" />
            </div>
            <div className="hidden sm:block">
              <p className="text-white font-bold text-sm leading-tight">Starbucks</p>
              <p className="text-white/50 text-[10px] tracking-widest uppercase leading-tight">Admin Panel</p>
            </div>
          </div>


          <nav className="flex items-center gap-1">
            {navItems.map(item => {
              const isActive = location.pathname === item.href ||
                (item.href === "/admin" && location.pathname === "/admin/");
              return (
                <button
                  key={item.label}
                  onClick={() => navigate(item.href)}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-150
                    ${isActive
                      ? "bg-white text-[#1e3932]"
                      : "text-white/80 hover:text-white hover:bg-white/10"
                    }`}
                >
                  {item.icon}
                  {item.label}

                  {item.label === "Orders" && pendingCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                      {pendingCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>


          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block text-right">
              <p className="text-white text-xs font-semibold leading-tight">{admin?.name}</p>
              <p className="text-white/50 text-[10px] leading-tight truncate max-w-[140px]">{admin?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-white/70 hover:text-white text-xs font-medium transition-colors px-2 py-1.5 rounded-lg hover:bg-white/10"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>


      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-14 py-8">
        <Outlet />
      </main>
    </div>
  );
}
