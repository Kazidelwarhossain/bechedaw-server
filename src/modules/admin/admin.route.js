
const express = require("express");

const adminController = require("./admin.controller");

const { verifyToken } = require("../../middlewares/auth.middleware");
const { authorizeRoles } = require("../../middlewares/role.middleware");

const router = express.Router();

// Admin: View all orders
router.get(
  "/orders",
  verifyToken,
  authorizeRoles("admin"),
  adminController.getAllOrders
);

module.exports = router;
