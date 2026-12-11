const Need = require("../models/Need");

// Create a new need (NGO only)
exports.createNeed = async (req, res) => {
  try {
    const { title, category, description, quantity } = req.body;

    if (!title || !category || !description) {
      return res.status(400).json({ message: "Title, category and description are required" });
    }

    const newNeed = new Need({
      ngo: req.user.id,
      title,
      category,
      description,
      quantity,
    });

    await newNeed.save();

    res.status(201).json({ message: "Need posted successfully", need: newNeed });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all active needs (for Donors to browse)
exports.getAllNeeds = async (req, res) => {
  try {
    const needs = await Need.find({
      $or: [
        { status: /^active$/i },
        { status: { $exists: false } },
        { status: null },
        { status: "" }
      ]
    })
      .populate("ngo", "ngoName name")
      .sort({ createdAt: -1 });

    res.status(200).json(needs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get needs posted by the logged-in NGO
exports.getMyNeeds = async (req, res) => {
  try {
    const needs = await Need.find({ ngo: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(needs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Mark a need as completed (NGO only, must own the need)
exports.updateNeedStatus = async (req, res) => {
  try {
    const need = await Need.findById(req.params.id);

    if (!need) {
      return res.status(404).json({ message: "Need not found" });
    }

    if (need.ngo.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to update this need" });
    }

    need.status = req.body.status || need.status;
    await need.save();

    res.status(200).json({ message: "Need updated", need });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Delete a need (Admin only)
exports.deleteNeed = async (req, res) => {
  try {
    const need = await Need.findByIdAndDelete(req.params.id);
    if (!need) {
      return res.status(404).json({ message: "Need not found" });
    }
    res.status(200).json({ message: "Need removed" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all needs (Admin only - all statuses)
exports.getAllNeedsAdmin = async (req, res) => {
  try {
    const needs = await Need.find()
      .populate("ngo", "ngoName name")
      .sort({ createdAt: -1 });
    res.status(200).json(needs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
