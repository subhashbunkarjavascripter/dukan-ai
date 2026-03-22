const fs = require("fs");

const logAction = (msg) => {
  fs.appendFileSync(
    "./logs/audit.log",
    `[${new Date().toISOString()}] ${msg}\n`
  );
};

module.exports = logAction;
