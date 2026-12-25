
const userRepository = require("./user.repository");

const getAllUsers = async (page, limit) => {
  return await userRepository.getAllUsers(page, limit);
};

module.exports = {
  getAllUsers,
};
