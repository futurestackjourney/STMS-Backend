import * as jwt from "jsonwebtoken";
import { env } from "../config/env";

export function signAccessToken(payload: object) {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: "15m" });
}

export function signRefreshToken(payload: object) {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: "7d" });
}

export function setAuthCookies(res: any, accessToken: string, refreshToken: string) {
  const common = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: false, // set true in production (HTTPS)
    domain: env.COOKIE_DOMAIN,
    path: "/"
  };
  res.cookie("access_token", accessToken, { ...common, maxAge: 15 * 60 * 1000 });
  res.cookie("refresh_token", refreshToken, { ...common, maxAge: 7 * 24 * 60 * 60 * 1000 });
}
