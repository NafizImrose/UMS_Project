const crypto = require("crypto");
const db = require("../config/db");

async function requireAuth(req, res, next) {
  try {
    // Step 1: Browser-এর Cookie থেকে session token নেওয়া
    const sessionToken = req.cookies.session_token;

    // Cookie না থাকলে User Login করা নেই
    if (!sessionToken) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login.",
      });
    }

    // Step 2: Cookie-এর token SHA-256 দিয়ে hash করা
    const tokenHash = crypto
      .createHash("sha256")
      .update(sessionToken)
      .digest("hex");

    // Step 3: Database-এ valid session খোঁজা
    const [users] = await db.execute(
      `SELECT
        ua.user_id,
        ua.email,
        ua.role,
        ua.student_id,
        ua.instructor_id
      FROM sessions s
      JOIN user_accounts ua ON ua.user_id = s.user_id
      WHERE s.token_hash = ?
        AND s.expires_at > NOW()
        AND ua.is_active = TRUE
      LIMIT 1`,
      [tokenHash],
    );

    // Step 4: Valid session না পেলে Access deny
    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session. Please login again.",
      });
    }

    // Step 5: Verified User-এর তথ্য Request-এর সাথে যুক্ত করা
    req.user = users[0];

    // Step 6: পরবর্তী middleware অথবা route-এ যাওয়া
    next();
  } catch (error) {
    console.error("Authentication Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Authentication failed.",
    });
  }
}

module.exports = requireAuth;
