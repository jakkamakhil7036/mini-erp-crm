const Challan = require("../models/Challan");
const Product = require("../models/Product");
const StockMovement = require("../models/StockMovement");

const generateChallanNumber = async () => {
  const count = await Challan.countDocuments();
  const next = String(count + 1).padStart(5, "0");
  return `CH-${next}`;
};

// @desc  Create a challan (Draft). Stock is NOT deducted yet.
const createChallan = async (req, res) => {
  const { customer, products } = req.body;

  if (!customer || !Array.isArray(products) || products.length === 0) {
    return res.status(400).json({ message: "Customer and at least one product are required" });
  }

  // Snapshot product details at time of challan creation
  const snapshotProducts = [];
  let totalQuantity = 0;
  let totalAmount = 0;

  for (const item of products) {
    const product = await Product.findById(item.productId);
    if (!product) {
      return res.status(404).json({ message: `Product not found: ${item.productId}` });
    }
    const quantity = Number(item.quantity);
    snapshotProducts.push({
      productId: product._id,
      productName: product.name,
      sku: product.sku,
      unitPrice: product.unitPrice,
      quantity,
    });
    totalQuantity += quantity;
    totalAmount += quantity * product.unitPrice;
  }

  const challanNumber = await generateChallanNumber();

  const challan = await Challan.create({
    challanNumber,
    customer,
    products: snapshotProducts,
    totalQuantity,
    totalAmount,
    status: "Draft",
    createdBy: req.user._id,
  });

  res.status(201).json(challan);
};

const getChallans = async (req, res) => {
  const { status, customer } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (customer) filter.customer = customer;

  const challans = await Challan.find(filter)
    .populate("customer", "name mobile businessName")
    .populate("createdBy", "name role")
    .sort({ createdAt: -1 });

  res.json(challans);
};

const getChallanById = async (req, res) => {
  const challan = await Challan.findById(req.params.id)
    .populate("customer")
    .populate("createdBy", "name role");
  if (!challan) return res.status(404).json({ message: "Challan not found" });
  res.json(challan);
};

// @desc  Update challan status. On "Confirmed", deduct stock (business rule).
const updateChallanStatus = async (req, res) => {
  const { status } = req.body;
  const challan = await Challan.findById(req.params.id);
  if (!challan) return res.status(404).json({ message: "Challan not found" });

  if (status === "Confirmed" && challan.status !== "Confirmed") {
    // Validate and deduct stock for each product
    for (const item of challan.products) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.productName}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient Stock for ${product.name} (available: ${product.stock}, needed: ${item.quantity})`,
        });
      }
    }

    for (const item of challan.products) {
      const product = await Product.findById(item.productId);
      product.stock -= item.quantity;
      await product.save();

      await StockMovement.create({
        product: product._id,
        quantity: item.quantity,
        movementType: "OUT",
        reason: `Sales Challan ${challan.challanNumber}`,
        createdBy: req.user._id,
      });
    }
  }

  challan.status = status;
  await challan.save();

  res.json(challan);
};

module.exports = { createChallan, getChallans, getChallanById, updateChallanStatus };
