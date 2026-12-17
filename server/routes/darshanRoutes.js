import express from "express";
import { registerUser, loginUser, getUsersByRole } from "../controllers/userController.js";
import {
  getTemples,
  createTemple,
  updateTemple,
  getSlots,
  createSlot,
  createBooking,
  getMyBookings,
  cancelBooking,
  getOrganizerStats,
  getAdminDashboard
} from "../controllers/darshanController.js";
import { protect, allowRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Auth & Users
router.post("/auth/register", registerUser);
router.post("/auth/login", loginUser);
router.get("/users", protect, allowRoles("admin"), getUsersByRole);

// Temples & Darshan Slots
router.get("/temples", getTemples);
router.post("/temples", protect, allowRoles("organizer", "admin"), createTemple);
router.put("/temples/:id", protect, allowRoles("organizer", "admin"), updateTemple);

router.get("/slots", getSlots);
router.post("/slots", protect, allowRoles("organizer", "admin"), createSlot);

// Bookings
router.post("/bookings", protect, createBooking);
router.get("/bookings/my", protect, getMyBookings);
router.patch("/bookings/:id/cancel", protect, cancelBooking);

// Organizer & Admin Dashboards
router.get("/organizer/stats", protect, allowRoles("organizer", "admin"), getOrganizerStats);
router.get("/admin/dashboard", protect, allowRoles("admin"), getAdminDashboard);

export default router;
