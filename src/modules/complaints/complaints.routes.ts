import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/auth";
import { listAllComplaints, listUserComplaints, submitComplaint, updateComplaintStatus } from "./complaints.controller";

const r = Router();
r.post("/", requireAuth, submitComplaint);
r.get("/me", requireAuth, listUserComplaints);

r.get("/", requireAuth, requireAdmin, listAllComplaints);
r.post("/:id/status", requireAuth, requireAdmin, updateComplaintStatus);

export default r;
