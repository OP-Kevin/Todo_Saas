const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    admins: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    users: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    isPlanActive: {
      type: Boolean,
      default: false,
    },
    planType:{
      type:String
   },
    planExpireDate: {
      type: Date,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Department", departmentSchema);
