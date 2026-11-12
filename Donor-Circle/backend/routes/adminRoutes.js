const express = require("express");
const router = express.Router();
const protect = require("../middleware/auth");
const { allowRoles } = require("../middleware/role");
const {
  getPendingNGOs,
  approveNGO,
  rejectNGO,
  getAllUsers,
  getAllNGOs,
  toggleBlockUser,
  toggleSuspendNGO,
} = require("../controllers/adminController");

// All routes below require: logged in + admin role
router.get("/ngo-requests", protect, allowRoles("admin"), getPendingNGOs);
router.put("/ngo-requests/:id/approve", protect, allowRoles("admin"), approveNGO);
router.put("/ngo-requests/:id/reject", protect, allowRoles("admin"), rejectNGO);
router.get("/users", protect, allowRoles("admin"), getAllUsers);
router.get("/ngos", protect, allowRoles("admin"), getAllNGOs);
router.put("/users/:id/toggle-block", protect, allowRoles("admin"), toggleBlockUser);
router.put("/ngos/:id/toggle-suspend", protect, allowRoles("admin"), toggleSuspendNGO);

module.exports = router;