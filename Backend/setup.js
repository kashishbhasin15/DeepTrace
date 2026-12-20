const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const target = path.join(__dirname, ".env");
if (fs.existsSync(target)) {
  console.log(
    "Existing .env kept. Check MONGO_URI, JWT_SECRET and ML_SERVICE_URL.",
  );
} else {
  const contents = fs.readFileSync(
    path.join(__dirname, ".env.example"),
    "utf8",
  );
  fs.writeFileSync(
    target,
    contents.replace(
      "JWT_SECRET=",
      "JWT_SECRET=" + crypto.randomBytes(48).toString("hex"),
    ),
    { flag: "wx", mode: 0o600 },
  );
  console.log(
    "Created .env for local MongoDB and Flask. Edit MONGO_URI if using Atlas.",
  );
}
