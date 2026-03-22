const db = require("../db/database");

exports.findUser = (username) => {
  return db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(username);
};

exports.getAllUsers = () => {
  return db
    .prepare("SELECT id, username, role FROM users")
    .all();
};
