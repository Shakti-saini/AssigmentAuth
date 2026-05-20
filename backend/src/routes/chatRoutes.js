const express = require("express");
const router = express.Router();
const AuthMiddleware = require("../middleware/authMiddleware");
const { getSocketService } = require("../services/SocketService");

router.get("/messages", AuthMiddleware.verifyToken, (req, res) => {
  const socketService = getSocketService();
  const messages = socketService.getMessages();
  res.json({ messages: messages.slice(-50) });
});

module.exports = router;
