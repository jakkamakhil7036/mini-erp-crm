import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

const ChallanForm = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState([{ productId: "", quantity: 1 }]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [customersRes, productsRes] = await Promise.all([
          api.get("/customers"),
          api.get("/products"),
        ]);
        setCustomers(customersRes.data);
        setProducts(productsRes.data);
      } catch (err) {
        toast.error("Failed to load form data");
      }
    };
    load();
  }, []);

  const updateItem = (idx, field, value) => {
    const next = [...items];
    next[idx][field] = value;
    setItems(next);
  };

  const addItem = () => setItems([...items, { productId: "", quantity: 1 }]);
  const removeItem = (idx) => setItems(items.filter((_, i) => i !== idx));

  const productMap = Object.fromEntries(products.map((p) => [p._id, p]));
  const total = items.reduce((sum, it) => {
    const p = productMap[it.productId];
    return sum + (p ? p.unitPrice * Number(it.quantity || 0) : 0);
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerId) return toast.error("Please select a customer");
    if (items.some((it) => !it.productId || !it.quantity)) {
      return toast.error("Please complete all product lines");
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/challans", {
        customer: customerId,
        products: items.map((it) => ({ productId: it.productId, quantity: Number(it.quantity) })),
      });
      toast.success(`Challan ${data.challanNumber} created as Draft`);
      navigate(`/challans/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create challan");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-bold mb-4">Create Sales Challan</h2>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Customer *</label>
          <select
            required
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="">Select a customer</option>
            {customers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} {c.businessName ? `(${c.businessName})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Products *</label>
          <div className="space-y-2">
            {items.map((it, idx) => (
              <div key={idx} className="flex gap-2 items-center">
                <select
                  required
                  value={it.productId}
                  onChange={(e) => updateItem(idx, "productId", e.target.value)}
                  className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="">Select product</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} (₹{p.unitPrice}, stock: {p.stock})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  required
                  value={it.quantity}
                  onChange={(e) => updateItem(idx, "quantity", e.target.value)}
                  className="w-24 border border-gray-300 rounded-md px-3 py-2 text-sm"
                />
                {items.length > 1 && (
                  <button type="button" onClick={() => removeItem(idx)} className="text-red-600 text-sm">
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>
          <button type="button" onClick={addItem} className="text-brand-600 text-sm font-medium mt-2">
            + Add another product
          </button>
        </div>

        <div className="text-right font-semibold text-lg">Total: ₹{total.toFixed(2)}</div>

        <div className="flex gap-3">
          <button type="submit" disabled={submitting} className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-5 py-2 rounded-md disabled:opacity-60">
            {submitting ? "Creating..." : "Create Draft Challan"}
          </button>
          <button type="button" onClick={() => navigate("/challans")} className="text-sm font-medium px-5 py-2 rounded-md border border-gray-300">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChallanForm;
