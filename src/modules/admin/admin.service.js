
const adminRepository = require("./admin.repository");

// Get all orders with pagination
const getAllOrders = async (page = 1, limit = 10) => {
  const currentPage = Math.max(1, Number.parseInt(page, 10) || 1);

  const perPage = Math.min(
    50,
    Math.max(1, Number.parseInt(limit, 10) || 10)
  );

  return await adminRepository.getAllOrders(
    currentPage,
    perPage
  );
};

module.exports = {
  getAllOrders,
};
