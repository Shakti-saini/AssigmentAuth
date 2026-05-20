const Razorpay = require("razorpay");
const crypto = require("crypto");

class PaymentService {
  constructor() {
    this.razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }

  async createOrder(userId) {
    try {
      const options = {
        amount: parseInt(process.env.PREMIUM_AMOUNT) || 49900, // in paise
        currency: "INR",
        receipt: `premium_${userId}_${Date.now()}`,
        notes: {
          userId,
          feature: "premium_chat",
        },
      };

      const order = await this.razorpay.orders.create(options);
      return order;
    } catch (error) {
      console.error("Razorpay createOrder error:", error.message);
      throw new Error("Failed to create payment order");
    }
  }

  verifyPayment(orderId, paymentId, signature) {
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    return expectedSignature === signature;
  }
}

module.exports = new PaymentService();
