const mongoose = require("mongoose");
const STATUS =
require("../utils/enums/status");

const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
    },

    date: {
      type: Date,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    status:{

      type:String,
   
      enum:[
         STATUS.PENDING,
   
         STATUS.COMPLETED
      ],
   
      default:STATUS.PENDING
   }
  },
  { timestamps: true },
);

module.exports = mongoose.model("Todo", todoSchema);
