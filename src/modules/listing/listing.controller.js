
const listingService = require("./listing.service");

// Create Product with Image
const createListing = async (req, res) => {
  try {
    const sellerId = req.user.id;

    const result = await listingService.createListing(
      req.body,
      sellerId,
      req.file
    );

    return res.status(201).json({
      success: true,
      message: result.message,
      data: {
        insertedId: result.insertedId,
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
      ...(error.details && { errors: error.details }),
    });
  }
};

// Get Seller's Products
const getSellerListings = async (req, res) => {
  try {
    const sellerId = req.user.id;

    const listings = await listingService.getSellerListings(sellerId);

    return res.status(200).json({
      success: true,
      message: "Seller products retrieved successfully!",
      data: listings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve seller products.",
    });
  }
};
// Get public featured products
const getPublicListings = async (req, res) => {
  try {
    const listings = await listingService.getPublicListings();

    return res.status(200).json({
      success: true,
      message: "Featured products retrieved successfully!",
      data: listings,
    });
  } catch (error) {
    console.error("Failed to retrieve public listings:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve featured products.",
    });
  }
};


// Get all public products with filters
const getAllPublicListings = async (req, res) => {
  try {
    const listings = await listingService.getAllPublicListings({
      search: req.query.search,
      category: req.query.category,
      sort: req.query.sort,
    });

    return res.status(200).json({
      success: true,
      message: "Products retrieved successfully!",
      data: listings,
    });
  } catch (error) {
    console.error("Failed to retrieve products:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve products.",
    });
  }
};


// Get single public product details
const getPublicListingById = async (req, res) => {
  try {
    const { listingId } = req.params;

    const listing = await listingService.getPublicListingById(
      listingId
    );

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Product not found or no longer available.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product details retrieved successfully!",
      data: listing,
    });
  } catch (error) {
    console.error("Failed to retrieve product details:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve product details.",
    });
  }
};


// Update Product with Optional New Image
const updateListing = async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { listingId } = req.params;

    const result = await listingService.updateListing(
      listingId,
      sellerId,
      req.body,
      req.file
    );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    const statusCode = error.message.includes("not found")
      ? 404
      : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message,
      ...(error.details && { errors: error.details }),
    });
  }
};

// Delete Product and its Image
const deleteListing = async (req, res) => {
  try {
    const sellerId = req.user.id;
    const { listingId } = req.params;

    const result = await listingService.deleteListing(
      listingId,
      sellerId
    );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    const statusCode = error.message.includes("not found")
      ? 404
      : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createListing,
  getSellerListings,
  getPublicListings,
  getAllPublicListings,
  getPublicListingById,
  updateListing,
  deleteListing,
};