const app = require("../backend/server");
const mongoose = require("mongoose");

module.exports = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGO_URI);
    }

    return app(req, res);
  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({
      message: "Database connection failed"
    });
  }
};
