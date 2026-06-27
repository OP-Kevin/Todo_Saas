const dns = require("dns");
const path = require("path");

// Windows: system DNS often fails Node SRV lookups for mongodb+srv:// URIs
dns.setServers(["8.8.8.8", "1.1.1.1"]);
dns.setDefaultResultOrder("ipv4first");
const express = require("express");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const cors = require("cors");
const morgan = require("morgan");

const connectDB = require("./config/db");
const allroutes = require("./routes/allroutes/all.routes");

const app = express();

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((origin) => origin.trim())
  : [
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "https://todo-rolebase-backend.onrender.com",
    ];

console.log("ALLOWED_ORIGINS =", allowedOrigins);

const corsOptions = {
  origin: function (origin, callback) {
    console.log("REQUEST ORIGIN =", origin);

    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.log("BLOCKED ORIGIN =", origin);

    return callback(
      new Error(`CORS policy does not allow access from origin ${origin}`),
    );
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
    "Origin",
  ],
  credentials: true,
  optionsSuccessStatus: 200,
};
console.log("CORS METHODS =", corsOptions.methods);

app.use((req, res, next) => {
  console.log("METHOD:", req.method, "URL:", req.originalUrl);
  next();
});
app.use((req, res, next) => {
  console.log("METHOD:", req.method);
  console.log("URL:", req.originalUrl);
  console.log(
    "ACCESS-CONTROL-REQUEST-METHOD:",
    req.headers["access-control-request-method"],
  );
  console.log(
    "ACCESS-CONTROL-REQUEST-HEADERS:",
    req.headers["access-control-request-headers"],
  );
  next();
});
app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(morgan("dev"));

allroutes.routes(app);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.log("MongoDB failed to connect:", err.message);
    process.exit(1);
  });
// Trigger nodemon restart to reload .env configuration
