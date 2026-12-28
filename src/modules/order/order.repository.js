
const { getDB } = require("../../config/db");
const { ObjectId } = require("mongodb");

// Convert ID into MongoDB ObjectId
const toObjectId = (id) => {
  if (id instanceof ObjectId) {
    return id;
  }

  if (!ObjectId.isValid(id)) {
    throw new Error("Invalid ID.");
  }

  return new ObjectId(id);
};

// Find an active product before ordering
const findActiveListingById = async (listingId) => {
  const db = getDB();

  if (!ObjectId.isValid(listingId)) {
    return null;
  }

  return await db.collection("listings").findOne(
    {
      _id: new ObjectId(listingId),
      status: "active",
    },
    {
      projection: {
        title: 1,
        price: 1,
        sellerId: 1,
        imageUrl: 1,
        category: 1,
        condition: 1,
        location: 1,
      },
    }
  );
};

// Create a new order
const createOrder = async (orderData) => {
  const db = getDB();

  const result = await db.collection("orders").insertOne({
    buyerId: toObjectId(orderData.buyerId),
    sellerId: toObjectId(orderData.sellerId),
    listingId: toObjectId(orderData.listingId),

    productSnapshot: orderData.productSnapshot,

    amount: orderData.amount,
    shippingAddress: orderData.shippingAddress,

    status: "pending",
    paymentStatus: "pending",

    createdAt: new Date(),
    updatedAt: new Date(),
  });

  return result;
};

// Get all orders of a specific buyer
const getOrdersByBuyer = async (buyerId) => {
  const db = getDB();

  return await db
    .collection("orders")
    .find({
      buyerId: toObjectId(buyerId),
    })
    .sort({ createdAt: -1 })
    .toArray();
};

// Get all orders received by a specific seller
const getOrdersBySeller = async (sellerId) => {
  const db = getDB();

  return await db
    .collection("orders")
    .find({
      sellerId: toObjectId(sellerId),
    })
    .sort({ createdAt: -1 })
    .toArray();
};

// Update order status by its owner seller
const updateOrderStatusBySeller = async (
  orderId,
  sellerId,
  status
) => {
  const db = getDB();

  if (!ObjectId.isValid(orderId)) {
    return null;
  }

  return await db.collection("orders").updateOne(
    {
      _id: new ObjectId(orderId),
      sellerId: toObjectId(sellerId),
      status: "pending",
    },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    }
  );
};

module.exports = {
  findActiveListingById,
  createOrder,
  getOrdersByBuyer,
  getOrdersBySeller,
  updateOrderStatusBySeller,
};