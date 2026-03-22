const userService = require("./users.service");

exports.getUsers = () => {
  return userService.getAllUsers();
};
