const ROLES = require("../utils/enums/roles");

const normalizeRoleValue = (role) => {
  if (typeof role === "number") {
    return role;
  }

  if (typeof role === "string") {
    const trimmed = role.trim().toLowerCase();

    if (trimmed === "superadmin" || trimmed === "super admin") {
      return ROLES.SUPER_ADMIN;
    }
    if (trimmed === "admin") {
      return ROLES.ADMIN;
    }
    if (trimmed === "user") {
      return ROLES.USER;
    }
    if (!Number.isNaN(Number(trimmed))) {
      return Number(trimmed);
    }
  }

  return role;
};

const authorizeRoles = (...roles) => {
  const normalizedRoles = roles.map(normalizeRoleValue);

  return (req, res, next) => {
    console.log("========== AUTH DEBUG ==========");
    console.log("req.user =", req.user);
    console.log("req.user.role =", req.user?.role);

    const userRole = normalizeRoleValue(req.user?.role);

    console.log("normalized user role =", userRole);
    console.log("allowed roles =", normalizedRoles);

    if (!normalizedRoles.includes(userRole)) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    next();
  };
};

module.exports = {
  authorizeRoles,
};
