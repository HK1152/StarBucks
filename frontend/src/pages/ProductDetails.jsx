import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShoppingCart, Check, ChevronRight, Leaf } from "lucide-react";
import api from "../services/api";
import AuthModal from "../components/AuthModal";

const STATIC_BASE = "http://localhost:5211";

export default function ProductDetails() {
  const { id }     = useParams();
  const navigate   = useNavigate();

  const [product,  setProduct]  = useState(null);
  const [related,  setRelated]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [inCart,   setInCart]   = useState(false);
  const [adding,   setAdding]   = useState(false);
  const [authOpen, setAuthOpen] = useState(false);


  useEffect(() => {
    setLoading(true);
    api.get(`/users/products`)
      .then(res => {
        const all  = res.data.products || [];
        const prod = all.find(p => p._id === id);
        if (!prod) { navigate("/ordering"); return; }
        setProduct(prod);


        const topCat = prod.category?.split(" - ")[0] || "";
        setRelated(
          all.filter(p => p._id !== id && p.category?.startsWith(topCat)).slice(0, 4)
        );
      })
      .catch(() => navigate("/ordering"))
      .finally(() => setLoading(false));
  }, [id, navigate]);


  const checkCart = useCallback(async () => {
    try {
      const res = await api.get(`/users/cart`);
      const ids = new Set((res.data.cart || []).map(i => i.product?._id));
      setInCart(ids.has(id));
    } catch { setInCart(false); }
  }, [id]);

  useEffect(() => { checkCart(); }, [checkCart]);


  const handleAdd = async () => {
    if (!localStorage.getItem("user")) { setAuthOpen(true); return; }
    setAdding(true);
    try {
      await api.post(`/users/add-to-cart/${id}`, {});
      setInCart(true);
      window.dispatchEvent(new CustomEvent("cartUpdated", {}));
    } catch (err) {
      if (err.response?.status === 401) setAuthOpen(true);
    } finally { setAdding(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-[#1e3932] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) return null;

  const imgSrc = product.Image
    ? `${STATIC_BASE}${product.Image.split("/").map(encodeURIComponent).join("/")}`
    : "/Barista Recommends/coffee.webp";

  const cat     = (product.category || "").toLowerCase();
  const itemVal = Array.isArray(product.item) ? (product.item[0] || "").toLowerCase() : String(product.item || "").toLowerCase();
  const isFood  = cat.startsWith("food");
  const isDrink = cat.startsWith("drinks");
  const isVeg   = itemVal === "veg";
  const isHot   = itemVal === "hot";

  return (
    <div className="w-full bg-white min-h-screen">

      {authOpen && (
        <AuthModal
          onClose={() => setAuthOpen(false)}
          onSuccess={u => { localStorage.setItem("user", JSON.stringify(u)); setAuthOpen(false); checkCart(); }}
        />
      )}


      <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-3">
        <p className="text-xs text-gray-500 flex items-center gap-1 flex-wrap">
          <span className="cursor-pointer hover:underline" onClick={() => navigate("/")}>Home</span>
          <ChevronRight className="w-3 h-3" />
          <span className="cursor-pointer hover:underline" onClick={() => navigate("/ordering")}>Order</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-gray-700 font-medium truncate max-w-[200px]">{product.name}</span>
        </p>
      </div>


      <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-6">
        <div className="flex flex-col md:flex-row gap-8 lg:gap-14">


          <div className="w-full md:w-80 lg:w-96 shrink-0">
            <div className="w-full aspect-square rounded-2xl bg-[#f5f0e8] flex items-center justify-center overflow-hidden shadow-sm">
              <img
                src={imgSrc}
                alt={product.name}
                className="w-3/4 h-3/4 object-contain"
                onError={e => { e.target.src = "/Barista Recommends/coffee.webp"; }}
              />
            </div>
          </div>


          <div className="flex-1 min-w-0">

            <div className="flex items-center gap-2 mb-3">
              {isFood && (
                <>
                  <span className={`inline-flex items-center justify-center w-4 h-4 border-2 ${isVeg ? "border-green-600" : "border-red-500"}`}>
                    <span className={`block w-2 h-2 rounded-full ${isVeg ? "bg-green-600" : "bg-red-500"}`} />
                  </span>
                  <span className="text-xs text-gray-500">{isVeg ? "Vegetarian" : "Non-Vegetarian"}</span>
                </>
              )}
              {isDrink && (
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full
                  ${isHot ? "bg-orange-50 text-orange-600 border border-orange-200" : "bg-blue-50 text-blue-600 border border-blue-200"}`}>
                  {isHot ? "🔥 Hot" : "❄️ Cold"}
                </span>
              )}
            </div>


            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-tight mb-2">
              {product.name}
            </h1>


            <p className="text-sm text-gray-400 mb-1">{product.category}</p>
            <p className="text-sm text-gray-500 mb-4">{product.size}</p>


            <p className="text-3xl font-bold text-[#1e3932] mb-4">
              ₹ {Number(product.price).toFixed(2)}
            </p>


            {product.kcal > 0 && (
              <div className="inline-flex items-center gap-1.5 bg-[#f2f0eb] px-3 py-1.5 rounded-full mb-5">
                <Leaf className="w-3.5 h-3.5 text-[#1e3932]" />
                <span className="text-xs font-semibold text-[#1e3932]">{product.kcal} kcal</span>
              </div>
            )}


            <p className="text-sm text-gray-600 leading-relaxed mb-6 max-w-lg">
              {product.description}
            </p>


            {Array.isArray(product.addOn) && product.addOn.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-semibold text-gray-500 tracking-widest uppercase mb-2">Add-ons available</p>
                <div className="flex flex-wrap gap-2">
                  {product.addOn.map((a, i) => (
                    <span key={i} className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            )}


            <button
              onClick={handleAdd}
              disabled={adding || inCart}
              className={`flex items-center gap-2 px-8 py-3 rounded-full text-sm font-bold transition-all duration-200
                ${inCart
                  ? "bg-[#00704A] text-white cursor-default"
                  : adding
                    ? "bg-gray-300 text-gray-500 cursor-wait"
                    : "bg-[#1e3932] text-white hover:bg-[#2d5a4a]"
                }`}
            >
              {adding ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : inCart ? (
                <><Check className="w-4 h-4" /> Added to Cart</>
              ) : (
                <><ShoppingCart className="w-4 h-4" /> Add to Cart</>
              )}
            </button>

            {inCart && (
              <button
                onClick={() => navigate("/cart")}
                className="mt-3 text-sm text-[#00704A] font-semibold hover:underline block"
              >
                View Cart →
              </button>
            )}
          </div>
        </div>
      </div>


      {related.length > 0 && (
        <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-8 border-t border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-5">You might also like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.map(p => {
              const rImg = p.Image
                ? `${STATIC_BASE}${p.Image.split("/").map(encodeURIComponent).join("/")}`
                : "/Barista Recommends/coffee.webp";
              return (
                <div
                  key={p._id}
                  onClick={() => navigate(`/product/${p._id}`)}
                  className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer p-3"
                >
                  <div className="w-full aspect-square rounded-lg bg-[#f5f0e8] flex items-center justify-center overflow-hidden mb-3">
                    <img src={rImg} alt={p.name} className="w-3/4 h-3/4 object-contain"
                      onError={e => { e.target.src = "/Barista Recommends/coffee.webp"; }} />
                  </div>
                  <p className="text-xs font-bold text-gray-800 line-clamp-2 leading-tight">{p.name}</p>
                  <p className="text-xs text-[#1e3932] font-bold mt-1">₹ {Number(p.price).toFixed(2)}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
