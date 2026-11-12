const mongoose = require("mongoose");

const needSchema = new mongoose.Schema(
  {
    ngo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: ["Blood", "Financial", "Food", "Clothes", "Education", "Medical", "Items", "Other"],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    quantity: {
      type: String,
    },
    status: {
      type: String,
      enum: ["Active", "Completed"],
      default: "Active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Need", needSchema);