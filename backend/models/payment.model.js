const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    transactionId: { type: String, required: true, unique: true, index: true },
    razorpayOrderId: { type: String, required: false, index: true },
    razorpayPaymentId: { type: String, required: false, index: true },
    razorpaySignature: { type: String, required: false },

    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    userName: { type: String },

    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department", index: true },
    departmentName: { type: String },

    planId: { type: mongoose.Schema.Types.ObjectId, ref: "Plan" },
    planName: { type: String },

    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },

    status: {
      type: String,
      enum: ["PENDING", "SUCCESS", "FAILED"],
      default: "PENDING",
      index: true,
    },

    paymentMethod: { type: String },

    paidAt: { type: Date },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Payment", paymentSchema);
