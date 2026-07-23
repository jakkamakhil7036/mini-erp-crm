const express = require("express");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect } = require("../middleware/auth");
const authorize = require("../middleware/role");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(authorize("Admin", "Sales", "Warehouse", "Accounts"), getProducts)
  .post(authorize("Admin", "Warehouse"), createProduct);

router
  .route("/:id")
  .get(authorize("Admin", "Sales", "Warehouse", "Accounts"), getProductById)
  .put(authorize("Admin", "Warehouse"), updateProduct)
  .delete(authorize("Admin"), deleteProduct);

module.exports = router;
