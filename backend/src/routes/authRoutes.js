const express = require("express");
const router = express.Router();
const AuthController = require("../controllers/AuthController");
const AuthMiddleware = require("../middleware/authMiddleware");

router.get("/google", AuthController.googleAuth);
router.get("/google/callback", AuthController.googleCallback);
router.get("/me", AuthMiddleware.verifyToken, AuthController.getMe);

module.exports = router;
