import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/auth";
import { createNotification, deleteNotification, listNotifications } from "./notifications.controller";

const r = Router();
// Users & Admin can list
r.get("/", requireAuth, listNotifications);

// Only Admin can create/delete
r.post("/", requireAuth, requireAdmin, createNotification);
r.delete("/:id", requireAuth, requireAdmin, deleteNotification);

export default r;
