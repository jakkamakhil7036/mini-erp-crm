import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../services/api";

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState({ productId: "", quantity: "", reason: "" });
  const [mode, setMode] = useState("IN");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [productsRes, historyRes] = await Promise.all([
        api.get("/products"),
        api.get("/stock/history"),
      ]);
      setProducts(productsRes.data);
      setHistory(historyRes.data);
    } catch (err) {
      toast.error("Failed to load inventory data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = mode === "IN" ? "/stock/in" : "/stock/out";
      await api.post(endpoint, form);
      toast.success(`Stock ${mode === "IN" ? "added" : "removed"} successfully`);
      setForm({ productId: "", quantity: "", reason: "" });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Stock update failed");
    }
  };

  const lowStockProducts = products.filter((p) => p.stock <= p.minimumStock);

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Inventory</h2>

      {lowStockProducts.length > 0 && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3 mb-4">
          {lowStockProducts.length} product(s) are at or below minimum stock:{" "}
          {lowStockProducts.map((p) => p.name).join(", ")}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setMode("IN")}
              className={`text-sm font-semibold px-4 py-2 rounded-md ${mode === "IN" ? "bg-green-600 text-white" : "bg-gray-100 text-gray-600"}`}
            >
              Stock In
            </button>
            <button
              onClick={() => setMode("OUT")}
              className={`text-sm font-semibold px-4 py-2 rounded-md ${mode === "OUT" ? "bg-red-600 text-white" : "bg-gray-100 text-gray-600"}`}
            >
              Stock Out
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Product</label>
              <select
                name="productId"
                required
                value={form.productId}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="">Select a product</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name} (Stock: {p.stock})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Quantity</label>
              <input
                name="quantity"
                type="number"
                min="1"
                required
                value={form.quantity}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Reason</label>
              <input
                name="reason"
                value={form.reason}
                onChange={handleChange}
                placeholder="e.g. New stock arrival, Damaged goods"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className={`w-full text-white text-sm font-semibold py-2 rounded-md ${mode === "IN" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}
            >
              {mode === "IN" ? "Add Stock" : "Remove Stock"}
            </button>
          </form>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
          <h3 className="font-semibold mb-3">Recent Stock Movements</h3>
          <div className="max-h-96 overflow-y-auto space-y-2">
            {loading ? (
              <p className="text-sm text-gray-400">Loading...</p>
            ) : history.length === 0 ? (
              <p className="text-sm text-gray-400">No stock movements yet</p>
            ) : (
              history.map((h) => (
                <div key={h._id} className="flex items-center justify-between text-sm border-b border-gray-100 pb-2">
                  <div>
                    <p className="font-medium">{h.product?.name || "Unknown"}</p>
                    <p className="text-xs text-gray-400">{h.reason} • {new Date(h.createdAt).toLocaleString()}</p>
                  </div>
                  <span className={`font-semibold ${h.movementType === "IN" ? "text-green-600" : "text-red-600"}`}>
                    {h.movementType === "IN" ? "+" : "-"}{h.quantity}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
