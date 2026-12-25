
const { getDB } = require("../../config/db");

const getAllUsers = async (page = 1, limit = 10) => {
  const db = getDB();

  const skip = (page - 1) * limit;

  const users = await db
    .collection("users")
    .find({})
    .skip(skip)
    .limit(limit)
    .toArray();

  const totalUsers = await db
    .collection("users")
    .countDocuments();

  return {
    users,
    totalUsers,
    currentPage: page,
    totalPages: Math.ceil(totalUsers / limit),
  };
};

module.exports = {
  getAllUsers,
};
