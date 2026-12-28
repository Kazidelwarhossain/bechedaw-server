const { authorizeRoles } = require("./middlewares/role.middleware");
const { verifyToken } = require("./middlewares/auth.middleware");
const express = require("express");
const cors = require("cors");
const sellerApplicationRoutes = require("./modules/sellerApplication/sellerApplication.route");
const userRoutes = require("./modules/user/user.route");
const listingRoutes = require("./modules/listing/listing.route");
const orderRoutes = require("./modules/order/order.route");
const adminRoutes = require("./modules/admin/admin.route");
const app = express();

// Allowed Frontend Origins
const allowedOrigins = (
  process.env.CLIENT_ORIGINS ||
  "http://localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Configure CORS
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without browser Origin
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS."));
    },

    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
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
app.use("/api/listings", listingRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
module.exports = app;
