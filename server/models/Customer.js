const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    businessName: { type: String, trim: true },
    gstNumber: { type: String, trim: true },
    customerType: {
      type: String,
      enum: ["Retail", "Wholesale", "Distributor"],
      default: "Retail",
    },
    address: {
      line1: String,
      city: String,
      state: String,
      pincode: String,
    },
    status: {
      type: String,
      enum: ["Lead", "Active", "Inactive"],
      default: "Lead",
    },
    followupDate: { type: Date },
    notes: [
      {
        text: String,
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

customerSchema.index({ name: "text", mobile: "text", businessName: "text", email: "text" });

module.exports = mongoose.model("Customer", customerSchema);
