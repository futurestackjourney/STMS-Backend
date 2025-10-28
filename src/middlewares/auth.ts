// src/middleware/auth.ts
// import { Request, Response, NextFunction } from "express";
// import jwt, { JwtPayload } from "jsonwebtoken";

// interface UserPayload extends JwtPayload {
//   id: string;
//   role: "user" | "admin";
// }

// export interface AuthRequest extends Request {
//   user?: UserPayload;
// }

// const JWT_SECRET = process.env.JWT_SECRET as string;

// // ✅ Require user to be logged in
// export const requireAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
//   const authHeader = req.headers["authorization"];
//   const token = authHeader?.split(" ")[1]; // Expect "Bearer <token>"

//   if (!token) {
//     return res.status(401).json({ message: "Access denied. No token provided." });
//   }

//   try {
//     const decoded = jwt.verify(token, JWT_SECRET) as UserPayload;
//     req.user = decoded; // Attach decoded user to request
//     next();
//   } catch (err) {
//     return res.status(403).json({ message: "Invalid or expired token." });
//   }
// };

// // ✅ Require user to be admin
// export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
//   if (!req.user) {
//     return res.status(401).json({ message: "Unauthorized. No user found." });
//   }
//   if (req.user.role !== "admin") {
//     return res.status(403).json({ message: "Forbidden. Admins only." });
//   }
//   next();
// };





import { NextFunction, Request, Response } from "express";
import * as jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface JwtUser {
  id: string;
  role: "USER" | "ADMIN";
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.access_token;
  if (!token) return res.status(401).json({ message: "Unauthenticated" });

  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtUser;
    (req as any).user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user as JwtUser | undefined;
  if (!user || user.role !== "ADMIN") return res.status(403).json({ message: "Forbidden" });
  next();
}
