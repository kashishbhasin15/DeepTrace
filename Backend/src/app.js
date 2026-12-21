// const express = require("express");
// const app = express();
// const cookieParser = require("cookie-parser");
// const authRoutes = require("./routes/auth.routes");
// const imageRoutes = require("./routes/image.routes");

// app.use((req, res, next) => {
//   res.set("Cache-Control", "no-store");
//   if (req.get("Sec-Fetch-Site") === "cross-site") return res.sendStatus(403);
//   next();
// });
// app.use(express.json());
// app.use(cookieParser());

// app.use("/api/auth", authRoutes);
// app.use("/api/images", imageRoutes);

// app.use(
//   express.static(require("path").resolve(__dirname, "../../Frontend/dist")),
// );
// app.use((error, req, res, next) =>
//   res
//     .status(400)
//     .json({
//       message:
//         error.code === "LIMIT_FILE_SIZE"
//           ? "Maximum upload size is 10 MB"
//           : "Invalid request",
//     }),
// );
// module.exports = app;






const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const imageRoutes = require("./routes/image.routes");

// Allowed frontend URLs
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://deeptrace-frontend-fkpz.onrender.com",
];

// CORS configuration
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Prevent untrusted cross-site requests
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");

  const origin = req.get("Origin");

  if (
    req.get("Sec-Fetch-Site") === "cross-site" &&
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    !allowedOrigins.includes(origin)
  ) {
    return res.status(403).json({
      message: "Forbidden request",
    });
  }

  next();
});

// Middleware
app.use(express.json());
app.use(cookieParser());

// Backend health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "DeepTrace Backend is running",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/images", imageRoutes);

// Error handling
app.use((error, req, res, next) => {
  console.error("Backend Error:", error.message);

  return res.status(error.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({
    message:
      error.code === "LIMIT_FILE_SIZE"
        ? "Maximum upload size is 10 MB"
        : "Invalid request",
  });
});

module.exports = app;
