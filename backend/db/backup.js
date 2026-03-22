const fs = require("fs");
const path = require("path");

exports.backupDB = () => {
  const source = path.join(__dirname, "../../data/billing.db");
  const target = path.join(__dirname, "../../data/backup_" + Date.now() + ".db");

  fs.copyFileSync(source, target);
};
