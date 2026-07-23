const express = require("express");
const {
  createChallan,
  getChallans,
  getChallanById,
  updateChallanStatus,
} = require("../controllers/challanController");
const { protect } = require("../middleware/auth");
const authorize = require("../middleware/role");

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(authorize("Admin", "Sales", "Warehouse", "Accounts"), getChallans)
  .post(authorize("Admin", "Sales"), createChallan);

router.route("/:id").get(authorize("Admin", "Sales", "Warehouse", "Accounts"), getChallanById);

router.put("/:id/status", authorize("Admin", "Sales", "Warehouse"), updateChallanStatus);

module.exports = router;
