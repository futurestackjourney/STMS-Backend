import { io } from "../../server";
import { PrismaClient } from "@prisma/client";
import { Request, response, Response } from "express";
import * as argon2 from "argon2";
import { loginSchema, registerSchema } from "./auth.schemas";
import {
  signAccessToken,
  signRefreshToken,
  setAuthCookies,
} from "../../utils/tokens";

const prisma = new PrismaClient();

export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());

  const { email, password, ...rest } = parsed.data;

  // Check duplicate
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ message: "Email already in use" });

  // Hash password
  const passwordHash = await argon2.hash(password);

  // Save user as PENDING
  const user = await prisma.user.create({
    data: { email, passwordHash, ...rest },
  });

  // Save notification to DB
  const notification = await prisma.systemNotification.create({
    data: {
      type: "user_register",
      message: `New user registered: ${user.firstName} ${user.lastName}`,
      userId: null, // null for admin notifications
      link: "/admindashboard/adminuserapprove",
    },
  });

  // Emit realtime notification
  io.emit("new-notification", {
    id: notification.id,
    type: notification.type,
    message: notification.message,
    link: notification.link,
    createdAt: notification.createdAt,
  });

  // ✅ Send response to frontend
  return res.status(201).json({
    message: "Registration submitted for approval",
    userId: user.id,
  });
}

// export async function register(req: Request, res: Response) {
//   const parsed = registerSchema.safeParse(req.body);
//   if (!parsed.success) return res.status(400).json(parsed.error.flatten());

//   const { email, password, ...rest } = parsed.data;

//   //  Check duplicate
//   const exists = await prisma.user.findUnique({ where: { email } });
//   if (exists) return res.status(409).json({ message: "Email already in use" });

//   //  Hash password
//   const passwordHash = await argon2.hash(password);

//   //  Save user as PENDING
//   const user = await prisma.user.create({
//     data: { email, passwordHash, ...rest },
//   });

//   //  Emit realtime notification to admins
//   io.emit("new-notification", {
//     type: "user_register",
//     message: `New user registered: ${user.firstName} ${user.lastName}`,
//     userId: user.id,
//     createdAt: new Date(),
//   });
  

//   // stays PENDING until admin approves
//   return res.json({
//     message: "Registration submitted for approval",
//     id: user.id,
//   });
// }


// export async function register(req: Request, res: Response) {
//   const parsed = registerSchema.safeParse(req.body);
//   if (!parsed.success) return res.status(400).json(parsed.error.flatten());

//   const { email, password, ...rest } = parsed.data;

//   //  Check duplicate
//   const exists = await prisma.user.findUnique({ where: { email } });
//   if (exists) return res.status(409).json({ message: "Email already in use" });

//   //  Hash password
//   const passwordHash = await argon2.hash(password);

//   //  Save user as PENDING
//   const user = await prisma.user.create({
//     data: { email, passwordHash, ...rest },
//   });

//   // stays PENDING until admin approves
//   return res.json({
//     message: "Registration submitted for approval",
//     id: user.id,
//   });
// }



export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(404).json({ message: "User not found" });

  //  Only approved users can login
  if (user.status !== "APPROVED")
    return res.status(403).json({ message: "Account not approved" });

  //  Verify password
  const ok = await argon2.verify(user.passwordHash, password);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  //  Create tokens
  const access = signAccessToken({ id: user.id, role: user.role });
  const refresh = signRefreshToken({ id: user.id, role: user.role });

  await prisma.refreshToken.create({
    data: { token: refresh, userId: user.id },
  });

  // lk Set cookies and send user info
  setAuthCookies(res, access, refresh);
  res.json({
    message: "Logged in",
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      publicUserId16: user.publicUserId16,
    },
  });
}


export async function refresh(req: Request, res: Response) {
  const rt = req.cookies?.refresh_token;
  if (!rt) return res.status(401).json({ message: "No refresh token" });

  const record = await prisma.refreshToken.findUnique({ where: { token: rt } });
  if (!record || record.revokedAt)
    return res.status(401).json({ message: "Refresh token invalid" });

  const jwt = await import("jsonwebtoken");
  try {
    const payload = jwt.verify(rt, process.env.JWT_REFRESH_SECRET!) as any;
    const access = signAccessToken({ id: payload.id, role: payload.role });
    setAuthCookies(res, access, rt);
    res.json({ message: "Refreshed" });
  } catch {
    res.status(401).json({ message: "Refresh token expired/invalid" });
  }
}

export async function logout(req: Request, res: Response) {
  const rt = req.cookies?.refresh_token;
  if (rt) {
    await prisma.refreshToken
      .update({ where: { token: rt }, data: { revokedAt: new Date() } })
      .catch(() => {});
  }
  res.clearCookie("access_token");
  res.clearCookie("refresh_token");
  res.json({ message: "Logged out" });
}
