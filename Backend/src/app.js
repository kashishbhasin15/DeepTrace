const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth.routes");
const imageRoutes = require("./routes/image.routes");

app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (req.get("Sec-Fetch-Site") === "cross-site") return res.sendStatus(403);
  next();
});
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/images", imageRoutes);

app.use(
  express.static(require("path").resolve(__dirname, "../../Frontend/dist")),
);
app.use((error, req, res, next) =>
  res
    .status(400)
    .json({
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Maximum upload size is 10 MB"
          : "Invalid request",
    }),
);
module.exports = app;
