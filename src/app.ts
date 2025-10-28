import * as express from "express";
import * as cors from "cors";
import * as compression from "compression";
import * as cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./config/env";

import authRoutes from "./modules/auth/auth.routes";
import userRoutes from "./modules/users/users.routes";
import notificationRoutes from "./modules/notifications/notifications.routes";
import complaintRoutes from "./modules/complaints/complaints.routes";
import emergencyRoutes from "./modules/emergencies/emergencies.routes";
import feedbackRoutes from "./modules/feedback/feedback.routes";
import systemNotificationRoutes from "./modules/systemnotification/systemNotificationRoutes";

import { notFound, onError } from "./middlewares/error";

const app = express();

// ✅ Security middleware
app.use(helmet()); 
app.use(cors({ origin: true, credentials: true }));
app.use(compression());
app.use(express.json());
app.use(cookieParser());

// ✅ Rate limiter for all /api routes
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 1000,             // 100 requests per IP per minute
  message: "Too many requests, please try again later.",
});
app.use("/api", apiLimiter);

// ✅ Health check route
app.get("/health", (_req, res) => res.json({ ok: true }));

// ✅ API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/emergencies", emergencyRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/systemnotification", systemNotificationRoutes); // make sure this matches your route file

// ✅ Error handling middleware
app.use(notFound);
app.use(onError);

export default app;
