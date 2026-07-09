import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingBag, ChevronRight } from "lucide-react";
import api from "../services/api";

const STATIC_BASE = "http://localhost:5211";
const TAX_RATE    = 0.05;
const EMPTY_FORM  = { name: "", phone: "", address: "", city: "", pincode: "" };

export default function Checkout() {
  const navigate = useNavigate();

  const [cart,      setCart]      = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [errors,    setErrors]    = useState({});
  const [placing,   setPlacing]   = useState(false);
  const [orderDone, setOrderDone] = useState(null);
  const [apiError,  setApiError]  = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try { setForm(f => ({ ...f, name: JSON.parse(stored).name || "" })); } catch {
        undefined;
      }
    }
    api.get("/users/profile")
      .then(res => {
        const addr = res.data.user?.address;
        if (addr?.address) {
          setForm(f => ({
            name:    f.name || addr.name || "",
            phone:   addr.phone   || "",
            address: addr.address || "",
            city:    addr.city    || "",
            pincode: addr.pincode || "",
          }));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    api.get("/users/cart")
      .then(res => setCart(res.data.cart || []))
      .catch(() => navigate("/cart"))
      .finally(() => setLoading(false));
  }, [navigate]);

  const subtotal = cart.reduce((s, i) => s + (i.product?.price || 0) * i.quantity, 0);
  const tax      = +(subtotal * TAX_RATE).toFixed(2);
  const total    = +(subtotal + tax).toFixed(2);

  const imgUrl = (p) => p ? `${STATIC_BASE}${p.split("/").map(encodeURIComponent).join("/")}` : null;

  const validate = () => {
    const e = {};
    if (!form.name.trim())                  e.name    = "Name is required";
    if (!/^\d{10}$/.test(form.phone))       e.phone   = "Enter valid 10-digit phone";
    if (!form.address.trim())               e.address = "Address is required";
    if (!form.city.trim())                  e.city    = "City is required";
    if (!/^\d{6}$/.test(form.pincode))      e.pincode = "Enter valid 6-digit pincode";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validate()) return;
    setPlacing(true); setApiError("");
    try {
      const res = await api.post("/users/place-order", {
        orderType: "delivery",
        deliveryAddress: {
          name:    form.name.trim(),
          phone:   form.phone.trim(),
          address: form.address.trim(),
          city:    form.city.trim(),
          pincode: form.pincode.trim(),
        },
      });
      setOrderDone({ token: res.data.token, total: res.data.total });
      window.dispatchEvent(new CustomEvent("cartUpdated", { detail: 0 }));
    } catch (err) {
      setApiError(err.response?.data?.message || "Failed to place order. Try again.");
    } finally { setPlacing(false); }
  };

  if (orderDone) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-6 px-4">
        <div className="w-20 h-20 rounded-full bg-[#1e3932] flex items-center justify-center">
          <ShoppingBag className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Order Placed!</h2>
        <p className="text-gray-500 text-sm text-center">Your order confirmation has been sent to your email.</p>
        <div className="bg-[#f2f0eb] rounded-2xl px-10 py-6 text-center">
          <p className="text-xs text-gray-500 mb-1 tracking-widest">DELIVERY TOKEN</p>
          <p className="text-4xl font-bold text-[#1e3932] tracking-widest">{orderDone.token}</p>
          <p className="text-xs text-gray-400 mt-2">Use this to track your delivery</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl px-6 py-4 text-center max-w-xs w-full">
          <p className="text-xs text-gray-400 mb-1">Delivering to</p>
          <p className="text-sm font-semibold text-gray-800">{form.address}, {form.city} — {form.pincode}</p>
        </div>
        <p className="text-lg font-bold text-gray-800">Total Paid: ₹ {orderDone.total}</p>
        <button onClick={() => navigate("/ordering")}
          className="bg-[#1e3932] text-white px-8 py-3 rounded-full text-sm font-semibold hover:bg-[#2d5a4a] transition-colors">
          Order More
        </button>
      </div>
    );
  }

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-[#1e3932] border-t-transparent rounded-full animate-spin" /></div>;
  if (cart.length === 0) { navigate("/cart"); return null; }

  return (
    <div className="w-full min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-3">
        <p className="text-xs text-gray-500 flex items-center gap-1">
          <span className="cursor-pointer hover:underline" onClick={() => navigate("/")}>Home</span>
          <ChevronRight className="w-3 h-3" />
          <span className="cursor-pointer hover:underline" onClick={() => navigate("/cart")}>Cart</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-gray-700 font-medium">Checkout</span>
        </p>
      </div>

      <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-6">
        <div className="flex flex-col lg:flex-row gap-8">

          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-5">Delivery Details</h2>
              <div className="space-y-4">
                <FormField label="Full Name" error={errors.name}>
                  <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Enter your full name" className={inputCls(errors.name)} />
                </FormField>
                <FormField label="Phone Number" error={errors.phone}>
                  <input type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="10-digit mobile number" className={inputCls(errors.phone)} />
                </FormField>
                <FormField label="Address" error={errors.address}>
                  <textarea value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="House/Flat no., Street, Area" rows={2} className={`${inputCls(errors.address)} resize-none`} />
                </FormField>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="City" error={errors.city}>
                    <input type="text" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="City" className={inputCls(errors.city)} />
                  </FormField>
                  <FormField label="Pincode" error={errors.pincode}>
                    <input type="text" value={form.pincode} onChange={e => setForm(f => ({ ...f, pincode: e.target.value }))} placeholder="6-digit pincode" className={inputCls(errors.pincode)} />
                  </FormField>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full lg:w-96 shrink-0">
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-20">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4 max-h-52 overflow-y-auto pr-1">
                {cart.map(item => {
                  const p = item.product;
                  return (
                    <div key={item._id} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#f5f0e8] shrink-0 flex items-center justify-center overflow-hidden">
                        {imgUrl(p?.Image) ? <img src={imgUrl(p.Image)} alt={p?.name} className="w-full h-full object-contain" /> : <ShoppingBag className="w-4 h-4 text-gray-300" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-gray-800 truncate">{p?.name}</p>
                        <p className="text-xs text-gray-400">×{item.quantity}</p>
                      </div>
                      <p className="text-xs font-bold text-gray-800 shrink-0">₹ {(p?.price * item.quantity).toFixed(2)}</p>
                    </div>
                  );
                })}
              </div>
              <div className="border-t border-gray-100 pt-4 space-y-2">
                <div className="flex justify-between text-sm text-gray-600"><span>Sub Total</span><span>₹ {subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-sm text-gray-600"><span>Taxes (5%)</span><span>₹ {tax.toFixed(2)}</span></div>
                <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-gray-100"><span>Total</span><span>₹ {total.toFixed(2)}</span></div>
              </div>
              {apiError && <p className="text-red-500 text-xs mt-3 text-center">{apiError}</p>}
              <button onClick={handlePlaceOrder} disabled={placing}
                className="w-full mt-5 bg-[#1e3932] text-white py-3.5 rounded-full text-sm font-bold hover:bg-[#2d5a4a] transition-colors disabled:opacity-60">
                {placing ? "Placing Order..." : `Place Order — ₹ ${total.toFixed(2)}`}
              </button>
              <button onClick={() => navigate("/cart")} className="w-full mt-2 text-sm text-gray-500 hover:text-gray-700 py-2">
                ← Back to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls = (err) =>
  `w-full border rounded-lg px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors ${err ? "border-red-400 focus:border-red-500" : "border-gray-200 focus:border-[#1e3932]"}`;

function FormField({ label, error, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 tracking-wide uppercase mb-1.5">{label}</label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}
