const crypto = require("crypto");
const bcrypt = require("bcrypt");

const ALGORITHM = "aes-256-gcm";


const ENCRYPTION_KEY = Buffer.from(process.env.ENCRYPTION_KEY, "hex");

if (ENCRYPTION_KEY.length !== 32) {
  throw new Error("ENCRYPTION_KEY must be 32 bytes (64 hex characters)");
}


function encrypt(text) {
  const iv = crypto.randomBytes(12); 
  const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);

  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");

  return {
    iv: iv.toString("hex"),
    content: encrypted,
    tag: cipher.getAuthTag().toString("hex")
  };
}


function decrypt(encryptedData) {
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    ENCRYPTION_KEY,
    Buffer.from(encryptedData.iv, "hex")
  );

  decipher.setAuthTag(Buffer.from(encryptedData.tag, "hex"));

  let decrypted = decipher.update(encryptedData.content, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}


async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}


async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function hashLookup(email) {
  return crypto
    .createHash("sha256")
    .update(normalizeEmail(email))
    .digest("hex");
}

module.exports = {
  encrypt,
  decrypt,
  hashPassword,
  comparePassword,
  hashLookup,
  normalizeEmail
};
