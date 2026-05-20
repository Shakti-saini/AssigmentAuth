const express = require("express");
const router = express.Router();
const AIController = require("../controllers/AIController");
const AuthMiddleware = require("../middleware/authMiddleware");

// Suggest reply - available to all authenticated users
router.post("/suggest-reply", AuthMiddleware.verifyToken, AIController.suggestReply);

// Summarize chat - premium feature
router.get("/summarize", AuthMiddleware.verifyToken, AuthMiddleware.verifyPremium, AIController.summarizeChat);

module.exports = router;
