const User = require("../models/User");

const jwt = require("jsonwebtoken");

const ROLES = require("../utils/enums/roles");

const sendMail = require("../utils/sendMail");
const {
  verificationOtpEmail,
  forgotPasswordOtpEmail,
} = require("../utils/emailTemplates");
const { shouldExposeOtpInResponse } = require("../utils/devOtp");

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

const sendVerificationOtpMail = async (user, otp) => {
  const mail = verificationOtpEmail(user.name, otp);
  await sendMail(user.email, mail.subject, mail.html, mail.text);
  console.log(`VERIFICATION OTP for ${user.email}: ${otp}`);
};

const normalizeOtp = (otp) => String(otp || "").trim();

const register = async (req, res) => {
  try {
    console.log("REGISTER API HIT");
    console.log(req.body);

    const { name, email: rawEmail, password } = req.body;
    const email = normalizeEmail(rawEmail);

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.isEmailVerified) {
        return res.status(400).json({
          success: false,
          message: "User already exists. Please log in.",
        });
      }

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      existingUser.verificationOtp = otp;
      existingUser.verificationOtpExpire = Date.now() + 10 * 60 * 1000;
      await existingUser.save();

      let emailSent = false;
      let emailErrorMessage = null;

      try {
        await sendVerificationOtpMail(existingUser, otp);
        emailSent = true;
      } catch (emailError) {
        emailErrorMessage = emailError.message || String(emailError);
        console.error("REGISTER RESEND MAIL FAILED =", emailError);
      }

      return res.status(200).json({
        success: true,
        emailVerified: false,
        emailSent,
        message: emailSent
          ? "Account exists but is not verified. A new OTP has been sent."
          : "Account exists but is not verified. Use Resend OTP on the verify page.",
        error: emailSent ? undefined : emailErrorMessage,
        ...(shouldExposeOtpInResponse(email) ? { devOtp: otp } : {}),
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const user = new User({
      name,
      email,
      password,
      role: ROLES.USER,
      department: null,
      isEmailVerified: false,
      verificationOtp: otp,
      verificationOtpExpire: Date.now() + 10 * 60 * 1000,
    });

    console.log("USER BEFORE SAVE");
    console.log(JSON.stringify(user, null, 2));

    await user.save();

    console.log("STEP 1 USER SAVED");

    let emailSent = false;
    let emailErrorMessage = null;

    try {
      console.log("STEP 3 MAIL START");

      await sendVerificationOtpMail(user, otp);

      emailSent = true;
      console.log("STEP 4 MAIL SUCCESS");
    } catch (emailError) {
      emailErrorMessage = emailError.message || String(emailError);
      console.error("STEP 5 MAIL FAILED =", emailError);
    }

    const exposeOtp = shouldExposeOtpInResponse(email);

    const responseMessage = emailSent
      ? "User registered successfully. Verification OTP sent."
      : exposeOtp
        ? "Account created. Your verification code is ready on the next page."
        : "User registered successfully, but verification email failed to send. Please request a new OTP or contact support.";

    res.status(201).json({
      success: true,
      emailVerified: false,
      emailSent,
      message: responseMessage,
      error: emailSent ? undefined : emailErrorMessage,
      ...(exposeOtp ? { devOtp: otp } : {}),
    });
  } catch (error) {
    console.error("REGISTER ERROR FULL =", error);
    console.log("REGISTER API HIT");
    console.log(req.body);
    res.status(500).json({
      success: false,
      message: error.message,
      stack: error.stack,
    });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const user = await User.findOne({
      emailVerifyToken: req.params.token,
    });

    if (!user) {
      return res.status(400).json({
        success: false,

        message: "Invalid token",
      });
    }

    user.isEmailVerified = true;

    user.emailVerifyToken = undefined;

    user.verificationOtp = undefined;

    user.verificationOtpExpire = undefined;

    await user.save();

    res.status(200).json({
      success: true,

      message: "Email verified successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const otp = normalizeOtp(req.body.otp);

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(404).json({
        success: false,

        message: "User not found",
      });
    }

    if (user.isEmailVerified) {
      return res.status(200).json({
        success: true,
        alreadyVerified: true,
        message: "Email already verified. You can log in now.",
      });
    }

    if (!user.verificationOtp || normalizeOtp(user.verificationOtp) !== otp) {
      return res.status(400).json({
        success: false,

        message: "Invalid or expired OTP. Click Resend OTP to get a fresh code.",
      });
    }

    if (user.verificationOtpExpire < Date.now()) {
      return res.status(400).json({
        success: false,

        message: "OTP expired",
      });
    }

    user.isEmailVerified = true;

    user.emailVerifyToken = undefined;

    user.verificationOtp = undefined;

    user.verificationOtpExpire = undefined;

    await user.save();

    res.status(200).json({
      success: true,

      message: "OTP verified successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const resendOtp = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(404).json({
        success: false,

        message: "User not found",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.verificationOtp = otp;

    user.verificationOtpExpire = Date.now() + 10 * 60 * 1000;

    await user.save();

    let emailSent = false;
    let emailErrorMessage = null;

    try {
      await sendVerificationOtpMail(user, otp);
      emailSent = true;
    } catch (emailError) {
      emailErrorMessage = emailError.message || String(emailError);
      console.error("RESEND OTP MAIL FAILED =", emailError);
    }

    const exposeOtp = shouldExposeOtpInResponse(email);

    res.status(emailSent || exposeOtp ? 200 : 500).json({
      success: emailSent || exposeOtp,
      message:
        emailSent || exposeOtp
          ? exposeOtp && !emailSent
            ? "OTP generated for your disposable inbox. Use the code on this page."
            : "OTP resent successfully"
          : "Failed to send OTP email. Please try again.",
      error: emailSent ? undefined : emailErrorMessage,
      ...(exposeOtp ? { devOtp: otp } : {}),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email,
    })
      .select("+password")
      .populate("department");

    if (!user) {
      return res.status(400).json({
        success: false,

        message: "Invalid credentials",
      });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,

        message: "Invalid credentials",
      });
    }

    if (!user.isEmailVerified) {
      return res.status(401).json({
        success: false,

        message: "Please verify your email",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },

      process.env.JWT_SECRET,

      {
        expiresIn: "7d",
      },
    );

    res.status(200).json({
      success: true,

      message: "Login successful",

      token,

      user: {
        _id: user._id,

        name: user.name,

        email: user.email,

        role: user.role,

        department: user.department,
      },

      planActive: user.department?.isPlanActive || false,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(404).json({
        success: false,

        message: "User not found",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.forgotPasswordOtp = otp;

    user.forgotPasswordOtpExpire = Date.now() + 10 * 60 * 1000;

    await user.save();

    const mail = forgotPasswordOtpEmail(user.name, otp);
    await sendMail(user.email, mail.subject, mail.html, mail.text);
    console.log(`PASSWORD RESET OTP for ${user.email}: ${otp}`);

    res.status(200).json({
      success: true,
      message: "Forgot password OTP sent",
      ...(shouldExposeOtpInResponse(email) ? { devOtp: otp } : {}),
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({
      email,
    }).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,

        message: "User not found",
      });
    }

    if (user.forgotPasswordOtp !== otp) {
      return res.status(400).json({
        success: false,

        message: "Invalid OTP",
      });
    }

    if (user.forgotPasswordOtpExpire < Date.now()) {
      return res.status(400).json({
        success: false,

        message: "OTP expired",
      });
    }

    user.password = newPassword;

    user.forgotPasswordOtp = undefined;

    user.forgotPasswordOtpExpire = undefined;

    await user.save();

    res.status(200).json({
      success: true,

      message: "Password reset successful",
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};

const healthcheck = async (req, res) => {
  res.json({
    status: "ok",

    message: "Server is healthy",
  });
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user && req.user._id;
    if (!userId) return res.status(401).json({ success: false, message: "Not authorized" });

    const { name, email, phone, profileImage } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (email && email !== user.email) {
      const exists = await User.findOne({ email });
      if (exists) return res.status(400).json({ success: false, message: "Email already in use" });
      user.email = email;
    }

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (profileImage !== undefined) user.profileImage = profileImage;

    await user.save();

    res.json({ success: true, message: "Profile updated", user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  register,

  login,

  verifyEmail,

  verifyOtp,

  resendOtp,

  forgotPassword,

  resetPassword,

  healthcheck,
  updateProfile,
};
