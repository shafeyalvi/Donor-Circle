const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
    },
    role: {
      type: String,
      enum: ["donor", "ngo", "admin"],
      default: "donor",
    },

    // NGO-only fields
    ngoName: {
      type: String,
    },
    registrationNumber: {
      type: String,
    },
    address: {
      type: String,
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: function () {
        return this.role === "ngo" ? "pending" : undefined;
      },
    },
    isBlocked: {
  type: Boolean,
  default: false,
},
documents: [
  {
    originalName: String,
    fileName: String,
  },
],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);