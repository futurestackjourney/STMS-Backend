import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/auth";
import { listFeedback, submitFeedback } from "./feedback.controller";

const r = Router();


r.post("/", requireAuth, submitFeedback);
r.get("/", requireAuth, requireAdmin, listFeedback);
export default r;
