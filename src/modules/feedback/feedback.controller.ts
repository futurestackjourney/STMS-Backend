import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";
import { io } from "../../server"; // make sure io is imported

const prisma = new PrismaClient();

export async function submitFeedback(req: Request, res: Response) {
  const userId = (req as any).user.id;
  const { description } = req.body;
  if (!description) return res.status(400).json({ message: "Missing description" });

  // Fetch full user info
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { firstName: true, lastName: true },
  });
  if (!user) return res.status(404).json({ message: "User not found" });

  // Create feedback
  const feedback = await prisma.feedback.create({
    data: { description, userId },
  });

  // Create system notification for admins
  const notification = await prisma.systemNotification.create({
    data: {
      type: "feedback_submitted",
      message: `New feedback submitted by ${user.firstName} ${user.lastName}: ${description}`,
      userId: null, // admin notification
      link: "/admindashboard/adminfeedback", // link to admin feedback page
    },
  });

  // Emit real-time notification via Socket.IO
  io.emit("new-notification", {
    id: notification.id,
    type: notification.type,
    message: notification.message,
    link: notification.link,
    createdAt: notification.createdAt,
  });

  // Respond to user
  res.status(201).json({
    message: "Feedback submitted successfully",
    feedbackId: feedback.id,
  });
}

// List all feedbacks (admin)
export async function listFeedback(_req: Request, res: Response) {
  const data = await prisma.feedback.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { firstName: true, lastName: true, email: true } } },
  });
  res.json(data);
}


// import { PrismaClient } from "@prisma/client";
// import { Request, Response } from "express";
// const prisma = new PrismaClient();

// export async function submitFeedback(req: Request, res: Response) {
//   const user = (req as any).user;
//   const { description } = req.body;
//   if (!description) return res.status(400).json({ message: "Missing description" });
//   const f = await prisma.feedback.create({ data: { description, userId: user.id } });
//   res.json(f);
// }

// export async function listFeedback(_req: Request, res: Response) {
//   const data = await prisma.feedback.findMany({ orderBy: { createdAt: "desc" }, include: { user: true } });
//   res.json(data);
// }
