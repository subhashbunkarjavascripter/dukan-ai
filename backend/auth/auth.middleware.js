module.exports = function checkRole(allowedRoles = []) {
  return (user) => {
    if (!user) throw new Error("Unauthorized");

    if (allowedRoles.length && !allowedRoles.includes(user.role)) {
      throw new Error("Access denied");
    }

    return true;
  };
};
