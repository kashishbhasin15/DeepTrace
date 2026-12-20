require("dotenv").config();
if (
  !process.env.JWT_SECRET ||
  !process.env.MONGO_URI ||
  !process.env.ML_SERVICE_URL
)
  throw new Error("Configure Backend/.env first. See README.md");

const app = require("./src/app");
const connectDB = require("./src/db/db");

connectDB()
  .then(() => {
    app.listen(process.env.PORT || 3000, () => {
      console.log("API listening", process.env.PORT || 3000);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err);
  });
