import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";
import { generate16DigitId } from "../../utils/id";

const prisma = new PrismaClient();

export async function listPendingUsers(_req: Request, res: Response) {
  const users = await prisma.user.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "desc" } });
  res.json(users);
}

export async function approveUser(req: Request, res: Response) {
  const { id } = req.params;
  const publicId = generate16DigitId();

  const updated = await prisma.user.update({
    where: { id },
    data: { status: "APPROVED", publicUserId16: publicId }
  });

  // TODO: send email to user (out of scope)
  res.json({ message: "Approved", publicUserId16: updated.publicUserId16 });
}

export async function rejectUser(req: Request, res: Response) {
  const { id } = req.params;
  await prisma.user.update({ where: { id }, data: { status: "REJECTED" } });
  res.json({ message: "Rejected" });
}
