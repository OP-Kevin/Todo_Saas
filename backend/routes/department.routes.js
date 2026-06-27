const express = require("express");
const departmant = require("../controllers/department.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/role.middleware");
const ROLES = require("../utils/enums/roles");
const router = express.Router();

router.post(
  "/create-department",
  protect,
  authorizeRoles(ROLES.SUPER_ADMIN),
  departmant.createDepartment,
);

router.post(
  "/create-departmant",
  protect,
  authorizeRoles(ROLES.SUPER_ADMIN),
  departmant.createDepartment,
);

router.post(
  "/assign-admin",
  protect,
  authorizeRoles(ROLES.SUPER_ADMIN),
  departmant.assignAdmin,
);

router.post("/add-employee", protect, departmant.addEmployee);

router.get("/departments", protect, departmant.getDepartments);

module.exports = router;
