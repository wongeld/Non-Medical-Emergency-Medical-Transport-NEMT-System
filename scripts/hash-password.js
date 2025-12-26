// Utility script to generate hashed passwords for testing
// Run with: node scripts/hash-password.js <password>

const bcrypt = require("bcryptjs");

async function hashPassword(password) {
  const hash = await bcrypt.hash(password, 12);
  console.log(`Password: ${password}`);
  console.log(`Hashed: ${hash}`);
  return hash;
}

const password = process.argv[2];
if (!password) {
  console.log("Usage: node scripts/hash-password.js <password>");
  process.exit(1);
}

hashPassword(password);
