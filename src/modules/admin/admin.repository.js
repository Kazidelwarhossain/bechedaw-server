
const { getDB } = require("../../config/db");

// Get all orders with pagination
const getAllOrders = async (page = 1, limit = 10) => {
  const db = getDB();

  const skip = (page - 1) * limit;

  const orders = await db
    .collection("orders")
    .find(
      {},
      {
        projection: {
          buyerId: 1,
          sellerId: 1,
          listingId: 1,
          productSnapshot: 1,
          amount: 1,
          shippingAddress: 1,
          status: 1,
          paymentStatus: 1,
          createdAt: 1,
          updatedAt: 1,
        },
      }
    )
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();

  const totalOrders = await db
    .collection("orders")
    .countDocuments();

  return {
    orders,
    totalOrders,
    currentPage: page,
    totalPages: Math.ceil(totalOrders / limit),
  };
};

module.exports = {
  getAllOrders,
};
