
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    // Check whether user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

    // Check user role
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    // Check seller approval status
    if (
      req.user.role === "seller" &&
      req.user.sellerStatus !== "approved"
    ) {
      return res.status(403).json({
        success: false,
        message: "Your seller account is not approved yet.",
      });
    }

    next();
  };
};

module.exports = { authorizeRoles };
