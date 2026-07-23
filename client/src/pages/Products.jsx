import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const emptyForm = { name: "", sku: "", category: "", unitPrice: "", stock: 0, minimumStock: 5, warehouse: "Main" };

const Products = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const canEdit = ["Admin", "Warehouse"].includes(user?.role);
  const canDelete = user?.role === "Admin";

  const load = async (q = "") => {
    setLoading(true);
    try {
      const { data } = await api.get("/products", { params: q ? { search: q } : {} });
      setProducts(data);
    } catch (err) {
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load(search);
  };

  const openNew = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (p) => {
    setForm({ ...p });
    setEditingId(p._id);
    setShowForm(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, form);
        toast.success("Product updated");
      } else {
        await api.post("/products", form);
        toast.success("Product created");
      }
      setShowForm(false);
      load(search);
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success("Product deleted");
      load(search);
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Products</h2>
        {canEdit && (
          <button onClick={openNew} className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-md">
            + Add Product
          </button>
        )}
      </div>

      <form onSubmit={handleSearch} className="mb-4 flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, SKU, category..."
          className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm"
        />
        <button className="bg-gray-100 hover:bg-gray-200 text-sm font-medium px-4 py-2 rounded-md">Search</button>
      </form>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm mb-4 grid grid-cols-3 gap-3">
          <input name="name" required placeholder="Name" value={form.name} onChange={handleChange} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
          <input name="sku" required placeholder="SKU" value={form.sku} onChange={handleChange} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
          <input name="category" placeholder="Category" value={form.category} onChange={handleChange} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
          <input name="unitPrice" type="number" min="0" required placeholder="Unit Price" value={form.unitPrice} onChange={handleChange} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
          <input name="stock" type="number" min="0" placeholder="Stock" value={form.stock} onChange={handleChange} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
          <input name="minimumStock" type="number" min="0" placeholder="Minimum Stock" value={form.minimumStock} onChange={handleChange} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
          <input name="warehouse" placeholder="Warehouse" value={form.warehouse} onChange={handleChange} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
          <div className="col-span-3 flex gap-3">
            <button type="submit" className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-5 py-2 rounded-md">
              {editingId ? "Update" : "Create"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="text-sm font-medium px-5 py-2 rounded-md border border-gray-300">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Unit Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">Loading...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">No products found</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p._id} className="border-t border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3">{p.sku}</td>
                  <td className="px-4 py-3">{p.category || "-"}</td>
                  <td className="px-4 py-3">₹{p.unitPrice}</td>
                  <td className="px-4 py-3">
                    <span className={p.stock <= p.minimumStock ? "text-red-600 font-semibold" : ""}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-3">
                    {canEdit && (
                      <button onClick={() => openEdit(p)} className="text-brand-600 hover:underline">Edit</button>
                    )}
                    {canDelete && (
                      <button onClick={() => handleDelete(p._id)} className="text-red-600 hover:underline">Delete</button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Products;
