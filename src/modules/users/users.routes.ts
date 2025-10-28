import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/auth";
import { approveUser, listPendingUsers, rejectUser } from "./users.controller";

const r = Router();
r.get("/pending", requireAuth, requireAdmin, listPendingUsers);
r.post("/:id/approve", requireAuth, requireAdmin, approveUser);
r.post("/:id/reject", requireAuth, requireAdmin, rejectUser);
export default r;
