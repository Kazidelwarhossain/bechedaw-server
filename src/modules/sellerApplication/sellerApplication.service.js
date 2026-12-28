
const sellerApplicationRepository = require("./sellerApplication.repository");

// Submit seller application
const createApplication = async (applicationData) => {
  const { userId } = applicationData;

  const existingApplication =
  await sellerApplicationRepository.findActiveApplicationByUserId(userId);

if (existingApplication) {
  throw new Error(
    "You already have a pending or approved seller application."
  );
}

  const result =
    await sellerApplicationRepository.createApplication(applicationData);

  return {
    insertedId: result.insertedId,
    message: "Seller application submitted successfully!",
  };
};

// Get all seller applications
const getAllApplications = async () => {
  return await sellerApplicationRepository.getAllApplications();
};

// Approve seller application
const approveApplication = async (applicationId, adminId) => {
  const application =
    await sellerApplicationRepository.findApplicationById(applicationId);

  if (!application) {
    throw new Error("Seller application not found.");
  }

  if (application.status !== "pending") {
    throw new Error("This application has already been reviewed.");
  }

  await sellerApplicationRepository.updateApplicationStatus(
    applicationId,
    "approved",
    adminId
  );

  await sellerApplicationRepository.approveSellerAccount(
    application.userId
  );

  return {
    message: "Seller application approved successfully!",
  };
};

// Reject seller application
const rejectApplication = async (applicationId, adminId) => {
  const application =
    await sellerApplicationRepository.findApplicationById(applicationId);

  if (!application) {
    throw new Error("Seller application not found.");
  }

  if (application.status !== "pending") {
    throw new Error("This application has already been reviewed.");
  }

  await sellerApplicationRepository.updateApplicationStatus(
    applicationId,
    "rejected",
    adminId
  );

  return {
    message: "Seller application rejected successfully!",
  };
};

module.exports = {
  createApplication,
  getAllApplications,
  approveApplication,
  rejectApplication,
};
