const express = require("express");
const User = require("../schema/user");
const { registerSchema, updateSchema } = require("../schema/zod");
const { encrypt, hashPassword, hashLookup, decrypt } = require("../utils/encrypt");

const router = express.Router();

// Post register 
/**
router.post("/register", async (req, res) => {
  
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json(parsed.error.flatten());
    }

    const { name, email, password, phone} = parsed.data;
    const emailHash = hashLookup(email);

    const exists = await User.findOne({ emailHash });
    if (exists) {
      return res.status(409).json({ message: "User already exists" });
    }

    await User.create({
      name: encrypt(name),
      email: encrypt(email),
      emailHash,
      password: await hashPassword(password),
      phone: encrypt(phone)
    });

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Registration failed" });
  }
});
 */

router.post("/register", async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json(parsed.error.flatten());
    }

    let { name, email, password, phone } = parsed.data;

    // 🔐 normalize ONCE
    email = email.trim().toLowerCase();

    const emailHash = hashLookup(email);

    const exists = await User.findOne({ emailHash });
    if (exists) {
      return res.status(409).json({ message: "User already exists" });
    }

    await User.create({
      name: encrypt(name),
      email: encrypt(email),          // encrypted normalized email
      emailHash,                      // deterministic hash
      password: await hashPassword(password),
      phone: encrypt(phone),
    });

    return res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Registration failed" });
  }
});


// Get user info (Session Auth)
router.get("/info", async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const user = await User.findById(req.session.user.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json({
    name: decrypt(user.name),
    email: decrypt(user.email),
    phone: decrypt(user.phone)
  });
});


// put Update user(session)
router.put("/update", async (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json(parsed.error.flatten());
  }

  const updates = {};
  if (parsed.data.name) updates.name = encrypt(parsed.data.name);
  if (parsed.data.phone) updates.phone = encrypt(parsed.data.phone);

  await User.findByIdAndUpdate(req.session.user.id, updates);

  res.json({ message: "Profile updated successfully" });
});

module.exports = router;
