import { useState, useEffect, useRef } from "react";
import { Plus, Pencil, Trash2, X, Check, Search, ToggleLeft, ToggleRight, ImagePlus } from "lucide-react";
import axios from "axios";

const API_BASE    = "http://localhost:5211/api";
const STATIC_BASE = "http://localhost:5211";

const CATEGORIES = [
  "Drinks - Hot Beverages",
  "Drinks - Cold Beverages",
  "Drinks - Frappuccino",
  "Food - Bakery",
  "Food - Snacks",
  "Food - Sandwiches",
  "Merchandise",
];

const EMPTY_FORM = {
  name: "", description: "", price: "", kcal: "",
  size: "", category: "", item: "", addOn: "", available: true,
};

export default function AdminProducts() {
  const [products,    setProducts]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState("");
  const [catFilter,   setCatFilter]   = useState("All");
  const [modalOpen,   setModalOpen]   = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form,        setForm]        = useState(EMPTY_FORM);
  const [imgFile,     setImgFile]     = useState(null);
  const [imgPreview,  setImgPreview]  = useState(null);
  const [saving,      setSaving]      = useState(false);
  const [deleteId,    setDeleteId]    = useState(null);
  const [formError,   setFormError]   = useState("");
  const fileRef = useRef(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/admin/products`, { withCredentials: true });
      setProducts(res.data.products || []);
    } catch { setProducts([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, []);


  const openAdd = () => {
    setEditProduct(null);
    setForm(EMPTY_FORM);
    setImgFile(null); setImgPreview(null); setFormError("");
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditProduct(p);
    setForm({
      name:        p.name        || "",
      description: p.description || "",
      price:       p.price       || "",
      kcal:        p.kcal        || "",
      size:        p.size        || "",
      category:    p.category    || "",
      item:        Array.isArray(p.item) ? p.item.join(", ") : (p.item || ""),
      addOn:       Array.isArray(p.addOn) ? p.addOn.join(", ") : (p.addOn || ""),
      available:   p.available ?? true,
    });
    setImgFile(null);
    setImgPreview(p.Image ? `${STATIC_BASE}${p.Image.split("/").map(encodeURIComponent).join("/")}` : null);
    setFormError("");
    setModalOpen(true);
  };


  const handleSave = async () => {
    if (!form.name.trim() || !form.price || !form.category || !form.size || !form.kcal) {
      setFormError("Name, price, kcal, size and category are required"); return;
    }
    setSaving(true); setFormError("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imgFile) fd.append("image", imgFile);

      if (editProduct) {
        await axios.put(`${API_BASE}/admin/update-product/${editProduct._id}`, fd, { withCredentials: true });
      } else {
        await axios.post(`${API_BASE}/admin/add-product`, fd, { withCredentials: true });
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save product");
    } finally { setSaving(false); }
  };


  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/admin/delete-product/${id}`, { withCredentials: true });
      setDeleteId(null);
      fetchProducts();
    } catch {
      undefined;
    }
  };


  const handleToggle = async (id) => {
    try {
      await axios.put(`${API_BASE}/admin/toggle-available/${id}`, {}, { withCredentials: true });
      fetchProducts();
    } catch {
      undefined;
    }
  };


  const handleImgChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImgFile(file);
    setImgPreview(URL.createObjectURL(file));
  };


  const topCategories = ["All", "Drinks", "Food", "Merchandise"];
  const filtered = products.filter(p => {
    const matchSearch = p.name?.toLowerCase().includes(search.toLowerCase());
    const matchCat    = catFilter === "All" || p.category?.toLowerCase().startsWith(catFilter.toLowerCase());
    return matchSearch && matchCat;
  });

  return (
    <div>

      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-400 mt-0.5">{products.length} total products</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 bg-[#1e3932] text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-[#2d5a4a] transition-colors shadow"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>


      <div className="flex items-center gap-3 mb-5 flex-wrap">

        <div className="flex items-center bg-white border border-gray-200 rounded-full px-3 py-2 gap-2 w-full sm:w-64 shadow-sm">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="text-sm outline-none bg-transparent w-full text-gray-700 placeholder-gray-400"
          />
          {search && <button onClick={() => setSearch("")}><X className="w-3.5 h-3.5 text-gray-400" /></button>}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {topCategories.map(c => (
            <button
              key={c}
              onClick={() => setCatFilter(c)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors
                ${catFilter === c
                  ? "bg-[#1e3932] text-white border-[#1e3932]"
                  : "bg-white text-gray-600 border-gray-200 hover:border-[#1e3932] hover:text-[#1e3932]"}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>


      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-[#1e3932] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400 text-sm">No products found.</div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">

          <div className="hidden md:grid grid-cols-[56px_1fr_120px_80px_100px_120px_100px] gap-3 px-5 py-3 bg-[#1e3932] text-white text-xs font-semibold tracking-widest uppercase">
            <span>Image</span>
            <span>Name</span>
            <span>Category</span>
            <span>Price</span>
            <span>Kcal</span>
            <span>Status</span>
            <span className="text-right">Actions</span>
          </div>

          <div className="divide-y divide-gray-100">
            {filtered.map(p => {
              const imgSrc = p.Image
                ? `${STATIC_BASE}${p.Image.split("/").map(encodeURIComponent).join("/")}`
                : null;
              return (
                <div
                  key={p._id}
                  className="grid grid-cols-1 md:grid-cols-[56px_1fr_120px_80px_100px_120px_100px] gap-3 items-center px-5 py-4 hover:bg-gray-50 transition-colors"
                >

                  <div className="w-12 h-12 rounded-lg bg-[#f5f0e8] flex items-center justify-center overflow-hidden shrink-0">
                    {imgSrc
                      ? <img src={imgSrc} alt={p.name} className="w-full h-full object-contain" onError={e => { e.target.style.display = "none"; }} />
                      : <span className="text-gray-300 text-xs">No img</span>
                    }
                  </div>


                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-800 truncate">{p.name}</p>
                    <p className="text-xs text-gray-400 truncate">{p.description}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{p.size}</p>
                  </div>


                  <div>
                    <span className="inline-block bg-[#e8f5e9] text-[#1e3932] text-[10px] font-semibold px-2 py-0.5 rounded-full truncate max-w-[110px]">
                      {p.category}
                    </span>
                  </div>


                  <p className="text-sm font-bold text-gray-800">₹ {p.price}</p>


                  <p className="text-sm text-gray-500">{p.kcal} kcal</p>


                  <button
                    onClick={() => handleToggle(p._id)}
                    className={`flex items-center gap-1.5 text-xs font-semibold transition-colors w-fit
                      ${p.available ? "text-green-600" : "text-gray-400"}`}
                    title="Toggle availability"
                  >
                    {p.available
                      ? <ToggleRight className="w-5 h-5" />
                      : <ToggleLeft  className="w-5 h-5" />
                    }
                    {p.available ? "Available" : "Hidden"}
                  </button>


                  <div className="flex items-center gap-2 md:justify-end">
                    <button
                      onClick={() => openEdit(p)}
                      className="w-8 h-8 rounded-full bg-[#e8f5e9] flex items-center justify-center hover:bg-[#1e3932] hover:text-white text-[#1e3932] transition-colors"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteId(p._id)}
                      className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center hover:bg-red-500 hover:text-white text-red-400 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}


      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">


            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
              <h2 className="text-lg font-bold text-gray-900">
                {editProduct ? "Edit Product" : "Add New Product"}
              </h2>
              <button onClick={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">


              <div className="flex items-center gap-4">
                <div
                  onClick={() => fileRef.current?.click()}
                  className="w-24 h-24 rounded-xl bg-[#f5f0e8] border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-[#1e3932] transition-colors overflow-hidden shrink-0"
                >
                  {imgPreview
                    ? <img src={imgPreview} alt="preview" className="w-full h-full object-contain" />
                    : <><ImagePlus className="w-6 h-6 text-gray-400" /><span className="text-[10px] text-gray-400 mt-1">Upload</span></>
                  }
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImgChange} />
                <div className="text-xs text-gray-400">
                  <p className="font-semibold text-gray-600 mb-1">Product Image</p>
                  <p>JPG, PNG, WEBP — max 5MB</p>
                  {imgPreview && (
                    <button onClick={() => { setImgFile(null); setImgPreview(null); }} className="text-red-400 hover:underline mt-1">Remove</button>
                  )}
                </div>
              </div>


              <Field label="Product Name *">
                <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Java Chip Frappuccino" className={inputCls} />
              </Field>


              <Field label="Description *">
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Short description..." rows={2} className={`${inputCls} resize-none`} />
              </Field>


              <div className="grid grid-cols-2 gap-4">
                <Field label="Price (₹) *">
                  <input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                    placeholder="e.g. 350" className={inputCls} />
                </Field>
                <Field label="Kcal *">
                  <input type="number" value={form.kcal} onChange={e => setForm(f => ({ ...f, kcal: e.target.value }))}
                    placeholder="e.g. 250" className={inputCls} />
                </Field>
              </div>


              <div className="grid grid-cols-2 gap-4">
                <Field label="Size *">
                  <input type="text" value={form.size} onChange={e => setForm(f => ({ ...f, size: e.target.value }))}
                    placeholder="e.g. Tall / Grande / Venti" className={inputCls} />
                </Field>
                <Field label="Category *">
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className={inputCls}>
                    <option value="">Select category</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
              </div>


              <Field label="Item Tags" hint="Comma separated: veg, hot, cold, non-veg">
                <input type="text" value={form.item} onChange={e => setForm(f => ({ ...f, item: e.target.value }))}
                  placeholder="e.g. veg, cold" className={inputCls} />
              </Field>


              <Field label="Add-ons" hint="Comma separated">
                <input type="text" value={form.addOn} onChange={e => setForm(f => ({ ...f, addOn: e.target.value }))}
                  placeholder="e.g. Extra shot, Oat milk" className={inputCls} />
              </Field>


              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-semibold text-gray-700">Available</p>
                  <p className="text-xs text-gray-400">Show this product to customers</p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm(f => ({ ...f, available: !f.available }))}
                  className={`w-12 h-6 rounded-full transition-colors relative ${form.available ? "bg-[#1e3932]" : "bg-gray-300"}`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${form.available ? "left-6" : "left-0.5"}`} />
                </button>
              </div>

              {formError && <p className="text-red-500 text-xs">{formError}</p>}


              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-full bg-[#1e3932] text-white text-sm font-semibold hover:bg-[#2d5a4a] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {saving
                    ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    : <Check className="w-4 h-4" />
                  }
                  {saving ? "Saving..." : editProduct ? "Update Product" : "Add Product"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


      {deleteId && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-7 h-7 text-red-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Product?</h3>
            <p className="text-sm text-gray-400 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 rounded-full border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 py-2.5 rounded-full bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


const inputCls = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#1e3932] transition-colors bg-white";

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 tracking-wide mb-1.5 uppercase">
        {label}
        {hint && <span className="ml-1 text-gray-400 normal-case font-normal">({hint})</span>}
      </label>
      {children}
    </div>
  );
}
