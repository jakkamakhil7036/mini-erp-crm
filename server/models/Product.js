const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    category: { type: String, trim: true },
    unitPrice: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, default: 0, min: 0 },
    minimumStock: { type: Number, default: 5, min: 0 },
    warehouse: { type: String, default: "Main" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
