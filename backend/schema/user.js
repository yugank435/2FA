const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: Object,           // encrypted
  email: Object,          // encrypted
  emailHash: { type: String, unique: true, index: true },
  password: String,       // hashed
  phone: Object,          // encrypted
});


module.exports = mongoose.model("User", UserSchema);