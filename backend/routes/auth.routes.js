const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/auth.middleware");

const { authorizeRoles } = require("../middleware/role.middleware");

const auth = require("../controllers/auth.controller");

const ROLES = require("../utils/enums/roles");


router.post("/register", auth.register);

router.post("/login", auth.login);


router.post("/verify-otp", auth.verifyOtp);

router.post("/resend-otp", auth.resendOtp);


router.post("/forgot-password", auth.forgotPassword);

router.post("/reset-password", auth.resetPassword);

router.get("/verify-email/:token", auth.verifyEmail);


router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

const authController = require("../controllers/auth.controller");

router.put("/me", protect, authController.updateProfile);


router.get("/health", auth.healthcheck);

router.get(
  "/admin",
  protect,
  authorizeRoles(ROLES.ADMIN),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome Admin",
    });
  }
);

module.exports = router;