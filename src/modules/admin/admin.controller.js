
const adminService = require("./admin.service");

// Get all orders for admin
const getAllOrders = async (req, res) => {
  try {
    const page = req.query.page || 1;
    const limit = req.query.limit || 10;

    const result = await adminService.getAllOrders(
      page,
      limit
    );

    return res.status(200).json({
      success: true,
      message: "All orders retrieved successfully!",
      data: result,
    });
  } catch (error) {
    console.error("Failed to retrieve all orders:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve orders.",
    });
  }
};

module.exports = {
  getAllOrders,
};
