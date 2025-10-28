import { Router } from "express";
import {
  getNotifications,
  createNotification,
  markAsRead,
  markAllAsRead,
} from "./SystemNotificationController";
import { requireAuth, requireAdmin } from "../../middlewares/auth";

const router = Router();

// All routes require authentication
router.get("/", requireAuth, getNotifications);
router.post("/", requireAuth, requireAdmin, createNotification);
router.patch("/:id/read", requireAuth, markAsRead);
router.patch("/read-all", requireAuth, markAllAsRead);

export default router;
