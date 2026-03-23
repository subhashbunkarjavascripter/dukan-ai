// const { app } = require("electron");
// const Database = require("better-sqlite3");
// const path = require("path");
// const fs = require("fs");
// const bcrypt = require("bcrypt");

// // ----------------------
// // DB path setup
// // ----------------------
// const userDataPath = app.getPath("userData");
// const dbPath = path.join(userDataPath, "billing.db");

// // ensure data folder exists
// // if (!fs.existsSync(path.dirname(dbPath))) {
// //   fs.mkdirSync(path.dirname(dbPath), { recursive: true });
// // }

// // connect to DB
// const db = new Database(dbPath);

// // ----------------------
// // helper functions
// // ----------------------
// function columnExists(table, column) {
//   const columns = db.prepare(`PRAGMA table_info(${table})`).all();
//   return columns.some(col => col.name === column);
// }

// function tableExists(table) {
//   const row = db
//     .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`)
//     .get(table);
//   return !!row;
// }

// // ----------------------
// // run base schema
// // ----------------------
// const schemaPath = path.join(__dirname, "schema.sql");
// const schemaSQL = fs.readFileSync(schemaPath, "utf8");

// // run inside transaction
// db.transaction(() => {
//   db.exec(schemaSQL);
// })();

// // ----------------------
// // admin user setup
// // ----------------------
// (async () => {
//   try {
//     let admin = db.prepare("SELECT * FROM users WHERE username = 'admin'").get();

//     if (!admin) {
//       // create hashed password
//       const hash = await bcrypt.hash("admin123", 10);

//       db.prepare(`
//         INSERT INTO users (username, password_hash, role)
//         VALUES ('admin', ?, 'admin')
//       `).run(hash);

//       console.log("✅ Default admin created with hashed password");
//     } else {
//       // check if password is plain text (not hashed)
//       if (!admin.password_hash.startsWith("$2b$")) {
//         const hash = await bcrypt.hash(admin.password_hash, 10);
//         db.prepare(`UPDATE users SET password_hash=? WHERE username='admin'`).run(hash);
//         console.log("🔒 Admin password converted to bcrypt hash");
//       } else {
//         console.log("✅ Admin user exists:", admin.username);
//       }
//     }
//   } catch (err) {
//     console.error("❌ Error handling admin user:", err);
//   }
// })();

// // ----------------------
// // SAFE MIGRATIONS (future proof)
// // ----------------------
// if (tableExists("products") && !columnExists("products", "stock")) {
//   db.exec(`ALTER TABLE products ADD COLUMN stock INTEGER DEFAULT 0`);
// }

// if (tableExists("products") && !columnExists("products", "is_active")) {
//   db.exec(`ALTER TABLE products ADD COLUMN is_active INTEGER DEFAULT 1`);
// }

// if (tableExists("settings") && !columnExists("settings", "logo")) {
//   db.exec(`ALTER TABLE settings ADD COLUMN logo TEXT`);
// }

// // ----------------------
// console.log("📂 Database ready:", dbPath);

// module.exports = db;





// database.js - Clean Version

const { app } = require("electron");
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcrypt");

// DB Path setup - Hamesha userData folder mein honi chahiye
const userDataPath = app.getPath("userData");
const dbPath = path.join(userDataPath, "billing.db");

// Database connect karein
const db = new Database(dbPath);

/**
 * 🛠️ SCHEMA PATH FIX:
 * Packaged app mein schema.sql ka path resolve karna zaroori hai
 */
const schemaPath = path.join(__dirname, "schema.sql");

try {
  if (fs.existsSync(schemaPath)) {
    const schemaSQL = fs.readFileSync(schemaPath, "utf8");
    db.transaction(() => {
      db.exec(schemaSQL);
    })();
  }
} catch (err) {
  console.error("❌ Schema Execution Error:", err);
}

// Admin User Logic
(async () => {
  try {
    let admin = db.prepare("SELECT * FROM users WHERE username = 'admin'").get();
    if (!admin) {
      const hash = await bcrypt.hash("admin123", 10);
      db.prepare(`INSERT INTO users (username, password_hash, role) VALUES ('admin', ?, 'admin')`).run(hash);
      console.log("✅ Default Admin Created");
    }
  } catch (err) {
    console.error("❌ Admin setup error:", err);
  }
})();

module.exports = db;