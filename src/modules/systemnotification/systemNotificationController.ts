import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { io } from "../../server";
import { JwtUser } from "../../middlewares/auth";

const prisma = new PrismaClient();

export async function getNotifications(req: Request, res: Response) {
  try {
    const user = (req as any).user as JwtUser;

    let notifications;
    if (user.role === "ADMIN") {
      notifications = await prisma.systemNotification.findMany({
        orderBy: { createdAt: "desc" },
      });
    } else {
      notifications = await prisma.systemNotification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
      });
    }

    return res.json(notifications);
  } catch (error) {
    console.error("❌ Error fetching notifications:", error);
    return res.status(500).json({ message: "Failed to fetch notifications" });
  }
}

export async function createNotification(req: Request, res: Response) {
  try {
    const { message, type, link, userId } = req.body;

    if (!message || !type) {
      return res.status(400).json({ message: "Message and type are required" });
    }

    const notification = await prisma.systemNotification.create({
      data: {
        message,
        type,
        link,
        userId: userId || null, // null = broadcast/global notification
      },
    });

    io.emit("new-notification", notification);

    return res.status(201).json(notification);
  } catch (error) {
    console.error("❌ Error creating notification:", error);
    return res.status(500).json({ message: "Failed to create notification" });
  }
}

export async function markAsRead(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const user = (req as any).user as JwtUser;

    const notif = await prisma.systemNotification.findUnique({ where: { id } });
    if (!notif) return res.status(404).json({ message: "Notification not found" });

    if (user.role !== "ADMIN" && notif.userId !== user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const updated = await prisma.systemNotification.update({
      where: { id },
      data: { read: true },
    });

    return res.json(updated);
  } catch (error) {
    console.error("❌ Error marking notification as read:", error);
    return res.status(500).json({ message: "Failed to mark notification as read" });
  }
}

export async function markAllAsRead(req: Request, res: Response) {
  try {
    const user = (req as any).user as JwtUser;

    if (user.role === "ADMIN") {
      await prisma.systemNotification.updateMany({ data: { read: true } });
    } else {
      await prisma.systemNotification.updateMany({
        where: { userId: user.id },
        data: { read: true },
      });
    }

    return res.json({ message: "All notifications marked as read" });
  } catch (error) {
    console.error("❌ Error marking all as read:", error);
    return res.status(500).json({ message: "Failed to mark all as read" });
  }
}
