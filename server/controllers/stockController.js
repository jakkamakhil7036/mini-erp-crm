const mongoose = require("mongoose");
const Product = require("../models/Product");
const StockMovement = require("../models/StockMovement");

const stockIn = async (req, res) => {
  const { productId, quantity, reason } = req.body;

  if (!quantity || quantity <= 0) {
    return res.status(400).json({ message: "Quantity must be greater than 0" });
  }

  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: "Product not found" });

  product.stock += Number(quantity);
  await product.save();

  const movement = await StockMovement.create({
    product: product._id,
    quantity,
    movementType: "IN",
    reason: reason || "Stock In",
    createdBy: req.user._id,
  });

  res.status(201).json({ product, movement });
};

const stockOut = async (req, res) => {
  const { productId, quantity, reason } = req.body;

  if (!quantity || quantity <= 0) {
    return res.status(400).json({ message: "Quantity must be greater than 0" });
  }

  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: "Product not found" });

  if (product.stock < quantity) {
    return res.status(400).json({ message: "Insufficient Stock" });
  }

  product.stock -= Number(quantity);
  await product.save();

  const movement = await StockMovement.create({
    product: product._id,
    quantity,
    movementType: "OUT",
    reason: reason || "Manual Stock Out",
    createdBy: req.user._id,
  });

  res.status(201).json({ product, movement });
};

const stockHistory = async (req, res) => {
  const { productId } = req.query;
  const filter = productId ? { product: productId } : {};

  const history = await StockMovement.find(filter)
    .populate("product", "name sku")
    .populate("createdBy", "name role")
    .sort({ createdAt: -1 });

  res.json(history);
};

module.exports = { stockIn, stockOut, stockHistory };
