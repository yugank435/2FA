const express = require("express");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const User = require("../schema/user");
const Otp = require("../schema/otp");
const { loginSchema } = require("../schema/zod");
const { hashLookup, comparePassword,encrypt,decrypt } = require("../utils/encrypt");
const {sendOtpMail} = require("../utils/mail")
const router = express.Router();
const {mongoose} = require("mongoose")

// post login create session
router.post("/login", async (req, res) => {
  
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json(parsed.error.flatten());
    }

    let { email, password } = parsed.data;

    // 🔐 normalize EXACTLY same way
    email = email.trim().toLowerCase();

    const emailHash = hashLookup(email);

    const user = await User.findOne({ emailHash });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const valid = await comparePassword(password, user.password);
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    return res.json({ message: "Login successful" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Login failed" });
  }
});


// post logout delete session
router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("sid");
    res.json({ message: "Logged out successfully" });
  });
});

// post verify otp
router.post("/verify-otp", async (req, res) => {

  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP required" });
    }

    const emailHash = hashLookup(email);
    const record = await Otp.findOne({ emailHash });

    if (!record) {
      return res.status(400).json({ message: "OTP expired or invalid" });
    }
    
    if (record.attempts >= 5) {
      await Otp.deleteOne({ emailHash });
      return res.status(403).json({ message: "Too many attempts" });
    }

    const isValid = await bcrypt.compare(otp, record.otpHash);

    if (!isValid) {
      record.attempts += 1;
      await record.save();
      console.log('Invalid otp')
      return res.status(400).json({ message: "Incorrect OTP" });
    }

    const user = await User.findOne({ emailHash });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    
    //create session
    req.session.user = {
      id: user._id,
    };

    await Otp.deleteOne({ emailHash });
    res.json({ message: "OTP verified successfully" });

  } catch (err) {
    res.status(500).json({ message: "OTP verification failed" });
  }
});

// post request otp (generate + send)
router.post("/request-otp", async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const emailHash = hashLookup(email);

    // ensure user exists
    const user = await User.findOne({ emailHash });
  
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    // generate 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // remove old OTP (one active OTP per user)
    await Otp.deleteOne({ emailHash });

    try{
      await Otp.create({
        email: encrypt(email),
        emailHash,
        otpHash: await bcrypt.hash(otp, 10)
      });}catch (err) {
      console.error("REQUEST OTP ERROR:", err);
    }

    // send email (mail.js)
    try{
    await sendOtpMail(email, otp);
    }
    catch (err) {
      console.error("REQUEST OTP ERROR:", err);
    }

    res.json({ message: "OTP sent successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to send OTP" });
  }
});


module.exports = router;
