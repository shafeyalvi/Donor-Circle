const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  updateProfile,
  changePassword,
  getProfile,
  verifyEmail,
  resendOtp,
} = require("../controllers/authController");
const protect = require("../middleware/auth");
const { allowRoles } = require("../middleware/role");
const upload = require("../middleware/upload");

// Upload errors ko friendly JSON message mein badalta hai
const handleUpload = (req, res, next) => {
  upload.array("documents", 5)(req, res, (err) => {
    if (err) {
      let message = err.message;
      if (err.code === "LIMIT_FILE_SIZE") message = "Each file must be smaller than 5 MB";
      if (err.code === "LIMIT_UNEXPECTED_FILE") message = "You can upload a maximum of 5 documents";
      return res.status(400).json({ message });
    }
    next();
  });
};

router.post("/register", handleUpload, registerUser);
router.post("/login", loginUser);
router.post("/verify-otp", verifyEmail);
router.post("/resend-otp", resendOtp);

// Test protected route
router.get("/me", protect, (req, res) => {
  res.json({ message: "You are authenticated!", user: req.user });
});

// Test admin-only route
router.get("/admin-only", protect, allowRoles("admin"), (req, res) => {
  res.json({ message: "Welcome Admin!" });
});

router.put("/profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);
router.get("/profile", protect, getProfile);

module.exports = router;
