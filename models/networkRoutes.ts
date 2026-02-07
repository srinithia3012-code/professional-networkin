import express from "express";
import { Connection } from "../models/Connection";

const router = express.Router();

/**
 * Send a connection request
 * POST /api/connections/:userId/request
 * :userId → the user you want to send request to (receiver)
 * Body → { requester: string } (current logged-in user)
 */
router.post("/:userId/request", async (req, res) => {
  try {
    const requester = req.body.requester;
    const receiver = req.params.userId;

    if (!requester) return res.status(400).json({ message: "Requester ID required" });

    const connection = await Connection.sendRequest(requester, receiver);
    res.status(201).json(connection);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

/**
 * Accept a connection request
 * POST /api/connections/:userId/accept
 * :userId → the requester’s ID
 * Body → { receiver: string } (current logged-in user)
 */
router.post("/:userId/accept", async (req, res) => {
  try {
    const receiver = req.body.receiver;
    const requester = req.params.userId;

    if (!receiver) return res.status(400).json({ message: "Receiver ID required" });

    const connection = await Connection.acceptRequest(requester, receiver);

    if (!connection) return res.status(404).json({ message: "Request not found" });

    res.json(connection);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

/**
 * Get all accepted connections for a user
 * GET /api/connections/:userId
 */
router.get("/:userId", async (req, res) => {
  try {
    const userId = req.params.userId;
    const connections = await Connection.getConnections(userId);
    res.json(connections);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

/**
 * Get all pending requests received by a user
 * GET /api/connections/:userId/pending
 */
router.get("/:userId/pending", async (req, res) => {
  try {
    const userId = req.params.userId;
    const pending = await Connection.getPendingRequests(userId);
    res.json(pending);
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

export default router;
