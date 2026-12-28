
const orderRepository = require("./order.repository");

// Validate shipping address
const validateShippingAddress = (address) => {
  if (
    !address ||
    typeof address !== "object" ||
    Array.isArray(address)
  ) {
    throw new Error("Valid shipping address is required.");
  }

  const fields = ["name", "phone", "address", "city"];

  const cleanAddress = {};

  for (const field of fields) {
    const value = address[field];

    if (
      typeof value !== "string" ||
      !value.trim()
    ) {
      throw new Error(`${field} is required in shipping address.`);
    }

    cleanAddress[field] = value.trim();
  }

  return cleanAddress;
};

// Create a new order
const createOrder = async (buyerId, orderData) => {
  const { listingId } = orderData;

  if (!listingId) {
    throw new Error("Product ID is required.");
  }

  // Validate shipping information
  const shippingAddress = validateShippingAddress(
    orderData.shippingAddress
  );

  // Find product from database
  const listing = await orderRepository.findActiveListingById(
    listingId
  );

  if (!listing) {
    throw new Error("Product not found or no longer available.");
  }

  // Prevent sellers from ordering their own products
  if (String(listing.sellerId) === String(buyerId)) {
    throw new Error("You cannot order your own product.");
  }

  // Verify product price
  const amount = Number(listing.price);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Invalid product price.");
  }

  // Create order using trusted database information
  const result = await orderRepository.createOrder({
    buyerId,
    sellerId: listing.sellerId,
    listingId: listing._id,
    amount,
    shippingAddress,

    // Save product information at order time
    productSnapshot: {
      title: listing.title,
      price: amount,
      category: listing.category,
      condition: listing.condition,
      imageUrl: listing.imageUrl || null,
      location: listing.location,
    },
  });

  return {
    orderId: result.insertedId,
    message: "Order placed successfully!",
  };
};

// Get buyer's own orders
const getBuyerOrders = async (buyerId) => {
  return await orderRepository.getOrdersByBuyer(buyerId);
};

// Get seller's received orders
const getSellerOrders = async (sellerId) => {
  return await orderRepository.getOrdersBySeller(sellerId);
};

// Update order status
const updateOrderStatus = async (orderId, sellerId, status) => {
  // Allow only confirmed or rejected status
  const allowedStatuses = ["confirmed", "rejected"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid order status.");
  }

  const result = await orderRepository.updateOrderStatusBySeller(
    orderId,
    sellerId,
    status
  );

  if (!result || result.matchedCount === 0) {
    throw new Error(
      "Order not found, already processed, or you do not have permission."
    );
  }

  return {
    message: `Order ${status} successfully!`,
    status,
  };
};

module.exports = {
  createOrder,
  getBuyerOrders,
  getSellerOrders,
  updateOrderStatus,
};
