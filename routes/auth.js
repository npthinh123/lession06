const express = require("express");
const router = express.Router();
const User = require("../models/User");

// Register
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = new User({ username, password });
    await user.save();
    res.json({ message: "User registered successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

    // Save user in session
    req.session.userId = user._id;

    // Express-session will auto set cookie, but let's send
    res.cookie('sid', req.sessionID, {
      httpOnly: true,
      secure: false, // change to true if using HTTPS
      maxAge: 1000 * 60 * 60  
    });

    res.json({ message: "Logged in successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Logout
router.post("/logout", (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: "Logout failed" });
    
    // Clear cookies
    res.clearCookie("sid"); // clear session cookie
    res.clearCookie("connect.sid"); // clear default session cookie name
    res.json({ message: "Logged out successfully" });
  });
});

// Check session (protected route)
router.get("/profile", async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: "Not logged in" });
  const user = await User.findById(req.session.userId).select("-password");
  res.json(user);
});

module.exports = router;
