const serverless = require("serverless-http");
const app = require("../../backend/server");

const handle = serverless(app);

exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;

  event.path = event.path.replace(/^\/\.netlify\/functions\/api/, "");
  if (!event.path.startsWith("/api")) event.path = "/api" + event.path;

  try {
    await app.connectDB();
  } catch (err) {
    console.error("DB connection failed:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Database connection failed" }),
    };
  }

  return handle(event, context);
};
