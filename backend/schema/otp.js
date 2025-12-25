const mongoose = require("mongoose");

const OtpSchema = new mongoose.Schema({
  email: { type: Object, required: true },                 // encrypted email
  emailHash: { type: String, required: true, unique: true, index: true },
  otpHash: { type: String, required: true },               // bcrypt hash
  attempts: { type: Number, default: 0 },
  expiresAt: { type: Date, default: () => Date.now() + 5 * 60 * 1000 }
});

// auto-delete expired OTPs
OtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("Otp", OtpSchema);

