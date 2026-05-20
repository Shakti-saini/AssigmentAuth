const express = require("express");
const router = express.Router();
const PaymentController = require("../controllers/PaymentController");
const AuthMiddleware = require("../middleware/authMiddleware");

router.post("/create-order", AuthMiddleware.verifyToken, PaymentController.createOrder);
router.post("/verify", AuthMiddleware.verifyToken, PaymentController.verifyPayment);

module.exports = router;
