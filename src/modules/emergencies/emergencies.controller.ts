import { PrismaClient } from "@prisma/client";
import { Request, Response } from "express";
import { io } from "../../server"; // make sure io is imported

const prisma = new PrismaClient();

export async function requestEmergency(req: Request, res: Response) {
  const userId = (req as any).user.id;
  const { location, description } = req.body;
  if (!location || !description)
    return res.status(400).json({ message: "Missing fields" });

  // Fetch full user info
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { firstName: true, lastName: true },
  });
  if (!user) return res.status(404).json({ message: "User not found" });

  // Create emergency request
  const emergency = await prisma.emergencyHelp.create({
    data: { location, description, userId },
  });

  // Create system notification for admins
  const notification = await prisma.systemNotification.create({
    data: {
      type: "emergency_requested",
      message: `New emergency requested by ${user.firstName} ${user.lastName}: ${description}`,
      userId: null, // admin notification
      link: "/admindashboard/adminemergencies",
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
    message: "Emergency request submitted successfully",
    emergencyId: emergency.id,
  });
}

// Existing functions can stay the same
export async function listEmergencies(_req: Request, res: Response) {
  const data = await prisma.emergencyHelp.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { firstName: true, lastName: true, contactNumber: true, address: true } } },
  });
  res.json(data);
}

export async function updateEmergencyStatus(req: Request, res: Response) {
  const { id } = req.params;
  const { status } = req.body;
  if (!["PENDING", "IN_PROGRESS", "RESOLVED"].includes(status))
    return res.status(400).json({ message: "Invalid status" });

  const e = await prisma.emergencyHelp.update({ where: { id }, data: { status } });
  res.json(e);
}

export async function listUserEmergencies(req: Request, res: Response) {
  const userId = (req as any).user.id;
  const data = await prisma.emergencyHelp.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  res.json(data);
}


// import { PrismaClient } from "@prisma/client";
// import { Request, Response } from "express";
// const prisma = new PrismaClient();

// export async function requestEmergency(req: Request, res: Response) {
//   const user = (req as any).user;
//   const { location, description } = req.body;
//   if (!location || !description) return res.status(400).json({ message: "Missing fields" });

//   const e = await prisma.emergencyHelp.create({ data: { location, description, userId: user.id } });
//   res.json(e);
// }

// export async function listEmergencies(_req: Request, res: Response) {
//   const data = await prisma.emergencyHelp.findMany({
//     orderBy: { createdAt: "desc" },
//     include: { user: { select: { firstName: true, lastName: true, contactNumber: true, address: true } } }
//   });
//   res.json(data);
// }

// export async function updateEmergencyStatus(req: Request, res: Response) {
//   const { id } = req.params;
//   const { status } = req.body; // PENDING | IN_PROGRESS | RESOLVED
//   if (!["PENDING", "IN_PROGRESS", "RESOLVED"].includes(status)) return res.status(400).json({ message: "Invalid status" });
//   const e = await prisma.emergencyHelp.update({ where: { id }, data: { status } });
//   res.json(e);
// }


// // Get emergencies for a logged-in user
// export async function listUserEmergencies(req: Request, res: Response) {
//   const user = (req as any).user;
//   const data = await prisma.emergencyHelp.findMany({
//     where: { userId: user.id },
//     orderBy: { createdAt: "desc" }
//   });
//   res.json(data);
// }