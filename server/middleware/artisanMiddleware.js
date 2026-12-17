
const requireApprovedArtisan = (req, res, next) => {

  // Check login
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Please login first."
    });
  }

  // Check artisan role
  if (req.user.role !== "artisan") {
    return res.status(403).json({
      success: false,
      message: "Only artisans can access this feature."
    });
  }

  // Check artisan approval
  if (req.user.artisanStatus !== "approved") {
    return res.status(403).json({
      success: false,
      message: "Your artisan account is not approved yet."
    });
  }

  next();
};

module.exports = { requireApprovedArtisan };
