
const orderService = require("./order.service");

// Create a new order
const createOrder = async (req, res) => {
  try {
    const buyerId = req.user.id;

    const result = await orderService.createOrder(
      buyerId,
      req.body
    );

    return res.status(201).json({
      success: true,
      message: result.message,
      data: {
        orderId: result.orderId,
      },
    });
  } catch (error) {
    console.error("Order creation failed:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message || "Failed to place order.",
    });
  }
};

// Get buyer's own orders
const getBuyerOrders = async (req, res) => {
  try {
    const buyerId = req.user.id;

    const orders = await orderService.getBuyerOrders(buyerId);

    return res.status(200).json({
      success: true,
      message: "Buyer orders retrieved successfully!",
      data: orders,
    });
  } catch (error) {
    console.error("Failed to retrieve buyer orders:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve your orders.",
    });
  }
};

// Get seller's received orders
const getSellerOrders = async (req, res) => {
  try {
    const sellerId = req.user.id;

    const orders = await orderService.getSellerOrders(sellerId);

    return res.status(200).json({
      success: true,
      message: "Seller orders retrieved successfully!",
      data: orders,
    });
  } catch (error) {
    console.error("Failed to retrieve seller orders:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve seller orders.",
    });
  }
};

// Update order status by seller
const updateOrderStatus = async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { orderId } = req.params;
    const { status } = req.body;

    const result = await orderService.updateOrderStatus(
      orderId,
      sellerId,
      status
    );

    return res.status(200).json({
      success: true,
      message: result.message,
      data: {
        status: result.status,
      },
    });
  } catch (error) {
    console.error("Order status update failed:", error.message);

    const isNotFound = error.message.includes("not found");

    return res.status(isNotFound ? 404 : 400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createOrder,
  getBuyerOrders,
  getSellerOrders,
  updateOrderStatus,
};