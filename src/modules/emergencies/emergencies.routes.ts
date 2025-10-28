import { Router } from "express";
import { requireAdmin, requireAuth } from "../../middlewares/auth";
import { listEmergencies, requestEmergency, updateEmergencyStatus,listUserEmergencies } from "./emergencies.controller";

const r = Router();
r.post("/", requireAuth, requestEmergency);
//  for users
r.get("/me", requireAuth, listUserEmergencies);

// for admin
r.get("/", requireAuth, requireAdmin, listEmergencies);
r.post("/:id/status", requireAuth, requireAdmin, updateEmergencyStatus);

export default r;
