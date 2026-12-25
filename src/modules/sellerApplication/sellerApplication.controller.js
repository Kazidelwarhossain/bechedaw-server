
const sellerApplicationService = require("./sellerApplication.service");

// Submit seller application
const createApplication = async (req, res) => {
  try {
    if (req.user.role !== "user") {
      return res.status(403).json({
        success: false,
        message: "Only regular users can apply to become sellers.",
      });
    }

    const { businessName, businessDescription } = req.body;

    if (
      typeof businessName !== "string" ||
      typeof businessDescription !== "string" ||
      !businessName.trim() ||
      !businessDescription.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid business name and description are required.",
      });
    }

    const userId = req.user.id;

    const applicationData = {
      userId,
      businessName: businessName.trim(),
      businessDescription: businessDescription.trim(),
      nidOrDocument: req.file?.path || null,
    };

    const result =
      await sellerApplicationService.createApplication(applicationData);

    return res.status(201).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Get all seller applications
const getAllApplications = async (req, res) => {
  try {
    const applications =
      await sellerApplicationService.getAllApplications();

    return res.status(200).json({
      success: true,
      message: "Seller applications retrieved successfully!",
      data: applications,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve seller applications.",
    });
  }
};

// Admin: Approve seller application
const approveApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const adminId = req.user.id;

    const result = await sellerApplicationService.approveApplication(
      applicationId,
      adminId
    );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Reject seller application
const rejectApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const adminId = req.user.id;

    const result = await sellerApplicationService.rejectApplication(
      applicationId,
      adminId
    );

    return res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createApplication,
  getAllApplications,
  approveApplication,
  rejectApplication,
};
