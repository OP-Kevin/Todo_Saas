const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const ROLES = require("../utils/enums/roles");

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,

      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email",
      ],
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },

    role:{
      type:Number,
   
      enum:[
         ROLES.USER,
         ROLES.ADMIN,
         ROLES.SUPER_ADMIN
      ],
   
      default:ROLES.USER
   },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    emailVerifyToken: String,

    emailVerifyExpire: Date,
    
    verificationOtp: String,

    verificationOtpExpire: Date,

    forgotPasswordOtp: String,

    forgotPasswordOtpExpire: Date,
    phone: {
      type: String,
      required: false,
    },

    profileImage: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true,
  },
);

UserSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", UserSchema);
