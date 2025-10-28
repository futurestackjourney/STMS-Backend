import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";
import { io } from "../../server";




const prisma = new PrismaClient();

export async function submitComplaint(req: Request, res: Response) {
  const userId = (req as any).user.id;
  const { category, title, description } = req.body;
  if (!category || !title || !description)
    return res.status(400).json({ message: "Missing fields" });

  // Fetch full user info
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { firstName: true, lastName: true },
  });
  if (!user) return res.status(404).json({ message: "User not found" });

  // Create complaint
  const complaint = await prisma.complaint.create({
    data: { category, title, description, userId },
  });

  // Create system notification for admins
  const notification = await prisma.systemNotification.create({
    data: {
      type: "complaint_submitted",
      message: `New complaint submitted by ${user.firstName} ${user.lastName}: ${title}`,
      userId: null, // null for admin notifications
      link: "/admindashboard/admincomplaints",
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

  res.status(201).json({
    message: "Complaint submitted successfully",
    complaintId: complaint.id,
  });
}

// export async function submitComplaint(req: Request, res: Response) {
//   const user = (req as any).user;
//   const { category, title, description } = req.body;
//   if (!category || !title || !description) return res.status(400).json({ message: "Missing fields" });

//   const c = await prisma.complaint.create({
//     data: { category, title, description, userId: user.id }
//   });
//   res.json(c);


  
// }

export async function listUserComplaints(req: Request, res: Response) {
  const user = (req as any).user;
  const data = await prisma.complaint.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  res.json(data);
}

export async function listAllComplaints(_req: Request, res: Response) {
  const data = await prisma.complaint.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { firstName: true, lastName: true, publicUserId16: true } } }
  });
  res.json(data);
}

export async function updateComplaintStatus(req: Request, res: Response) {
  const { id } = req.params;
  const { status } = req.body; // "IN_PROCESS" | "RESOLVED"
  if (!["IN_PROCESS", "RESOLVED"].includes(status)) return res.status(400).json({ message: "Invalid status" });

  const c = await prisma.complaint.update({ where: { id }, data: { status } });
  res.json(c);
}
