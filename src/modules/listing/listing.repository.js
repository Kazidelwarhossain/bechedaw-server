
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

// Create a new product listing
const createListing = async (listingData) => {
  const db = getDB();

  const result = await db.collection("listings").insertOne({
    ...listingData,
    sellerId: toObjectId(listingData.sellerId),
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  return result;
};

// Get all products of a specific seller
const getListingsBySeller = async (sellerId) => {
  const db = getDB();

  return await db
    .collection("listings")
    .find({
      sellerId: toObjectId(sellerId),
    })
    .sort({ createdAt: -1 })
    .toArray();
};
// Get public featured products
const getPublicListings = async (limit = 8) => {
  const db = getDB();

  return await db
    .collection("listings")
    .find(
      { status: "active" },
      {
        projection: {
          title: 1,
          description: 1,
          price: 1,
          category: 1,
          condition: 1,
          location: 1,
          imageUrl: 1,
          createdAt: 1,
        },
      }
    )
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
};


// Escape special characters for safe search
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Get all public active products with filters
const getAllPublicListings = async ({
  search = "",
  category = "",
  sort = "newest",
} = {}) => {
  const db = getDB();

  const filter = {
    status: "active",
  };

// Get one public product with safe seller information
const getPublicListingById = async (listingId) => {
  if (!ObjectId.isValid(listingId)) {
    return null;
  }

  const db = getDB();

  // Find active product
  const listing = await db.collection("listings").findOne(
    {
      _id: new ObjectId(listingId),
      status: "active",
    },
    {
      projection: {
        title: 1,
        description: 1,
        price: 1,
        category: 1,
        condition: 1,
        location: 1,
        imageUrl: 1,
        createdAt: 1,
        sellerId: 1,
      },
    }
  );

  if (!listing) {
    return null;
  }

  // Find approved seller
  const seller = await db.collection("users").findOne(
    {
      _id: listing.sellerId,
      role: "seller",
      sellerStatus: "approved",
    },
    {
      projection: {
        name: 1,
      },
    }
  );

  if (!seller) {
    return null;
  }

  // Find seller's approved business application
  const application = await db.collection("sellerApplications").findOne(
    {
      userId: seller._id,
      status: "approved",
    },
    {
      projection: {
        businessName: 1,
      },
    }
  );

  // Hide internal seller ID from public response
  const { sellerId, ...publicListing } = listing;

  return {
    ...publicListing,
    seller: {
      name: seller.name || "Verified Seller",
      businessName: application?.businessName || null,
    },
  };
};

  // Search by title, description, category and location
  if (search) {
    const safeSearch = escapeRegex(search.trim());

    filter.$or = [
      { title: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
      { category: { $regex: safeSearch, $options: "i" } },
      { location: { $regex: safeSearch, $options: "i" } },
    ];
  }

  // Filter by category
  if (category) {
    filter.category = category;
  }

  // Allowed sorting options
  const sortOptions = {
    newest: { createdAt: -1 },
    "price-low": { price: 1, createdAt: -1 },
    "price-high": { price: -1, createdAt: -1 },
  };

  const sortQuery = sortOptions[sort] || sortOptions.newest;

  return await db
    .collection("listings")
    .find(filter, {
      projection: {
        title: 1,
        description: 1,
        price: 1,
        category: 1,
        condition: 1,
        location: 1,
        imageUrl: 1,
        createdAt: 1,
      },
    })
    .sort(sortQuery)
    .toArray();
};

// Find a seller's specific product
const findListingByIdAndSeller = async (listingId, sellerId) => {
  const db = getDB();

  if (!ObjectId.isValid(listingId)) {
    return null;
  }

  return await db.collection("listings").findOne({
    _id: new ObjectId(listingId),
    sellerId: toObjectId(sellerId),
  });
};

// Update a seller's own product
const updateListingByIdAndSeller = async (
  listingId,
  sellerId,
  updateData
) => {
  const db = getDB();

  return await db.collection("listings").updateOne(
    {
      _id: new ObjectId(listingId),
      sellerId: toObjectId(sellerId),
    },
    {
      $set: {
        ...updateData,
        updatedAt: new Date(),
      },
    }
  );
};

// Delete a seller's own product
const deleteListingByIdAndSeller = async (listingId, sellerId) => {
  const db = getDB();

  return await db.collection("listings").deleteOne({
    _id: new ObjectId(listingId),
    sellerId: toObjectId(sellerId),
  });
};
// Get one public product with safe seller information
const getPublicListingById = async (listingId) => {
  if (!ObjectId.isValid(listingId)) {
    return null;
  }

  const db = getDB();

  const listing = await db.collection("listings").findOne(
    {
      _id: new ObjectId(listingId),
      status: "active",
    },
    {
      projection: {
        title: 1,
        description: 1,
        price: 1,
        category: 1,
        condition: 1,
        location: 1,
        imageUrl: 1,
        createdAt: 1,
        sellerId: 1,
      },
    }
  );

  if (!listing) {
    return null;
  }

  const seller = await db.collection("users").findOne(
    {
      _id: listing.sellerId,
      role: "seller",
      sellerStatus: "approved",
    },
    {
      projection: {
        name: 1,
      },
    }
  );

  if (!seller) {
    return null;
  }

  const application = await db.collection("sellerApplications").findOne(
    {
      userId: seller._id,
      status: "approved",
    },
    {
      projection: {
        businessName: 1,
      },
    }
  );

  const { sellerId, ...publicListing } = listing;

  return {
    ...publicListing,
    seller: {
      name: seller.name || "Verified Seller",
      businessName: application?.businessName || null,
    },
  };
};
module.exports = {
  createListing,
  getListingsBySeller,
  getPublicListings,
  getAllPublicListings,
  getPublicListingById,
  findListingByIdAndSeller,
  updateListingByIdAndSeller,
  deleteListingByIdAndSeller,
};