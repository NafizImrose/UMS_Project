function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    try {
      // Check whether the user has an allowed role
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: "Access denied. You do not have permission.",
        });
      }

      // User has permission
      next();
    } catch (error) {
      console.error("Authorization Error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Authorization failed.",
      });
    }
  };
}

module.exports = authorizeRoles;
