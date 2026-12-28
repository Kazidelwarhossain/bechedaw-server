
const express = require("express");

const listingController = require("./listing.controller");

const { verifyToken } = require("../../middlewares/auth.middleware");
const { authorizeRoles } = require("../../middlewares/role.middleware");
const { uploadProductImage } = require("../../middlewares/upload.middleware");

const router = express.Router();

// Public Route: Featured Products
router.get(
  "/featured",
  listingController.getPublicListings
);

// Public Route: All Active Marketplace Products
router.get(
  "/",
  listingController.getAllPublicListings
);

// Protected Route: Seller's Own Products
router.get(
  "/my-products",
  verifyToken,
  authorizeRoles("seller"),
  listingController.getSellerListings
);

// Public Route: Single Product Details
router.get(
  "/:listingId",
  listingController.getPublicListingById
);

// All remaining routes require an approved seller
router.use(verifyToken, authorizeRoles("seller"));

// Create Product with Image
router.post(
  "/",
  uploadProductImage,
  listingController.createListing
);

// Update Own Product
router.patch(
  "/:listingId",
  uploadProductImage,
  listingController.updateListing
);

// Delete Own Product
router.delete(
  "/:listingId",
  listingController.deleteListing
);

module.exports = router;
