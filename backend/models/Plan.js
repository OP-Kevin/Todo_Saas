const mongoose = require("mongoose");

const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      required: true,
    },

    duration: {
      type: String,
      required: false,
    },
    durationDays: {
      type: Number,
      required: false,
      min: 1,
    },
    maxUsers: {
      type: Number,
      required: true,
      min: 1,
    },

    features: [String],

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Plan", planSchema);
