import { useState, useEffect, useMemo, useCallback } from "react";
import {
  MapPin, Clock, SlidersHorizontal,
  UtensilsCrossed, Flame, Snowflake, Leaf, X, Check, Star, Search, ChevronLeft, ChevronRight as ChevronRightIcon,
} from "lucide-react";
import api from "../services/api";
import { useSearchParams, useNavigate } from "react-router-dom";
import AuthModal from "../components/AuthModal";

const STATIC_BASE = "http://localhost:5211";

const CATEGORY_FILTERS = ["Bestseller", "Drinks", "Food", "Merchandise"];
const TEMP_FILTERS = [
  { label: "Hot", icon: <Flame className="w-3.5 h-3.5" />, value: "hot" },
  { label: "Cold", icon: <Snowflake className="w-3.5 h-3.5" />, value: "cold" },
];
const DIET_FILTERS = [
  { label: "Veg", icon: <Leaf className="w-3.5 h-3.5" />, value: "veg" },
  { label: "Non-Veg", icon: <Leaf className="w-3.5 h-3.5" />, value: "non-veg" },
];

const PAGE_SIZE = 9;

export default function Products() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [bestsellers, setBestsellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bestLoading, setBestLoading] = useState(true);
  const [orderMode, setOrderMode] = useState("Dine-In");
  const [categoryFilter, setCategoryFilter] = useState(() => {
    const param = searchParams.get("category") || "";
    if (param.toLowerCase() === "bestseller") return "Bestseller";
    const match = CATEGORY_FILTERS.find(f => f.toLowerCase() === param.toLowerCase());
    return match || "Drinks";
  });
  const [tempFilter,  setTempFilter]  = useState(null);
  const [dietFilter,  setDietFilter]  = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [minPrice,    setMinPrice]    = useState("");
  const [maxPrice,    setMaxPrice]    = useState("");
  const [page,        setPage]        = useState(1);
  const [cartIds,     setCartIds]     = useState(new Set());
  const [authOpen,    setAuthOpen]    = useState(false);
  const [addingId,    setAddingId]    = useState(null);


  useEffect(() => {
    setLoading(true);
    api.get(`/users/products`)
      .then(res => setProducts(Array.isArray(res.data.products) ? res.data.products : []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);


  useEffect(() => {
    setBestLoading(true);
    api.get(`/users/bestsellers`)
      .then(res => setBestsellers(res.data.products || []))
      .catch(() => setBestsellers([]))
      .finally(() => setBestLoading(false));
  }, []);


  const fetchCart = useCallback(async () => {
    try {
      const res = await api.get(`/users/cart`);
      const ids = new Set((res.data.cart || []).map(i => i.product?._id));
      setCartIds(ids);
      window.dispatchEvent(new CustomEvent("cartUpdated", { detail: res.data.cart?.length || 0 }));
    } catch {
      setCartIds(new Set());
    }
  }, []);

  useEffect(() => { fetchCart(); }, [fetchCart]);


  const handleAddItem = async (product) => {
    if (!localStorage.getItem("user")) { setAuthOpen(true); return; }
    setAddingId(product._id);
    try {
      await api.post(`/users/add-to-cart/${product._id}`, {});
      await fetchCart();
    } catch (err) {
      if (err.response?.status === 401) setAuthOpen(true);
    } finally {
      setAddingId(null);
    }
  };

  const handleAuthSuccess = (loggedInUser) => {
    localStorage.setItem("user", JSON.stringify(loggedInUser));
    setAuthOpen(false);
    fetchCart();
    window.dispatchEvent(new CustomEvent("userLoggedIn", { detail: loggedInUser }));
  };


  const filtered = useMemo(() => {
    let list = categoryFilter === "Bestseller"
      ? [...bestsellers]
      : products.filter(p => p.category?.toLowerCase().startsWith(categoryFilter.toLowerCase()));

    if (tempFilter) {
      list = list.filter(p => {
        const items = Array.isArray(p.item) ? p.item : [String(p.item ?? "")];
        return items.some(v => v.toLowerCase() === tempFilter);
      });
    }
    if (dietFilter) {
      list = list.filter(p => {
        const items = Array.isArray(p.item) ? p.item : [String(p.item ?? "")];
        return items.some(v => v.toLowerCase() === dietFilter);
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
      );
    }

    if (minPrice !== "") list = list.filter(p => p.price >= Number(minPrice));
    if (maxPrice !== "") list = list.filter(p => p.price <= Number(maxPrice));

    return list;
  }, [products, bestsellers, categoryFilter, tempFilter, dietFilter, searchQuery, minPrice, maxPrice]);


  useEffect(() => { setPage(1); }, [categoryFilter, tempFilter, dietFilter, searchQuery, minPrice, maxPrice]);


  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleTemp = (v) => setTempFilter(p => p === v ? null : v);
  const toggleDiet = (v) => setDietFilter(p => p === v ? null : v);

  return (
    <div className="w-full bg-white">

      {authOpen && (
        <AuthModal onClose={() => setAuthOpen(false)} onSuccess={handleAuthSuccess} />
      )}


      <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-2">
        <p className="text-xs text-gray-500">
          <span className="hover:underline cursor-pointer">Home</span>
          <span className="mx-1">›</span>
          <span className="text-gray-700 font-medium">Order</span>
        </p>
      </div>


      <div className="w-full bg-[#1e3932] px-4 sm:px-8 lg:px-14 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-white min-w-0">
          <MapPin className="w-4 h-4 shrink-0 text-white/80" />
          <span className="text-sm font-medium truncate">Ahmedabad Dom Arrivals</span>
          <span className="hidden sm:flex items-center gap-1 text-white/60 text-xs ml-2 shrink-0">
            <Clock className="w-3.5 h-3.5" /> 40 mins
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {["Dine-In", "Takeaway"].map((mode) => (
            <button
              key={mode}
              onClick={() => setOrderMode(mode)}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors
                ${orderMode === mode
                  ? "bg-white text-[#1e3932] border-white"
                  : "bg-transparent text-white border-white/40 hover:border-white"}`}
            >
              {mode === "Dine-In" ? <UtensilsCrossed className="w-3.5 h-3.5" /> : <span>🛍</span>}
              {mode}
            </button>
          ))}
        </div>
      </div>


      <div className="w-full bg-gray-50 border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-2">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            {CATEGORY_FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => { setCategoryFilter(f); setTempFilter(null); setDietFilter(null); }}
                className={`shrink-0 flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-colors
                  ${categoryFilter === f
                    ? "bg-[#1e3932] text-white border-[#1e3932]"
                    : "bg-white text-gray-600 border-gray-300 hover:border-[#1e3932] hover:text-[#1e3932]"}`}
              >
                {f === "Bestseller" && <Star className="w-3.5 h-3.5" />}
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>


      <div className="w-full bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors
                ${tempFilter || dietFilter
                  ? "bg-[#1e3932] border-[#1e3932] text-white"
                  : "border-gray-300 text-gray-500 hover:border-[#1e3932]"}`}
              aria-label="Filters"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            {TEMP_FILTERS.map((f) => (
              <button key={f.value} onClick={() => toggleTemp(f.value)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors
                  ${tempFilter === f.value
                    ? "bg-[#1e3932] text-white border-[#1e3932]"
                    : "bg-white text-gray-600 border-gray-300 hover:border-[#1e3932] hover:text-[#1e3932]"}`}>
                {f.icon}{f.label}
              </button>
            ))}
            {DIET_FILTERS.map((f) => (
              <button key={f.value} onClick={() => toggleDiet(f.value)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors
                  ${dietFilter === f.value
                    ? "bg-[#1e3932] text-white border-[#1e3932]"
                    : "bg-white text-gray-600 border-gray-300 hover:border-[#1e3932] hover:text-[#1e3932]"}`}>
                {f.icon}{f.label}
              </button>
            ))}
            {(tempFilter || dietFilter) && (
              <button onClick={() => { setTempFilter(null); setDietFilter(null); }}
                className="flex items-center gap-1 text-xs text-red-500 hover:underline ml-1">
                <X className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
        </div>
      </div>


      <div className="w-full bg-white border-b border-gray-100">
        <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-3">
          <div className="flex items-center gap-3 flex-wrap">

            <div className="flex items-center bg-gray-100 rounded-full px-3 py-2 gap-2 flex-1 min-w-[180px] max-w-xs">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="text-sm outline-none bg-transparent w-full text-gray-700 placeholder-gray-400"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")}>
                  <X className="w-3.5 h-3.5 text-gray-400" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-gray-500 font-medium">₹</span>
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={e => setMinPrice(e.target.value)}
                className="w-20 border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 outline-none focus:border-[#1e3932]"
              />
              <span className="text-xs text-gray-400">–</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={e => setMaxPrice(e.target.value)}
                className="w-20 border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-gray-700 outline-none focus:border-[#1e3932]"
              />
              {(minPrice || maxPrice) && (
                <button onClick={() => { setMinPrice(""); setMaxPrice(""); }}
                  className="text-xs text-red-400 hover:underline">Clear</button>
              )}
            </div>
          </div>
        </div>
      </div>


      <div className="container mx-auto px-4 sm:px-8 lg:px-14 py-8">

        <div className="flex items-center gap-2 mb-6">
          {categoryFilter === "Bestseller" && (
            <Star className="w-5 h-5 text-yellow-500 fill-yellow-400" />
          )}
          <h2 className="text-xl font-bold text-gray-900">
            {categoryFilter === "Bestseller" ? "Bestsellers" : categoryFilter}
          </h2>
          <span className="text-sm font-normal text-gray-400">({filtered.length} items)</span>
        </div>

        {(categoryFilter === "Bestseller" ? bestLoading : loading) ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-[#1e3932] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-sm">No products found for selected filters.</p>
            <button onClick={() => { setTempFilter(null); setDietFilter(null); }}
              className="mt-3 text-[#00704A] text-sm font-medium hover:underline">
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {paginated.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  inCart={cartIds.has(product._id)}
                  adding={addingId === product._id}
                  onAdd={() => handleAddItem(product)}
                  onDetail={() => navigate(`/product/${product._id}`)}
                />
              ))}
            </div>


            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:border-[#1e3932] disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-gray-600" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    className={`w-8 h-8 rounded-full text-xs font-semibold border transition-colors
                      ${page === n
                        ? "bg-[#1e3932] text-white border-[#1e3932]"
                        : "border-gray-200 text-gray-600 hover:border-[#1e3932] hover:text-[#1e3932]"}`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:border-[#1e3932] disabled:opacity-40 transition-colors"
                >
                  <ChevronRightIcon className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}


function ProductCard({ product, inCart, adding, onAdd, onDetail }) {
  const itemVal = Array.isArray(product.item)
    ? (product.item[0]?.toLowerCase() ?? "")
    : String(product.item ?? "").toLowerCase();

  const cat = (product.category || "").toLowerCase();
  const isFood = cat.startsWith("food");
  const isDrink = cat.startsWith("drinks");


  const showVegDot = isFood;
  const isVeg = itemVal === "veg";


  const showTempBadge = isDrink;
  const isHot = itemVal === "hot";

  const imgSrc = product.Image
    ? `${STATIC_BASE}${product.Image.split("/").map(encodeURIComponent).join("/")}`
    : "/Barista Recommends/coffee.webp";

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col">

      <div className="flex items-start gap-3 p-4">
        <div className="shrink-0 w-20 h-20 rounded-full bg-[#f5f0e8] flex items-center justify-center overflow-hidden">
          <img
            src={imgSrc}
            alt={product.name}
            className="w-16 h-16 object-contain"
            onError={(e) => { e.target.src = "/Barista Recommends/coffee.webp"; }}
          />
        </div>
        <div className="flex-1 min-w-0 pt-0.5">

          {showVegDot && (
            <span className={`inline-flex items-center justify-center w-3.5 h-3.5 border-2 mb-1
              ${isVeg ? "border-green-600" : "border-red-500"}`}>
              <span className={`block w-1.5 h-1.5 rounded-full ${isVeg ? "bg-green-600" : "bg-red-500"}`} />
            </span>
          )}

          {showTempBadge && (
            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full mb-1
              ${isHot
                ? "bg-orange-50 text-orange-600 border border-orange-200"
                : "bg-blue-50 text-blue-600 border border-blue-200"}`}>
              {isHot ? "🔥 Hot" : "❄️ Cold"}
            </span>
          )}
          <p className="text-sm font-bold text-gray-800 leading-tight line-clamp-2">{product.name}</p>
          <p className="text-xs text-gray-400 mt-0.5">
            {product.size}{product.kcal ? ` • ${product.kcal} kcal` : ""}
          </p>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">{product.description}</p>
        </div>
      </div>

      <div className="flex-1" />


      <div className="flex items-center justify-between px-4 pb-3 pt-2">
        <div>
          <span className="text-sm font-bold text-gray-800">₹ {Number(product.price).toFixed(2)}</span>
          <button
            onClick={onDetail}
            className="block text-[10px] text-[#00704A] hover:underline mt-0.5"
          >
            View Details
          </button>
        </div>

        <button
          onClick={onAdd}
          disabled={adding}
          className={`flex items-center gap-1.5 text-xs font-semibold px-5 py-2 rounded-full transition-all duration-200
            ${adding
              ? "bg-gray-300 text-gray-500 cursor-wait"
              : inCart
                ? "bg-[#00704A] text-white hover:bg-[#005a3a]"
                : "bg-[#1e3932] text-white hover:bg-[#2d5a4a]"
            }`}
        >
          {adding ? (
            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />
          ) : inCart ? (
            <><Check className="w-3.5 h-3.5" /> Added</>
          ) : (
            <>Add Item</>
          )}
        </button>
      </div>
    </div>
  );
}
