import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";

const prisma = new PrismaClient();

export async function listNotifications(_req: Request, res: Response) {
  const data = await prisma.notification.findMany({ orderBy: { createdAt: "desc" } });
  res.json(data);
}

export async function createNotification(req: Request, res: Response) {
  const { title, location, dateTime, description } = req.body;
  if (!title || !location || !dateTime || !description) {
    return res.status(400).json({ message: "Missing fields" });
  }
  const n = await prisma.notification.create({
    data: { title, location, dateTime: new Date(dateTime), description }
  });
  res.json(n);
}

export async function deleteNotification(req: Request, res: Response) {
  const { id } = req.params;
  await prisma.notification.delete({ where: { id } });
  res.json({ message: "Deleted" });
}
