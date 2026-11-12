const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const { allowRoles, requireVerifiedNGO } = require("../middleware/role");
const {
  createNeed,
  getAllNeeds,
  getMyNeeds,
  updateNeedStatus,
  deleteNeed,
  getAllNeedsAdmin,
} = require("../controllers/needController");

router.post("/", protect, allowRoles("ngo"), requireVerifiedNGO, createNeed);
router.get("/", protect, allowRoles("donor"), getAllNeeds);
router.get("/my-needs", protect, allowRoles("ngo"), getMyNeeds);
router.get("/all-admin", protect, allowRoles("admin"), getAllNeedsAdmin);
router.put("/:id", protect, allowRoles("ngo"), updateNeedStatus);
router.delete("/:id", protect, allowRoles("admin"), deleteNeed);

module.exports = router;