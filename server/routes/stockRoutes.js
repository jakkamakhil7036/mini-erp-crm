const express = require("express");
const { stockIn, stockOut, stockHistory } = require("../controllers/stockController");
const { protect } = require("../middleware/auth");
const authorize = require("../middleware/role");

const router = express.Router();

router.use(protect);

router.post("/in", authorize("Admin", "Warehouse"), stockIn);
router.post("/out", authorize("Admin", "Warehouse"), stockOut);
router.get("/history", authorize("Admin", "Warehouse", "Accounts"), stockHistory);

module.exports = router;
