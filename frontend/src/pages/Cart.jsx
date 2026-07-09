import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, ChevronRight, MapPin, Truck } from "lucide-react";
import api from "../services/api";
import AuthModal from "../components/AuthModal";

const STATIC_BASE = "http://localhost:5211";
const TAX_RATE = 0.05;

const NEARBY_CAFES = [
  { name: "Starbucks — Ahmedabad One Mall", address: "Ahmedabad One Mall, Vastrapur" },
  { name: "Starbucks — Palladium Mall", address: "Palladium Mall, S.G. Highway" },
  { name: "Starbucks — Iscon Mega Mall", address: "Iscon Mega Mall, S.G. Highway" },
  { name: "Starbucks — Alpha One Mall", address: "Alpha One Mall, Vastrapur" },
  { name: "Starbucks — Acropolis Mall", address: "Acropolis Mall, Ellisbridge" },
];

export default function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [orderDone, setOrderDone] = useState(null);
  const [error, setError] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [showCafes, setShowCafes] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      const res = await api.get("/users/cart");
      setCart(res.data.cart || []);
      
    } catch (err) {
      if (err.response?.status === 401) setAuthOpen(true);
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  // console.log(cart);
  const updateQty = async (itemId, newQty) => {
    setCart(prev => newQty <= 0
      ? prev.filter(i => i._id !== itemId)
      : prev.map(i => i._id === itemId ? { ...i, quantity: newQty } : i)
    );
    try {
      if (newQty <= 0) await api.delete(`/users/cart/${itemId}`);
      else await api.put(`/users/cart/${itemId}`, { quantity: newQty });
      window.dispatchEvent(new CustomEvent("cartUpdated", {}));
    } catch { fetchCart(); }
  };

  const confirmDineIn = async () => {
    setShowCafes(false);
    setPlacing(true); setError("");
    try {
      const res = await api.post("/users/place-order", { orderType: "dine-in" });
      setOrderDone({ token: res.data.token, orderType: "dine-in", total: res.data.total });
      setCart([]);
      window.dispatchEvent(new CustomEvent("cartUpdated", { detail: 0 }));
    } catch (err) {
      if (err.response?.status === 401) setAuthOpen(true);
      else setError(err.response?.data?.message || "Failed to place order");
    } finally { setPlacing(false); }
  };

  const subtotal = cart.reduce((s, i) => s + (i.product?.price || 0) * i.quantity, 0);
  const tax = +(subtotal * TAX_RATE).toFixed(2);
  const total = +(subtotal + tax).toFixed(2);

  const imgUrl = (p) => p
    ? `${STATIC_BASE}${p.split("/").map(encodeURIComponent).join("/")}`
    : null;

  if (orderDone) {
    const isDineIn = orderDone.orderType === "dine-in";
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6 px-4">
        <div className="w-20 h-20 rounded-full bg-[#1e3932] flex items-center justify-center">
          {isDineIn ? <ShoppingBag className="w-10 h-10 text-white" /> : <Truck className="w-10 h-10 text-white" />}
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Order Placed!</h2>
        <p className="text-gray-500 text-sm text-center">Your order confirmation has been sent to your email.</p>
        <div className="bg-[#f2f0eb] rounded-2xl px-10 py-6 text-center">
          <p className="text-xs text-gray-500 mb-1 tracking-widest">{isDineIn ? "TABLE TOKEN" : "DELIVERY TOKEN"}</p>
          <p className="text-4xl font-bold text-[#1e3932] tracking-widest">{orderDone.token}</p>
          <p className="text-xs text-gray-400 mt-2">{isDineIn ? "Show this at the counter" : "Use this to track your delivery"}</p>
        </div>
        <p className="text-lg font-bold text-gray-800">Total Paid: ₹ {orderDone.total}</p>
        <button onClick={() => navigate("/ordering")}
          className="bg-[#1e3932] text-white px-8 py-3 rounded-full text-sm font-semibold hover:bg-[#2d5a4a] transition-colors">
          Order More
        </button>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-white">

      {authOpen && (
        <AuthModal
          onClose={() => { setAuthOpen(false); navigate("/"); }}
          onSuccess={(user) => { localStorage.setItem("user", JSON.stringify(user)); setAuthOpen(false); fetchCart(); }}
        />
      )}

      {showCafes && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="bg-[#1e3932] px-6 py-4 flex items-center gap-3">
              <MapPin className="w-5 h-5 text-white" />
              <div>
                <p className="text-white font-bold text-sm">Nearest Starbucks Cafes</p>
                <p className="text-white/60 text-xs">Select a cafe to dine-in</p>
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {NEARBY_CAFES.map((cafe, i) => (
                <button key={i}
                  onClick={() => window.open(`https://www.google.com/maps/search/${encodeURIComponent(cafe.name + " " + cafe.address)}`, "_blank")}
                  className="w-full flex items-start gap-3 px-5 py-4 hover:bg-gray-50 text-left transition-colors">
                  <div className="w-8 h-8 rounded-full bg-[#e8f5e9] flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4 text-[#1e3932]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{cafe.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{cafe.address}</p>
                  </div>
                </button>
              ))}
            </div>
            <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
              <button onClick={() => setShowCafes(false)}
                className="flex-1 py-2.5 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={confirmDineIn} disabled={placing}
                className="flex-1 py-2.5 rounded-full bg-[#1e3932] text-white text-sm font-semibold hover:bg-[#2d5a4a] transition-colors disabled:opacity-60">
                {placing ? "Placing..." : "Confirm Order"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-2">
        <p className="text-xs text-gray-500 flex items-center gap-1">
          <span className="cursor-pointer hover:underline" onClick={() => navigate("/")}>Home</span>
          <ChevronRight className="w-3 h-3" />
          <span className="cursor-pointer hover:underline" onClick={() => navigate("/ordering")}>Order</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-gray-700 font-medium">Your Cart</span>
        </p>
      </div>

      <div className="w-full border-b border-gray-100 bg-white">
        <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 font-semibold tracking-widest">🍽 DINE-IN AT</p>
            <p className="text-base font-bold text-gray-900">Ahmedabad Dom Arrivals</p>
          </div>
          <p className="text-xs text-gray-400">Store 8.95 Kms away</p>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-6 max-w-3xl">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-[#1e3932] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : cart.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-20">
            <ShoppingBag className="w-16 h-16 text-gray-200" />
            <p className="text-gray-400 text-sm">Your cart is empty</p>
            <button onClick={() => navigate("/ordering")}
              className="bg-[#1e3932] text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-[#2d5a4a] transition-colors">
              Browse Menu
            </button>
          </div>
        ) : (
          <>
            <div className="divide-y divide-gray-100">
              {cart.map(item => {
                const p = item.product;
                const cat = (p?.category || "").toLowerCase();
                const itemVal = Array.isArray(p?.item) ? (p.item[0] || "").toLowerCase() : String(p?.item || "").toLowerCase();
                const isFood = cat.startsWith("food");
                const isDrink = cat.startsWith("drinks");
                const isVeg = itemVal === "veg";
                const isHot = itemVal === "hot";
                return (
                  <div key={item._id} className="flex items-center gap-4 py-5">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#f5f0e8] shrink-0 flex items-center justify-center">
                      {imgUrl(p?.Image)
                        ? <img src={imgUrl(p.Image)} alt={p?.name} className="w-full h-full object-contain" onError={e => { e.target.style.display = "none"; }} />
                        : <ShoppingBag className="w-6 h-6 text-gray-300" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      {isFood && (
                        <span className={`inline-flex items-center justify-center w-3 h-3 border-2 mb-1 ${isVeg ? "border-green-600" : "border-red-500"}`}>
                          <span className={`block w-1.5 h-1.5 rounded-full ${isVeg ? "bg-green-600" : "bg-red-500"}`} />
                        </span>
                      )}
                      {isDrink && (
                        <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full mb-1 w-fit ${isHot ? "bg-orange-50 text-orange-600 border border-orange-200" : "bg-blue-50 text-blue-600 border border-blue-200"}`}>
                          {isHot ? "🔥 Hot" : "❄️ Cold"}
                        </span>
                      )}
                      <p className="text-sm font-bold text-gray-800 leading-tight">{p?.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{Array.isArray(p?.item) ? p.item.join(", ") : p?.item} • {p?.size}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => updateQty(item._id, item.quantity - 1)}
                        className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:border-[#1e3932] hover:text-[#1e3932] transition-colors">
                        {item.quantity === 1 ? <Trash2 className="w-3.5 h-3.5 text-red-400" /> : <Minus className="w-3.5 h-3.5" />}
                      </button>
                      <span className="w-6 text-center text-sm font-bold text-gray-800">{item.quantity}</span>
                      <button onClick={() => updateQty(item._id, item.quantity + 1)}
                        className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center hover:border-[#1e3932] hover:text-[#1e3932] transition-colors">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-sm font-bold text-gray-800 w-20 text-right shrink-0">₹ {(p?.price * item.quantity).toFixed(2)}</p>
                  </div>
                );
              })}
            </div>

            <button onClick={() => navigate("/ordering")} className="text-[#00704A] text-sm font-semibold hover:underline mt-2 block">
              + Add More Items
            </button>

            <div className="mt-6 bg-[#1e3932] rounded-xl px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-yellow-400 text-lg">★</span>
                <span className="text-white text-sm font-medium">Rewards and Offers</span>
              </div>
              <span className="text-white/60 text-xs">0 offers</span>
            </div>

            <div className="mt-6 bg-[#f2f0eb] rounded-2xl px-6 py-5">
              <p className="text-sm font-bold text-gray-800 tracking-widest mb-4">BILL DETAIL</p>
              <div className="flex justify-between text-sm text-gray-600 mb-2"><span>Sub Total</span><span>₹ {subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm text-gray-600 mb-2"><span>Discount</span><span className="text-green-600">- ₹ 0.00</span></div>
              <div className="flex justify-between text-sm text-gray-600 mb-4"><span>Taxes (5%)</span><span>₹ {tax.toFixed(2)}</span></div>
              <div className="border-t border-gray-300 pt-3 flex justify-between">
                <span className="text-sm font-bold text-gray-900 tracking-widest">TOTAL</span>
                <span className="text-sm font-bold text-gray-900">₹ {total.toFixed(2)}</span>
              </div>
            </div>

            {error && <p className="text-red-500 text-sm mt-3 text-center">{error}</p>}

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button onClick={() => navigate("/checkout")}
                className="flex items-center justify-center gap-2 bg-[#1e3932] text-white py-4 rounded-full text-sm font-bold hover:bg-[#2d5a4a] transition-colors">
                <Truck className="w-4 h-4" /> Home Delivery — ₹ {total.toFixed(2)}
              </button>
              <button onClick={() => setShowCafes(true)} disabled={placing}
                className="flex items-center justify-center gap-2 border-2 border-[#1e3932] text-[#1e3932] py-4 rounded-full text-sm font-bold hover:bg-[#1e3932] hover:text-white transition-colors disabled:opacity-60">
                <MapPin className="w-4 h-4" /> {placing ? "Placing..." : `Dine-In at Cafe — ₹ ${total.toFixed(2)}`}
              </button>
            </div>
            <p className="text-xs text-gray-400 text-center mt-3">🚚 Home Delivery — enter address &nbsp;|&nbsp; 🍽 Dine-In — get table token at cafe</p>
          </>
        )}
      </div>
    </div>
  );
}
