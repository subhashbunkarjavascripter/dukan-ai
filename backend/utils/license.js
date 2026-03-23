const crypto = require('crypto');

const SECRET_SALT = "HYNTEX_SAFE_2026"; // ISE KISI KO MAT BATANA

// Key verify karne ka function
const verifyLicenseKey = (hwid, userKey) => {
    const expectedKey = "HTX-" + crypto.createHash('sha256')
                                  .update(hwid + SECRET_SALT)
                                  .digest('hex')
                                  .substring(0, 10).toUpperCase();
    return userKey === expectedKey;
};

module.exports = { verifyLicenseKey };