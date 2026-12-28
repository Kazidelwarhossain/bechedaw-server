
const express = require("express");

const orderController = require("./order.controller");

const { verifyToken } = require("../../middlewares/auth.middleware");
const { authorizeRoles } = require("../../middlewares/role.middleware");

const router = express.Router();

// Buyer: Place a new order
router.post(
  "/",
  verifyToken,
  authorizeRoles("user"),
  orderController.createOrder
);

// Buyer: View own orders
router.get(
  "/my-orders",
  verifyToken,
  authorizeRoles("user"),
  orderController.getBuyerOrders
);

// Approved Seller: View received orders
router.get(
  "/seller-orders",
  verifyToken,
  authorizeRoles("seller"),
  orderController.getSellerOrders
);

// Approved Seller: Accept or reject an order
router.patch(
  "/:orderId/status",
  verifyToken,
  authorizeRoles("seller"),
  orderController.updateOrderStatus
);

module.exports = router;
