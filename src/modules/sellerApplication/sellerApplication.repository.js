
const { getDB } = require("../../config/db");
const { ObjectId } = require("mongodb");

// Create a new seller application
const createApplication = async (applicationData) => {
  const db = getDB();

  const result = await db
    .collection("sellerApplications")
    .insertOne({
      ...applicationData,
      status: "pending",
      reviewedBy: null,
      reviewedAt: null,
      createdAt: new Date(),
    });

  return result;
};

// Find application by user ID
const findApplicationByUserId = async (userId) => {
  const db = getDB();

  return await db
    .collection("sellerApplications")
    .findOne({ userId });
};
// Find an active seller application by user ID
const findActiveApplicationByUserId = async (userId) => {
  const db = getDB();

  return await db.collection("sellerApplications").findOne({
    userId,
    status: {
      $in: ["pending", "approved"],
    },
  });
};
// Get all seller applications
const getAllApplications = async () => {
  const db = getDB();

  return await db
    .collection("sellerApplications")
    .find({})
    .sort({ createdAt: -1 })
    .toArray();
};

// Find application by application ID
const findApplicationById = async (applicationId) => {
  const db = getDB();

  return await db
    .collection("sellerApplications")
    .findOne({
      _id: new ObjectId(applicationId),
    });
};

// Update application status
const updateApplicationStatus = async (
  applicationId,
  status,
  reviewedBy
) => {
  const db = getDB();

  return await db.collection("sellerApplications").updateOne(
    { _id: new ObjectId(applicationId) },
    {
      $set: {
        status,
        reviewedBy,
        reviewedAt: new Date(),
      },
    }
  );
};

// Approve seller account
const approveSellerAccount = async (userId) => {
  const db = getDB();

  return await db.collection("users").updateOne(
    { _id: userId },
    {
      $set: {
        role: "seller",
        sellerStatus: "approved",
      },
    }
  );
};

module.exports = {
  createApplication,
  findApplicationByUserId,
  findActiveApplicationByUserId,
  getAllApplications,
  findApplicationById,
  updateApplicationStatus,
  approveSellerAccount,
};
