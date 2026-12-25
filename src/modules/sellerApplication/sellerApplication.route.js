
const express = require("express");
const sellerApplicationController = require("./sellerApplication.controller");

const { verifyToken } = require("../../middlewares/auth.middleware");
const { authorizeRoles } = require("../../middlewares/role.middleware");

const router = express.Router();

// User: Submit seller application
router.post(
  "/",
  verifyToken,
  sellerApplicationController.createApplication
);

// Admin: Get all seller applications
router.get(
  "/",
  verifyToken,
  authorizeRoles("admin"),
  sellerApplicationController.getAllApplications
);

// Admin: Approve seller application
router.patch(
  "/:applicationId/approve",
  verifyToken,
  authorizeRoles("admin"),
  sellerApplicationController.approveApplication
);

// Admin: Reject seller application
router.patch(
  "/:applicationId/reject",
  verifyToken,
  authorizeRoles("admin"),
  sellerApplicationController.rejectApplication
);

module.exports = router;
