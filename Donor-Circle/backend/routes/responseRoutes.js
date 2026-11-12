const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const { allowRoles } = require("../middleware/role");
const {
  createResponse,
  getNGOResponses,
  getMyResponses,
  updateResponseStatus,
} = require("../controllers/responseController");

router.post("/", protect, allowRoles("donor"), createResponse);
router.get("/ngo", protect, allowRoles("ngo"), getNGOResponses);
router.get("/my-responses", protect, allowRoles("donor"), getMyResponses);
router.put("/:id", protect, allowRoles("ngo"), updateResponseStatus);

module.exports = router;