const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
};

const requireVerifiedNGO = (req, res, next) => {
  if (req.user.role === "ngo" && req.user.verificationStatus !== "approved") {
    return res.status(403).json({ message: "NGO not verified yet" });
  }
  next();
};

module.exports = { allowRoles, requireVerifiedNGO };