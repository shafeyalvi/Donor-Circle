const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const fs = require("fs");
const User = require("./models/User");

dotenv.config();

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const needRoutes = require("./routes/needRoutes");
const responseRoutes = require("./routes/responseRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  try {
    const type = req.headers["content-type"] || "";
    if (type.includes("application/json")) {
      if (Buffer.isBuffer(req.body)) {
        req.body = JSON.parse(req.body.toString("utf8"));
      } else if (typeof req.body === "string") {
        req.body = JSON.parse(req.body);
      }
    }
  } catch (e) {
    req.body = {};
  }
  next();
});
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => {
  res.send("Donor Circle API is running...");
});
app.get("/api/stats", async (req, res) => {
  try {
    const [ngos, donors] = await Promise.all([
      User.countDocuments({ role: "ngo", verificationStatus: "approved", isBlocked: { $ne: true } }),
      User.countDocuments({ role: "donor", isVerified: { $ne: false }, isBlocked: { $ne: true } }),
    ]);
    res.json({ ngos, donors });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/needs", needRoutes);
app.use("/api/responses", responseRoutes);
app.use("/api/notifications", notificationRoutes);

const distPath = path.join(__dirname, "..", "frontend", "dist");

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}

if (!process.env.VERCEL && !process.env.NETLIFY && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log("MongoDB Error:", err));

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

const connectDB = async () => {
  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(process.env.MONGO_URI);
  }
};
app.connectDB = connectDB; module.exports = app;
