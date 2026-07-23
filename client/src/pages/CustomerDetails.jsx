import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const CustomerDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [customer, setCustomer] = useState(null);
  const [noteText, setNoteText] = useState("");
  const canAddNote = ["Admin", "Sales"].includes(user?.role);

  const load = async () => {
    try {
      const { data } = await api.get(`/customers/${id}`);
      setCustomer(data);
    } catch (err) {
      toast.error("Failed to load customer");
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try {
      const { data } = await api.post(`/customers/${id}/notes`, { text: noteText });
      setCustomer(data);
      setNoteText("");
      toast.success("Note added");
    } catch (err) {
      toast.error("Failed to add note");
    }
  };

  if (!customer) return <p className="text-sm text-gray-500">Loading...</p>;

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">{customer.name}</h2>
        <Link to={`/customers/${id}/edit`} className="text-brand-600 text-sm font-medium hover:underline">
          Edit
        </Link>
      </div>

      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm grid grid-cols-2 gap-4 text-sm mb-6">
        <div><span className="text-gray-500">Mobile:</span> {customer.mobile}</div>
        <div><span className="text-gray-500">Email:</span> {customer.email || "-"}</div>
        <div><span className="text-gray-500">Business:</span> {customer.businessName || "-"}</div>
        <div><span className="text-gray-500">GST:</span> {customer.gstNumber || "-"}</div>
        <div><span className="text-gray-500">Type:</span> {customer.customerType}</div>
        <div><span className="text-gray-500">Status:</span> {customer.status}</div>
        <div><span className="text-gray-500">Follow-up:</span> {customer.followupDate ? customer.followupDate.slice(0, 10) : "-"}</div>
        <div className="col-span-2">
          <span className="text-gray-500">Address:</span>{" "}
          {[customer.address?.line1, customer.address?.city, customer.address?.state, customer.address?.pincode]
            .filter(Boolean)
            .join(", ") || "-"}
        </div>
      </div>

      <h3 className="font-semibold mb-2">Notes</h3>
      <div className="space-y-2 mb-4">
        {customer.notes?.length ? (
          customer.notes.slice().reverse().map((n, idx) => (
            <div key={idx} className="bg-white border border-gray-100 rounded-md p-3 text-sm">
              <p>{n.text}</p>
              <p className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-400">No notes yet</p>
        )}
      </div>

      {canAddNote && (
        <form onSubmit={handleAddNote} className="flex gap-2">
          <input
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add a follow-up note..."
            className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm"
          />
          <button className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-4 py-2 rounded-md">
            Add
          </button>
        </form>
      )}
    </div>
  );
};

export default CustomerDetails;
