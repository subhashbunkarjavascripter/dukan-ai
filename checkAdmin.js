const path = require("path");
const db = require(path.join(__dirname, "backend", "db", "database")); // apna database path
const bcrypt = require("bcrypt");

// Check if admin exists
const user = db.prepare("SELECT * FROM users WHERE username = ?").get("admin");

if (user) {
  console.log("✅ Admin user exists:", user);
} else {
  console.log("❌ Admin user does NOT exist");
}
