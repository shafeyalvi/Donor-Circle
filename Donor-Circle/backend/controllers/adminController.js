const User = require("../models/User");

// Get all pending NGO requests
exports.getPendingNGOs = async (req, res) => {
  try {
    const pendingNGOs = await User.find({
      role: "ngo",
      verificationStatus: "pending",
    }).select("-password");

    res.status(200).json(pendingNGOs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Approve NGO
exports.approveNGO = async (req, res) => {
  try {
    const ngo = await User.findById(req.params.id);

    if (!ngo || ngo.role !== "ngo") {
      return res.status(404).json({ message: "NGO not found" });
    }

    ngo.verificationStatus = "approved";
    await ngo.save();

    res.status(200).json({ message: "NGO approved successfully", ngo });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Reject NGO
exports.rejectNGO = async (req, res) => {
  try {
    const ngo = await User.findById(req.params.id);

    if (!ngo || ngo.role !== "ngo") {
      return res.status(404).json({ message: "NGO not found" });
    }

    ngo.verificationStatus = "rejected";
    await ngo.save();

    res.status(200).json({ message: "NGO rejected", ngo });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all users (donors)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "donor" }).select("-password");
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all verified NGOs
exports.getAllNGOs = async (req, res) => {
  try {
    const ngos = await User.find({
      role: "ngo",
      verificationStatus: "approved",
    }).select("-password");
    res.status(200).json(ngos);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
// Block/Unblock a donor
exports.toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.status(200).json({ message: `User ${user.isBlocked ? "blocked" : "unblocked"}`, user });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Suspend/Unsuspend an NGO
exports.toggleSuspendNGO = async (req, res) => {
  try {
    const ngo = await User.findById(req.params.id);
    if (!ngo || ngo.role !== "ngo") return res.status(404).json({ message: "NGO not found" });

    ngo.isBlocked = !ngo.isBlocked;
    await ngo.save();

    res.status(200).json({ message: `NGO ${ngo.isBlocked ? "suspended" : "unsuspended"}`, ngo });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};