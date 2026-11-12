const Notification = require("../models/Notification");
const Response = require("../models/Response");
const Need = require("../models/Need");

// Donor responds to a need
exports.createResponse = async (req, res) => {
  try {
    const { needId, message } = req.body;

    const need = await Need.findById(needId);
    if (!need) {
      return res.status(404).json({ message: "Need not found" });
    }
// Notify NGO
await Notification.create({
  user: need.ngo,
  message: `A donor responded to your need: "${need.title}"`,
});
    const newResponse = new Response({
      need: needId,
      donor: req.user.id,
      ngo: need.ngo,
      message,
    });

    await newResponse.save();

    res.status(201).json({ message: "Response sent successfully", response: newResponse });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get responses for logged-in NGO
exports.getNGOResponses = async (req, res) => {
  try {
    const responses = await Response.find({ ngo: req.user.id })
      .populate("donor", "name email phone")
      .populate("need", "title category")
      .sort({ createdAt: -1 });

    res.status(200).json(responses);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get responses made by logged-in Donor
exports.getMyResponses = async (req, res) => {
  try {
    const responses = await Response.find({ donor: req.user.id })
      .populate("need", "title category")
      .populate("ngo", "ngoName name phone email")
      .sort({ createdAt: -1 });

    res.status(200).json(responses);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// NGO updates response status (Accept)
exports.updateResponseStatus = async (req, res) => {
  try {
    const response = await Response.findById(req.params.id);

    if (!response) {
      return res.status(404).json({ message: "Response not found" });
    }

    if (response.ngo.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    response.status = req.body.status || response.status;
    await response.save();
// Notify Donor
if (req.body.status === "Accepted") {
  await Notification.create({
    user: response.donor,
    message: `Your response was accepted by the NGO!`,
  });
}
    res.status(200).json({ message: "Response updated", response });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};