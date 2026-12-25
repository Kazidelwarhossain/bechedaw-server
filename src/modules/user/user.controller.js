
const userService = require("./user.service");

const getAllUsers = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));

    const result = await userService.getAllUsers(page, limit);

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully!",
      ...result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve users",
      error: error.message,
    });
  }
};

module.exports = {
  getAllUsers,
};
