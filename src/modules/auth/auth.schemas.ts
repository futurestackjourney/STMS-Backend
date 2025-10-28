import { z } from "zod";

export const registerSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  contactNumber: z.string().min(7),
  identityProof: z.string().min(3),
  address: z.string().min(3)
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});
