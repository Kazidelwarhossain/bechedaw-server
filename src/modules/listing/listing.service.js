
const listingRepository = require("./listing.repository");
const {
  uploadProductImage,
  deleteProductImage,
} = require("./listing.image.service");

const ALLOWED_CONDITIONS = [
  "new",
  "like-new",
  "good",
  "fair",
];

// Validate product information
const validateListingData = (data, partial = false) => {
  const errors = {};
  const cleanData = {};

  const fields = [
    "title",
    "description",
    "price",
    "category",
    "condition",
    "location",
  ];

  for (const field of fields) {
    if (
      !partial ||
      Object.prototype.hasOwnProperty.call(data, field)
    ) {
      const value = data[field];

      if (
        value === undefined ||
        value === null ||
        String(value).trim() === ""
      ) {
        errors[field] = `${field} is required.`;
        continue;
      }

      if (field === "price") {
        const price = Number(value);

        if (!Number.isFinite(price) || price <= 0) {
          errors.price = "Price must be a positive number.";
        } else {
          cleanData.price = price;
        }

        continue;
      }

      const text = String(value).trim();

      const limits = {
        title: 150,
        description: 3000,
        category: 100,
        condition: 20,
        location: 200,
      };

      if (text.length > limits[field]) {
        errors[field] = `${field} exceeds the maximum length.`;
        continue;
      }

      if (
        field === "condition" &&
        !ALLOWED_CONDITIONS.includes(text)
      ) {
        errors.condition =
          "Condition must be new, like-new, good or fair.";
        continue;
      }

      cleanData[field] = text;
    }
  }

  if (Object.keys(errors).length > 0) {
    const error = new Error("Invalid product information.");
    error.details = errors;
    throw error;
  }

  return cleanData;
};

// Safe Cloudinary cleanup
const cleanupImage = async (publicId) => {
  if (!publicId) return;

  try {
    await deleteProductImage(publicId);
  } catch (error) {
    console.error("Cloudinary cleanup failed:", error.message);
  }
};

// Create product with image
const createListing = async (productData, sellerId, imageFile) => {
  const cleanData = validateListingData(productData);

  if (!imageFile?.buffer) {
    throw new Error("Product image is required.");
  }

  const uploadedImage = await uploadProductImage(imageFile.buffer);

  try {
    const result = await listingRepository.createListing({
      ...cleanData,
      sellerId,
      imageUrl: uploadedImage.imageUrl,
      imagePublicId: uploadedImage.imagePublicId,
    });

    return {
      insertedId: result.insertedId,
      message: "Product created successfully!",
    };
  } catch (error) {
    await cleanupImage(uploadedImage.imagePublicId);
    throw error;
  }
};

// Get seller's own products
const getSellerListings = async (sellerId) => {
  return await listingRepository.getListingsBySeller(sellerId);
};
// Get public featured products
const getPublicListings = async () => {
  return await listingRepository.getPublicListings(8);
};
// Get all public products with search, category and sorting
const getAllPublicListings = async (filters = {}) => {
  const allowedSortOptions = [
    "newest",
    "price-low",
    "price-high",
  ];

  const sort = allowedSortOptions.includes(filters.sort)
    ? filters.sort
    : "newest";

  const search = String(filters.search || "").trim().slice(0, 100);
  const category = String(filters.category || "").trim().slice(0, 100);

  return await listingRepository.getAllPublicListings({
    search,
    category,
    sort,
  });
};
// Get single public product details
const getPublicListingById = async (listingId) => {
  return await listingRepository.getPublicListingById(listingId);
};

// Update product and optionally replace image
const updateListing = async (
  listingId,
  sellerId,
  productData,
  imageFile
) => {
  const existingListing =
    await listingRepository.findListingByIdAndSeller(
      listingId,
      sellerId
    );

  if (!existingListing) {
    throw new Error("Product not found or you do not have permission.");
  }

  const cleanData = validateListingData(productData, true);

  if (Object.keys(cleanData).length === 0 && !imageFile?.buffer) {
    throw new Error("At least one field or a new image is required.");
  }

  let uploadedImage = null;

  if (imageFile?.buffer) {
    uploadedImage = await uploadProductImage(imageFile.buffer);

    cleanData.imageUrl = uploadedImage.imageUrl;
    cleanData.imagePublicId = uploadedImage.imagePublicId;
  }

  try {
    await listingRepository.updateListingByIdAndSeller(
      listingId,
      sellerId,
      cleanData
    );
  } catch (error) {
    if (uploadedImage) {
      await cleanupImage(uploadedImage.imagePublicId);
    }

    throw error;
  }

  // Remove previous image only after successful database update
  if (uploadedImage && existingListing.imagePublicId) {
    await cleanupImage(existingListing.imagePublicId);
  }

  return {
    message: "Product updated successfully!",
  };
};

// Delete product and its image
const deleteListing = async (listingId, sellerId) => {
  const existingListing =
    await listingRepository.findListingByIdAndSeller(
      listingId,
      sellerId
    );

  if (!existingListing) {
    throw new Error("Product not found or you do not have permission.");
  }

  await listingRepository.deleteListingByIdAndSeller(
    listingId,
    sellerId
  );

  if (existingListing.imagePublicId) {
    await cleanupImage(existingListing.imagePublicId);
  }

  return {
    message: "Product deleted successfully!",
  };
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