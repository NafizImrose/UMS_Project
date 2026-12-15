require("dotenv").config(); // প্রথমে .env load হবে

const bcrypt = require("bcrypt");
const db = require("../config/db"); // এরপর database connection তৈরি হবে

async function createAdmin() {
  try {
    // 1. .env থেকে Admin credentials নেওয়া
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    // 2. Password hash করা
    const hashedPassword = await bcrypt.hash(password, 12);

    // 3. আগে Admin account আছে কি না check
    const [existingUsers] = await db.execute(
      "SELECT user_id FROM user_accounts WHERE email = ?",
      [email],
    );

    if (existingUsers.length > 0) {
      console.log("Admin account already exists!");
      return;
    }

    // 4. Admin account database-এ insert
    await db.execute(
      `INSERT INTO user_accounts
      (email, password_hash, role)
      VALUES (?, ?, 'admin')`,
      [email, hashedPassword],
    );

    console.log("Admin account created successfully!");
  } catch (error) {
    console.error("Admin creation failed:", error);
  } finally {
    await db.end();
  }
}

createAdmin();
