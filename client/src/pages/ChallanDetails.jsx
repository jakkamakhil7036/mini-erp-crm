import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const nextStatusOptions = {
  Draft: ["Confirmed", "Cancelled"],
  Confirmed: ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: [],
};

const ChallanDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [challan, setChallan] = useState(null);
  const canUpdateStatus = ["Admin", "Sales", "Warehouse"].includes(user?.role);

  const load = async () => {
    try {
      const { data } = await api.get(`/challans/${id}`);
      setChallan(data);
    } catch (err) {
      toast.error("Failed to load challan");
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleStatusChange = async (status) => {
    if (!window.confirm(`Change status to "${status}"?`)) return;
    try {
      const { data } = await api.put(`/challans/${id}/status`, { status });
      setChallan(data);
      toast.success(`Status updated to ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Status update failed");
    }
  };

  if (!challan) return <p className="text-sm text-gray-500">Loading...</p>;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">{challan.challanNumber}</h2>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100">{challan.status}</span>
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm mb-4 text-sm">
        <p><span className="text-gray-500">Customer:</span> {challan.customer?.name} {challan.customer?.businessName ? `(${challan.customer.businessName})` : ""}</p>
        <p><span className="text-gray-500">Mobile:</span> {challan.customer?.mobile}</p>
        <p><span className="text-gray-500">Created By:</span> {challan.createdBy?.name} ({challan.createdBy?.role})</p>
        <p><span className="text-gray-500">Date:</span> {new Date(challan.createdAt).toLocaleString()}</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-x-auto mb-4">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Unit Price</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {challan.products.map((p, idx) => (
              <tr key={idx} className="border-t border-gray-100">
                <td className="px-4 py-3">{p.productName}</td>
                <td className="px-4 py-3">{p.sku}</td>
                <td className="px-4 py-3">₹{p.unitPrice}</td>
                <td className="px-4 py-3">{p.quantity}</td>
                <td className="px-4 py-3">₹{(p.unitPrice * p.quantity).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-right font-semibold text-lg mb-4">Total: ₹{challan.totalAmount.toFixed(2)}</div>

      {canUpdateStatus && nextStatusOptions[challan.status]?.length > 0 && (
        <div className="flex gap-3">
          {nextStatusOptions[challan.status].map((s) => (
            <button
              key={s}
              onClick={() => handleStatusChange(s)}
              className={`text-sm font-semibold px-4 py-2 rounded-md text-white ${
                s === "Cancelled" ? "bg-red-600 hover:bg-red-700" : "bg-brand-600 hover:bg-brand-700"
              }`}
            >
              Mark as {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChallanDetails;
