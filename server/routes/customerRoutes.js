const express = require("express");
const {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  addCustomerNote,
} = require("../controllers/customerController");
const { protect } = require("../middleware/auth");
const authorize = require("../middleware/role");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(authorize("Admin", "Sales", "Accounts"), getCustomers)
  .post(authorize("Admin", "Sales"), createCustomer);

router
  .route("/:id")
  .get(authorize("Admin", "Sales", "Accounts"), getCustomerById)
  .put(authorize("Admin", "Sales"), updateCustomer)
  .delete(authorize("Admin"), deleteCustomer);

router.post("/:id/notes", authorize("Admin", "Sales"), addCustomerNote);

module.exports = router;
