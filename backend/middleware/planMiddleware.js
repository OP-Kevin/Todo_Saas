
const Department = require("../models/Department");
const ROLES = require("../utils/enums/roles");

const checkPlan = async (req, res, next) => {
  try {
    if (req.user?.role === ROLES.SUPER_ADMIN) {
      // Super admins can access all resources without requiring a department plan check.
      return next();
    }

    const departmentId =
      req.body?.departmentId || req.user?.department;

    if (!departmentId) {
      return res.status(400).json({
        message: "A department is required to access this resource.",
      });
    }

    const department = await Department.findById(departmentId);

    if (!department) {
      return res.status(404).json({
        message: "Department not found",
      });
    }

    if (!department.isPlanActive) {
      return res.status(403).json({
        message: "Please buy a plan",
      });
    }

    next();
  } catch (error) {
    console.log("CHECKPLAN ERROR =>", error);
    res.status(500).json({
      message: error.message,
    });
  }
};

// const checkPlan = async (req, res, next) => {
//   try {
//     const departmentId = req.body.departmentId || req.user.department;

//     if (!departmentId) {
//       return res.status(400).json({
//         message: "A department is required to access this resource.",
//       });
//     }

//     const department = await Department.findById(departmentId);

//     if (!department) {
//       return res.status(404).json({
//         message: "Department not found",
//       });
//     }

//     if (!department.isPlanActive) {
//       console.log("req.user._id =", req.user._id);
//       console.log("req.user =", req.user);
//       return res.status(403).json({
//         message: "Please buy a plan",
//       });
//     }

//     next();
//   } catch (error) {
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// };

module.exports = {
  checkPlan,
};
