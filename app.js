const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth");

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());

// Session setup
app.use(
  session({
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: "mongodb://127.0.0.1:27017/sessionAuth" }),
    cookie: {
      httpOnly: true,    // prevents client-side JS from reading cookie
      secure: false,     // set "true" if using HTTPS
      maxAge: 1000 * 60 * 60, // 1 hour
    },
  })
);

// DB connect
mongoose.connect("mongodb://127.0.0.1:27017/sessionAuth")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

// Routes
app.use("/auth", authRoutes);

// Start server
app.listen(3000, () => console.log("Server running on http://localhost:3000"));