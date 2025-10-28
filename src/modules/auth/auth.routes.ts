import { Router } from "express";
import { login, logout, refresh, register } from "./auth.controller";

const r = Router();
r.post("/register", register);   // public
r.post("/login", login);         // public
r.post("/refresh", refresh);     // cookie-based
r.post("/logout", logout);       // cookie-based
export default r;
