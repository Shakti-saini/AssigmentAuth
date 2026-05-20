const GeminiService = require("../services/GeminiService");
const { getSocketService } = require("../services/SocketService");

class AIController {
  static async suggestReply(req, res) {
    try {
      const { lastMessage } = req.body;
      if (!lastMessage) {
        return res.status(400).json({ error: "lastMessage is required" });
      }

      const socketService = getSocketService();
      const messages = socketService.getMessages();

      const suggestions = await GeminiService.suggestReply(
        messages,
        lastMessage
      );
      res.json({ suggestions });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async summarizeChat(req, res) {
    try {
      const socketService = getSocketService();
      const messages = socketService.getMessages();

      const summary = await GeminiService.summarizeChat(messages);
      res.json({ summary });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = AIController;
