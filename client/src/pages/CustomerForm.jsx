import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";

const emptyForm = {
  name: "",
  mobile: "",
  email: "",
  businessName: "",
  gstNumber: "",
  customerType: "Retail",
  status: "Lead",
  followupDate: "",
  address: { line1: "", city: "", state: "", pincode: "" },
};

const CustomerForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    const load = async () => {
      try {
        const { data } = await api.get(`/customers/${id}`);
        setForm({
          ...emptyForm,
          ...data,
          followupDate: data.followupDate ? data.followupDate.slice(0, 10) : "",
          address: data.address || emptyForm.address,
        });
      } catch (err) {
        toast.error("Failed to load customer");
      }
    };
    load();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("address.")) {
      const field = name.split(".")[1];
      setForm({ ...form, address: { ...form.address, [field]: value } });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isEdit) {
        await api.put(`/customers/${id}`, form);
        toast.success("Customer updated");
      } else {
        await api.post("/customers", form);
        toast.success("Customer created");
      }
      navigate("/customers");
    } catch (err) {
      toast.error(err.response?.data?.message || "Save failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-bold mb-4">{isEdit ? "Edit Customer" : "Add Customer"}</h2>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Name *</label>
            <input name="name" required value={form.name} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Mobile *</label>
            <input name="mobile" required value={form.mobile} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Business Name</label>
            <input name="businessName" value={form.businessName} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">GST Number</label>
            <input name="gstNumber" value={form.gstNumber} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Customer Type</label>
            <select name="customerType" value={form.customerType} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm">
              <option>Retail</option>
              <option>Wholesale</option>
              <option>Distributor</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select name="status" value={form.status} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm">
              <option>Lead</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Follow-up Date</label>
            <input name="followupDate" type="date" value={form.followupDate} onChange={handleChange} className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" />
          </div>
        </div>

        <fieldset className="border border-gray-200 rounded-md p-4">
          <legend className="text-sm font-semibold px-1">Address</legend>
          <div className="grid grid-cols-2 gap-4">
            <input name="address.line1" placeholder="Address line" value={form.address.line1} onChange={handleChange} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
            <input name="address.city" placeholder="City" value={form.address.city} onChange={handleChange} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
            <input name="address.state" placeholder="State" value={form.address.state} onChange={handleChange} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
            <input name="address.pincode" placeholder="Pincode" value={form.address.pincode} onChange={handleChange} className="border border-gray-300 rounded-md px-3 py-2 text-sm" />
          </div>
        </fieldset>

        <div className="flex gap-3">
          <button type="submit" disabled={submitting} className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-5 py-2 rounded-md disabled:opacity-60">
            {submitting ? "Saving..." : "Save"}
          </button>
          <button type="button" onClick={() => navigate("/customers")} className="text-sm font-medium px-5 py-2 rounded-md border border-gray-300">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CustomerForm;
