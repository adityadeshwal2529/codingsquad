import jwt from "jsonwebtoken";
import { Server } from "socket.io";
import { env } from "../config/env.js";
import { TeamMember } from "../models/Team.js";
import { COOKIE_NAME } from "./token.js";

let io = null;

function readCookie(header = "", name) {
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export function initSocket(httpServer) {
  io = new Server(httpServer, { cors: { origin: env.CLIENT_URL, credentials: true } });

  // Same HTTP-only cookie as the REST API
  io.use(async (socket, next) => {
    try {
      const token = readCookie(socket.handshake.headers.cookie, COOKIE_NAME);
      if (!token) return next(new Error("unauthorized"));
      const payload = jwt.verify(token, env.JWT_SECRET);
      socket.userId = payload.sub;
      const m = await TeamMember.findOne({ userId: payload.sub }).select("teamId");
      socket.teamId = m ? String(m.teamId) : null;
      next();
    } catch {
      next(new Error("unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.userId}`);
    if (socket.teamId) socket.join(`team:${socket.teamId}`);
  });

  return io;
}

export const emitToTeam = (teamId, event, payload) => io?.to(`team:${teamId}`).emit(event, payload);
export const emitToUser = (userId, event, payload) => io?.to(`user:${userId}`).emit(event, payload);
export const joinTeamRoom = (userId, teamId) => io?.in(`user:${userId}`).socketsJoin(`team:${teamId}`);
export const leaveTeamRoom = (userId, teamId) => io?.in(`user:${userId}`).socketsLeave(`team:${teamId}`);
