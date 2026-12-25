const { authorizeRoles } = require("./middlewares/role.middleware");
const { verifyToken } = require("./middlewares/auth.middleware");
const express = require("express");
const cors = require("cors");
const sellerApplicationRoutes = require("./modules/sellerApplication/sellerApplication.route");

const userRoutes = require("./modules/user/user.route");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Welcome to BecheDao API!");
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "BecheDao server is running!",
  });
});
// Protected API - Test Authentication
app.get("/api/protected", verifyToken, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication successful!",
    user: req.user,
  });
});
// Buyer Only API
app.get(
  "/api/test/buyer",
  verifyToken,
  authorizeRoles("user"),
  (req, res) => {
    res.json({
      success: true,
      message: "Buyer access successful!",
    });
  }
);

// Seller Only API
app.get(
  "/api/test/seller",
  verifyToken,
  authorizeRoles("seller"),
  (req, res) => {
    res.json({
      success: true,
      message: "Seller access successful!",
    });
  }
);

// Admin Only API
app.get(
  "/api/test/admin",
  verifyToken,
  authorizeRoles("admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Admin access successful!",
    });
  }
);
// User Routes
app.use("/api/users", userRoutes);
app.use("/api/seller-applications", sellerApplicationRoutes);
module.exports = app;
