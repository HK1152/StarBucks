import { useState, useEffect, useRef } from "react";
import { Search, ShoppingCart, User, X, Menu } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../services/api";
import AuthModal from "./AuthModal";

const navLinks = [
  { label: "Home",              href: "/"         },
  { label: "Gift",              href: "#"         },
  { label: "Order",             href: "/ordering" },
  { label: "Pay",               href: "#"         },
  { label: "Store",             href: "#"         },
  { label: "Corporate Gifting", href: "#"         },
];

export default function Header() {
  const navigate  = useNavigate();
  const location  = useLocation();

  const [activeLink,     setActiveLink]     = useState("Home");
  const [searchQuery,    setSearchQuery]    = useState("");
  const [searchResults,  setSearchResults]  = useState([]);
  const [searchOpen,     setSearchOpen]     = useState(false);
  const [cartCount,      setCartCount]      = useState(0);
  const [authOpen,       setAuthOpen]       = useState(false);
  const [user,           setUser]           = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading,        setLoading]        = useState(false);

  const searchRef = useRef(null);


  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { setUser(null); }
    }
  }, []);


  useEffect(() => {
    const fetchCartCount = async () => {
      try {
        const res = await api.get(`/users/cart`);
        setCartCount(res.data.cart?.length || 0);
      } catch {
        setCartCount(0);
      }
    };
    if (user) fetchCartCount();
    else setCartCount(0);

    const handler = (e) => setCartCount(e.detail || 0);
    window.addEventListener("cartUpdated", handler);
    return () => window.removeEventListener("cartUpdated", handler);
  }, [user]);


  useEffect(() => {
    const matched = navLinks.find(l => l.href !== "#" && location.pathname === l.href);
    if (matched) setActiveLink(matched.label);
    else if (location.pathname === "/") setActiveLink("Home");
  }, [location.pathname]);


  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return; }
    const delay = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/products`);
        const all = res.data.products || [];
        setSearchResults(
          all.filter(p => p.name?.toLowerCase().includes(searchQuery.toLowerCase()))
        );
      } catch {
        setSearchResults([]);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(delay);
  }, [searchQuery]);


  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  const handleLogout = async () => {
    try {
      await api.post(`/users/logout`, {});
    } catch {
      undefined;
    }
    localStorage.removeItem("user");
    setUser(null);
    setCartCount(0);
    navigate("/");
  };

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    setAuthOpen(false);
  };

  return (
    <header className="w-full bg-white shadow-sm sticky top-0 z-50">
      {authOpen && (
        <AuthModal onClose={() => setAuthOpen(false)} onSuccess={handleAuthSuccess} />
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">


          <div className="shrink-0">
            <a href="/" aria-label="Starbucks Home">
              <img src="/main.png" alt="Starbucks" className="h-12 w-12 object-contain" />
            </a>
          </div>


          <nav className="hidden md:flex items-center gap-1 ml-6">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => { setActiveLink(link.label); navigate(link.href); }}
                className={`px-3 py-1.5 text-sm font-medium rounded-full transition-colors duration-150
                  ${activeLink === link.label
                    ? "text-[#00704A] border-b-2 border-[#00704A]"
                    : "text-gray-700 hover:text-[#00704A]"
                  }`}
              >
                {link.label}
              </button>
            ))}
          </nav>


          <div className="flex items-center gap-3 ml-auto">


            <div ref={searchRef} className="relative hidden sm:block">
              <div className="flex items-center bg-gray-100 rounded-full px-3 py-1.5 w-52 lg:w-64">
                <Search className="text-gray-400 w-4 h-4 shrink-0" />
                <input
                  type="text"
                  placeholder="Looking for something specific?"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true); }}
                  onFocus={() => setSearchOpen(true)}
                  className="bg-transparent ml-2 text-sm text-gray-700 placeholder-gray-400 outline-none w-full"
                />
                {searchQuery && (
                  <button onClick={() => { setSearchQuery(""); setSearchResults([]); }}
                    className="ml-1 text-gray-400 hover:text-gray-600" aria-label="Clear">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {searchOpen && searchQuery && (
                <div className="absolute top-10 left-0 w-full bg-white rounded-xl shadow-lg border border-gray-100 z-50 overflow-hidden">
                  {loading ? (
                    <p className="text-sm text-gray-400 px-4 py-3">Searching...</p>
                  ) : searchResults.length > 0 ? (
                    <ul>
                      {searchResults.map((p) => (
                        <li key={p._id}
                          onClick={() => { navigate("/ordering"); setSearchOpen(false); setSearchQuery(""); }}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer">
                          <div>
                            <p className="text-sm font-medium text-gray-800">{p.name}</p>
                            <p className="text-xs text-gray-400">₹ {p.price}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-400 px-4 py-3">No products found</p>
                  )}
                </div>
              )}
            </div>


            <button
              onClick={() => user ? navigate("/cart") : setAuthOpen(true)}
              className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Cart"
            >
              <ShoppingCart className="w-5 h-5 text-gray-700" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#00704A] text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>


            <button
              onClick={() => user ? navigate("/profile") : setAuthOpen(true)}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              aria-label="Profile"
            >
              {user?.name ? (
                <div className="w-7 h-7 rounded-full bg-[#00704A] flex items-center justify-center text-white text-xs font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              ) : (
                <User className="w-5 h-5 text-gray-700" />
              )}
            </button>


            <button
              className="md:hidden p-2 rounded-full hover:bg-gray-100 transition-colors"
              onClick={() => setMobileMenuOpen(p => !p)}
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-gray-700" /> : <Menu className="w-5 h-5 text-gray-700" />}
            </button>
          </div>
        </div>


        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 py-3">
            <div className="flex items-center bg-gray-100 rounded-full px-3 py-2 mb-3 mx-1">
              <Search className="text-gray-400 w-4 h-4 shrink-0" />
              <input
                type="text"
                placeholder="Looking for something specific?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent ml-2 text-sm text-gray-700 placeholder-gray-400 outline-none w-full"
              />
            </div>
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => { setActiveLink(link.label); setMobileMenuOpen(false); navigate(link.href); }}
                className={`block w-full text-left px-3 py-2.5 text-sm font-medium rounded-lg mx-1 mb-0.5
                  ${activeLink === link.label ? "text-[#00704A] bg-green-50" : "text-gray-700 hover:bg-gray-50"}`}
              >
                {link.label}
              </button>
            ))}
            {user && (
              <button
                onClick={handleLogout}
                className="block w-full text-left px-3 py-2.5 text-sm font-medium text-red-500 rounded-lg mx-1 mt-1 hover:bg-red-50"
              >
                Sign Out
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
