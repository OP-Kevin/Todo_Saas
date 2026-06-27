const express = require("express");
const { updateUserRole, getUsers, getAnalyticsSummary } = require("../controllers/superAdmin.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/role.middleware");
const ROLES = require("../utils/enums/roles");
const router = express.Router();

router.put(
  "/update-user",
  protect,
  authorizeRoles(ROLES.SUPER_ADMIN),
  updateUserRole,
);

router.get(
  "/users",
  protect,
  authorizeRoles(ROLES.SUPER_ADMIN, ROLES.ADMIN),
  getUsers,
);

router.get(
  "/analytics/summary",
  protect,
  authorizeRoles(ROLES.SUPER_ADMIN),
  getAnalyticsSummary,
);

module.exports = router;
