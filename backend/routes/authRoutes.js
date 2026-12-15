const express = require("express");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

const requireAuth = require("../middleware/requireAuth");
const authorizeRoles = require("../middleware/authorizeRoles");
const db = require("../config/db");

const router = express.Router();

// ==========================================
// Create Student/Teacher login account
// ==========================================

async function createAcademicAccount(req, res, role) {
  // Determine which academic table and ID to use
  const idField = role === "student" ? "student_id" : "instructor_id";
  const table = role === "student" ? "students" : "instructors";

  const academicId = Number(req.body[idField]);
  const password = req.body.password;

  // Validate input
  if (
    !Number.isInteger(academicId) ||
    academicId <= 0 ||
    typeof password !== "string" ||
    !password.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: `${idField} and password are required.`,
    });
  }

  // Password must contain at least 8 non-whitespace characters
  if (password.trim().length < 8) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 8 characters long.",
    });
  }

  let connection;
  let transactionStarted = false;

  try {
    // Get a dedicated database connection
    connection = await db.getConnection();

    // Start transaction
    await connection.beginTransaction();
    transactionStarted = true;

    // Find Student/Teacher in academic table
    const [records] = await connection.execute(
      `SELECT ${idField}, email, status
       FROM ${table}
       WHERE ${idField} = ?
       LIMIT 1`,
      [academicId],
    );

    // Check whether academic record exists
    if (records.length === 0) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(404).json({
        success: false,
        message: `${role} record not found.`,
      });
    }

    const academicRecord = records[0];

    // Check whether email exists
    if (!academicRecord.email) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(400).json({
        success: false,
        message: `${role} email is missing in the academic record.`,
      });
    }

    // Only active academic records can receive accounts
    if (
      academicRecord.status &&
      academicRecord.status.toLowerCase() !== "active"
    ) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(403).json({
        success: false,
        message: `Cannot create an account for an inactive ${role}.`,
      });
    }

    // Normalize email
    const email = academicRecord.email.trim().toLowerCase();

    // Check for duplicate email or academic ID
    const [existingAccounts] = await connection.execute(
      `SELECT user_id
       FROM user_accounts
       WHERE email = ? OR ${idField} = ?
       LIMIT 1`,
      [email, academicId],
    );

    if (existingAccounts.length > 0) {
      await connection.rollback();
      transactionStarted = false;

      return res.status(409).json({
        success: false,
        message: "An account already exists for this email or academic ID.",
      });
    }

    // Hash password using bcrypt
    const passwordHash = await bcrypt.hash(password, 12);

    // Link account with the correct academic record
    const studentId = role === "student" ? academicId : null;
    const instructorId = role === "teacher" ? academicId : null;

    // Insert new account into user_accounts
    const [result] = await connection.execute(
      `INSERT INTO user_accounts
       (email, password_hash, student_id, instructor_id, role)
       VALUES (?, ?, ?, ?, ?)`,
      [email, passwordHash, studentId, instructorId, role],
    );

    // Save transaction permanently
    await connection.commit();
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: `${role} account created successfully.`,
      account: {
        user_id: result.insertId,
        email,
        role,
        student_id: studentId,
        instructor_id: instructorId,
      },
    });
  } catch (error) {
    // Rollback if transaction is still active
    if (connection && transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Rollback Error:", rollbackError.message);
      }
    }

    // Handle duplicate database entries
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "An account with this email or academic ID already exists.",
      });
    }

    console.error("Account Creation Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create academic account.",
    });
  } finally {
    // Always release database connection
    if (connection) {
      connection.release();
    }
  }
}

// ==========================================
// POST /api/auth/login
// ==========================================

router.post("/login", async (req, res) => {
  try {
    // 1. Get email and password
    const { email, password } = req.body;

    // 2. Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // 3. Find user by email
    const [users] = await db.execute(
      `SELECT user_id, email, password_hash, role,
              student_id, instructor_id, is_active
       FROM user_accounts
       WHERE email = ?`,
      [email],
    );

    // 4. Check if user exists
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = users[0];

    // 5. Check account status
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    // 6. Verify password
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password_hash,
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // 7. Generate random session token
    const sessionToken = crypto.randomBytes(32).toString("hex");

    // 8. Hash session token using SHA-256
    const tokenHash = crypto
      .createHash("sha256")
      .update(sessionToken)
      .digest("hex");

    // 9. Session expiry: 7 days
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // 10. Save session in database
    await db.execute(
      `INSERT INTO sessions (user_id, token_hash, expires_at)
       VALUES (?, ?, ?)`,
      [user.user_id, tokenHash, expiresAt],
    );

    // 11. Send HttpOnly cookie
    res.cookie("session_token", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    // 12. Return successful response
    res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        user_id: user.user_id,
        email: user.email,
        role: user.role,
        student_id: user.student_id,
        instructor_id: user.instructor_id,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

// ==========================================
// GET /api/auth/me
// Get logged-in user information
// ==========================================

router.get("/me", requireAuth, (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

// ==========================================
// POST /api/auth/logout
// ==========================================

router.post("/logout", requireAuth, async (req, res) => {
  try {
    // 1. Get session token from cookie
    const sessionToken = req.cookies.session_token;

    // 2. Hash session token
    const tokenHash = crypto
      .createHash("sha256")
      .update(sessionToken)
      .digest("hex");

    // 3. Delete current session from database
    await db.execute("DELETE FROM sessions WHERE token_hash = ?", [tokenHash]);

    // 4. Clear browser cookie
    res.clearCookie("session_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    // 5. Return logout response
    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
});

// ==========================================
// Admin-only test route
// ==========================================

router.get("/admin-test", requireAuth, authorizeRoles("admin"), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome Admin! You have access.",
  });
});

// ==========================================
// Admin-only: Create Student account
// ==========================================

router.post(
  "/create-student-account",
  requireAuth,
  authorizeRoles("admin"),
  (req, res) => createAcademicAccount(req, res, "student"),
);

// ==========================================
// Admin-only: Create Teacher account
// ==========================================

router.post(
  "/create-teacher-account",
  requireAuth,
  authorizeRoles("admin"),
  (req, res) => createAcademicAccount(req, res, "teacher"),
);

module.exports = router;
