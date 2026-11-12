process.env.VERCEL = "1";

const serverless = require("serverless-http");
const mongoose = require("mongoose");
const app = require("../../backend/server");

const serverlessHandler = serverless(app);

exports.handler = async (event, context) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(process.env.MONGO_URI);
    }

    return await serverlessHandler(event, context);
  } catch (error) {
    console.error("Netlify API Error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Server connection failed" })
    };
  }
};
