const PaymentService = require("../services/PaymentService");
const AuthController = require("./AuthController");
const { getSocketService } = require("../services/SocketService");

class PaymentController {
  /**
   * POST /api/payment/create-order
   * Step 1 of payment flow: Create a Razorpay order and return order details to frontend.
   * Frontend uses this to open Razorpay checkout.
   */
  static async createOrder(req, res) {
    try {
      const userId = req.user.id;
      const order = await PaymentService.createOrder(userId);

      res.json({
        orderId: order.id,       // Razorpay order ID — sent to checkout
        amount: order.amount,    // Amount in paise
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID, // Public key for checkout
      });
    } catch (error) {
      console.error("createOrder error:", error.message);
      res.status(500).json({ error: error.message });
    }
  }

  /**
   * POST /api/payment/verify
   * Step 3 of payment flow: Verify Razorpay payment signature on backend (HMAC-SHA256).
   * On success: upgrade user to premium, generate new JWT, broadcast WebSocket event.
   */
  static async verifyPayment(req, res) {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ error: "Missing payment fields" });
      }

      // Verify HMAC signature
      const isValid = PaymentService.verifyPayment(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );

      if (!isValid) {
        return res.status(400).json({ error: "Invalid payment signature. Payment not verified." });
      }

      // Mark user as premium in the in-memory store
      const userId = req.user.id;
      AuthController.upgradeToPremium(userId);

      // Generate a new JWT token with isPremium: true
      const updatedUser = { ...req.user, isPremium: true };
      const newToken = AuthController.generateToken(updatedUser);

      // Broadcast to ALL connected clients via WebSocket
      // Frontend listens to "payment:premium_granted" and updates UI instantly
      const socketService = getSocketService();
      socketService.notifyPremiumUpgrade(userId);

      res.json({
        success: true,
        token: newToken,      // Frontend stores this as new JWT
        message: "🎉 Premium unlocked successfully!",
      });
    } catch (error) {
      console.error("verifyPayment error:", error.message);
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = PaymentController;
